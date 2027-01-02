import { useEffect, useRef, useState, type DragEvent } from 'react';
import { Redo2, Save, Undo2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import type { CanvasObject } from '../../../../shared/layout';
import type { PolyHavenAsset } from '../../../../shared/assets';
import { actions, type AppDispatch, type RootState } from '../../store';
import {
  api,
  clampToFloor,
  createId,
  objectDefaults,
  objectDragType,
  FLOOR_HEIGHT,
  FLOOR_WIDTH,
  type ObjectKind,
  type SavedLayout,
} from './model';
import { CanvasViewport } from './components/CanvasViewport';
import { ObjectLibrary } from './components/ObjectLibrary';
import { PropertiesPanel } from './components/PropertiesPanel';
import { authenticatedFetch, type AuthUser } from '../auth/session';
export function ArchitectPage({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const dispatch = useDispatch<AppDispatch>();
  const {
    objects,
    selectedId,
    zoom,
    pan,
    grid,
    snap: snapping,
  } = useSelector((s: RootState) => s.editor);
  const selected = objects.find((o) => o.id === selectedId);
  const areaRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [layoutId, setLayoutId] = useState<string | null>(null);
  const [revision, setRevision] = useState(1);
  const [savedLayouts, setSavedLayouts] = useState<SavedLayout[]>([]);
  const [saved, setSaved] = useState(true);
  const [toast, setToast] = useState('');
  const [spaceDown, setSpaceDown] = useState(false);
  const [wallMode, setWallMode] = useState(false);
  const [savedAssets, setSavedAssets] = useState<PolyHavenAsset[]>(() => {
    try {
      const saved = localStorage.getItem('cuberio-polyhaven-library');
      return saved ? JSON.parse(saved) as PolyHavenAsset[] : [];
    } catch { return []; }
  });
  useEffect(() => {
    localStorage.setItem('cuberio-polyhaven-library', JSON.stringify(savedAssets));
  }, [savedAssets]);
  useEffect(() => {
    const node = areaRef.current;
    if (!node) return;
    const update = () => {
      const width = Math.floor(node.clientWidth);
      const height = Math.floor(node.clientHeight);
      // Ignore transient zero-sized measurements while the workspace is laying out.
      if (width > 0 && height > 0) setSize({ width, height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let active = true;
    void authenticatedFetch(`${api}/layouts`)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load saved layouts');
        return response.json() as Promise<SavedLayout[]>;
      })
      .then((items) => {
        if (active && Array.isArray(items)) setSavedLayouts(items);
      })
      .catch(() => {
        // The editor remains usable with local drafts while the API is offline.
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setSpaceDown(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        dispatch(e.shiftKey ? actions.redo() : actions.undo());
        setSaved(false);
      }
      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        !(e.target instanceof HTMLInputElement)
      ) {
        dispatch(actions.removeSelected());
        setSaved(false);
      }
      if (e.key === 'Escape') dispatch(actions.select(null));
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpaceDown(false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [dispatch]);
  const add = (kind: ObjectKind, point?: { x: number; y: number }) => {
    if (kind === 'WALL' && !point) {
      setWallMode(true);
      setToast('Wall tool selected · right-drag across the grid to draw');
      window.setTimeout(() => setToast(''), 2200);
      return;
    }
    const d = objectDefaults[kind];
    const center = {
      x: (size.width / 2 - pan.x) / zoom,
      y: (size.height / 2 - pan.y) / zoom,
    };
    // Library clicks and canvas drops both place the object around the pointer.
    const position = point ?? center;
    const x = clampToFloor(position.x - d.width! / 2, FLOOR_WIDTH - d.width!, snapping);
    const y = clampToFloor(
      position.y - d.height! / 2,
      FLOOR_HEIGHT - d.height!,
      snapping,
    );
    const actualType: CanvasObject['type'] = d.type ?? (kind === 'TABLE' || kind.startsWith('TABLE_') || kind === 'HIGH_TABLE' || kind === 'SOFA_TABLE' ? 'TABLE' : kind as CanvasObject['type']);
    const isTable = actualType === 'TABLE';
    const object: CanvasObject = {
      id: createId(),
      type: actualType,
      ...(d.variant ? { variant: d.variant } : {}),
      name:
        isTable
          ? `${d.name ?? 'Table'} ${String(objects.filter((o) => o.type === 'TABLE').length + 1).padStart(2, '0')}`
          : d.name!,
      x,
      y,
      width: d.width!,
      height: d.height!,
      rotation: 0,
      fill: d.fill!,
      ...(isTable
        ? {
            shape: d.shape ?? 'ROUND',
            tableNumber: String(
              objects.filter((o) => o.type === 'TABLE').length + 1,
            ).padStart(2, '0'),
            ...(d.capacity && d.capacity > 0 ? { capacity: d.capacity } : {}),
            entityId: createId(),
          }
        : {}),
      locked: false,
    };
    if (kind === 'DOOR' || kind === 'WINDOW' || kind === 'ENTRANCE') {
      const nearest = objects.filter((item) => item.type === 'WALL' && !item.variant).map((wall) => {
        const horizontal = Math.abs(wall.width) >= Math.abs(wall.height);
        const center = horizontal ? wall.y + wall.height / 2 : wall.x + wall.width / 2;
        return { wall, horizontal, distance: Math.abs((horizontal ? y + object.height / 2 : x + object.width / 2) - center) };
      }).sort((a, b) => a.distance - b.distance)[0];
      if (nearest && nearest.distance <= 100 && (nearest.horizontal ? nearest.wall.width : nearest.wall.height) >= object.width + 50) {
        const { wall, horizontal } = nearest;
        const openingSize = object.width;
        const start = horizontal ? wall.x : wall.y;
        const end = start + (horizontal ? wall.width : wall.height);
        const center = Math.max(start + openingSize / 2, Math.min(end - openingSize / 2, horizontal ? x + object.width / 2 : y + object.width / 2));
        const cutStart = center - openingSize / 2;
        const cutEnd = center + openingSize / 2;
        const replacement = objects.filter((item) => item.id !== wall.id);
        if (cutStart - start >= 25) replacement.push({ ...wall, id: createId(), ...(horizontal ? { width: cutStart - start } : { y: wall.y, height: cutStart - start }) });
        if (end - cutEnd >= 25) replacement.push({ ...wall, id: createId(), ...(horizontal ? { x: cutEnd, width: end - cutEnd } : { y: cutEnd, height: end - cutEnd }) });
        if (horizontal) { object.x = center - object.width / 2; object.y = wall.y + (wall.height - object.height) / 2; }
        else { object.x = wall.x + (wall.width - object.height) / 2; object.y = center - object.width / 2; object.rotation = 90; }
        dispatch(actions.replaceObjectsAndAdd({ objects: replacement, object }));
      } else {
        dispatch(actions.addObject(object));
      }
    } else {
      dispatch(actions.addObject(object));
    }
    setSaved(false);
    setToast(
      `${object.type === 'TABLE' ? `${object.name}` : object.name} added`,
    );
    window.setTimeout(() => setToast(''), 1800);
  };
  const dropObject = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const kind = (event.dataTransfer.getData(objectDragType) ||
      event.dataTransfer.getData('text/plain')) as ObjectKind;
    if (!kind || !Object.prototype.hasOwnProperty.call(objectDefaults, kind)) {
      setToast(
        'Could not identify the dropped object. Choose it from the library and try again.',
      );
      window.setTimeout(() => setToast(''), 2500);
      return;
    }
    const bounds = areaRef.current?.getBoundingClientRect();
    if (!bounds) {
      setToast('Could not place the object on this floor.');
      window.setTimeout(() => setToast(''), 2500);
      return;
    }
    const point = {
      x: (event.clientX - bounds.left - pan.x) / zoom,
      y: (event.clientY - bounds.top - pan.y) / zoom,
    };
    if (point.x < 0 || point.y < 0 || point.x > FLOOR_WIDTH || point.y > FLOOR_HEIGHT) {
      setToast('Drop the object inside the floor plan.');
      window.setTimeout(() => setToast(''), 2200);
      return;
    }
    add(kind, point);
  };
  const addAsset = (asset: PolyHavenAsset) => {
    const number = objects.filter((object) => object.type === 'TABLE').length + 1;
    const width = 125;
    const height = 100;
    const center = { x: (size.width / 2 - pan.x) / zoom, y: (size.height / 2 - pan.y) / zoom };
    const object: CanvasObject = {
      id: createId(), type: 'TABLE', variant: 'ASSET', assetId: asset.id,
      assetPreviewUrl: asset.thumbnailUrl, assetSource: asset.source,
      name: asset.name, x: clampToFloor(center.x - width / 2, FLOOR_WIDTH - width, snapping),
      y: clampToFloor(center.y - height / 2, FLOOR_HEIGHT - height, snapping),
      width, height, rotation: 0, fill: '#cbb38c', shape: 'RECTANGLE',
      tableNumber: String(number).padStart(2, '0'), capacity: 4, entityId: createId(), locked: false,
    };
    dispatch(actions.addObject(object));
    setSaved(false);
  };
  const saveLayout = async (status: 'DRAFT' | 'PUBLISHED' = 'DRAFT') => {
    try {
      const payload = {
        name: 'Main Dining Room',
        width: 2000,
        height: 1500,
        objects,
        status,
        ...(layoutId ? { expectedRevision: revision } : {}),
      };
      const response = await authenticatedFetch(
        layoutId ? `${api}/layouts/${layoutId}` : `${api}/layouts`,
        {
          method: layoutId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      if (response.status === 409) {
        setToast('Save conflict. Reload the latest layout before saving.');
        window.setTimeout(() => setToast(''), 3000);
        return;
      }
      if (!response.ok) throw new Error('API unavailable');
      const data = await response.json();
      setLayoutId(data._id);
      setRevision(data.revision ?? 1);
      setSavedLayouts((current) => [
        data as SavedLayout,
        ...current.filter((item) => item._id !== data._id),
      ]);
      setSaved(true);
      setToast(status === 'PUBLISHED' ? 'Layout published' : 'Layout saved');
    } catch {
      localStorage.setItem(
        'restaurant-layout-draft',
        JSON.stringify({ name: 'Main Dining Room', width: 2000, height: 1500, objects }),
      );
      setSaved(true);
      setToast('Saved locally · API unavailable');
    }
    window.setTimeout(() => setToast(''), 2200);
  };
  useEffect(() => {
    if (saved) return;
    const timer = window.setTimeout(() => void saveLayout(), 1500);
    return () => window.clearTimeout(timer);
  }, [objects, saved]);
  const loadSavedLayout = async (id: string) => {
    if (!id) return;
    try {
      const response = await authenticatedFetch(`${api}/layouts/${id}`);
      if (!response.ok) throw new Error('Could not load layout');
      const item = (await response.json()) as SavedLayout;
      dispatch(actions.replaceObjects(item.objects));
      setLayoutId(item._id);
      setRevision(item.revision ?? 1);
      setSaved(true);
      setToast(`Loaded ${item.name}`);
    } catch {
      setToast('Could not load saved layout');
    }
    window.setTimeout(() => setToast(''), 2200);
  };
  const loadLocal = () => {
    const raw = localStorage.getItem('restaurant-layout-draft');
    if (raw) {
      try {
        dispatch(actions.replaceObjects(JSON.parse(raw).objects as CanvasObject[]));
        setToast('Draft restored');
        window.setTimeout(() => setToast(''), 2200);
      } catch {
        /* ignore malformed local draft */
      }
    }
  };
  const change = (
    key:
      'tableNumber' | 'capacity' | 'name' | 'width' | 'height' | 'rotation' | 'x' | 'y',
    value: string,
  ) => {
    if (!selected) return;
    let v: string | number =
      key === 'tableNumber' || key === 'name' ? value : Number(value);
    if (key === 'x')
      v = clampToFloor(Number(value), FLOOR_WIDTH - selected.width, snapping);
    if (key === 'y')
      v = clampToFloor(Number(value), FLOOR_HEIGHT - selected.height, snapping);
    dispatch(actions.updateObject({ id: selected.id, [key]: v }));
    setSaved(false);
  };
  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">C</div>
          <div>
            <strong>Cuberio</strong>
            <span>VISUAL ARCHITECT</span>
          </div>
        </div>
        <div className="crumb">
          <span>Juniper & Stone</span>
          <span className="slash">/</span>
          <strong>Main Dining Room</strong>
          <span className="pill">DRAFT</span>
        </div>
        <div className="top-actions">
          <span className="signed-in-email">{user.email}</span>
          <button className="sign-out-btn" onClick={onLogout}>Sign out</button>
          <span className={`save-state ${saved ? '' : 'dirty'}`}>
            <i />
            {saved ? 'All changes saved' : 'Unsaved changes'}
          </span>
          <select
            aria-label="Load saved layout"
            value=""
            onChange={(event) => void loadSavedLayout(event.target.value)}
          >
            <option value="">Saved layouts ({savedLayouts.length})</option>
            {savedLayouts.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name} · {item.status.toLowerCase()}
              </option>
            ))}
          </select>
          <button
            className="icon-btn"
            title="Undo"
            onClick={() => {
              dispatch(actions.undo());
              setSaved(false);
            }}
          >
            <Undo2 size={17} />
          </button>
          <button
            className="icon-btn"
            title="Redo"
            onClick={() => {
              dispatch(actions.redo());
              setSaved(false);
            }}
          >
            <Redo2 size={17} />
          </button>
          <button className="btn light" onClick={loadLocal}>
            Restore
          </button>
          <button className="btn primary" onClick={() => void saveLayout()}>
            <Save size={15} /> Save draft
          </button>
          <button className="btn publish" onClick={() => void saveLayout('PUBLISHED')}>
            Publish
          </button>
        </div>
      </header>
      <div className="workspace">
        <ObjectLibrary
          objects={objects}
          selectedId={selectedId}
          onAdd={add}
          onSelect={(id) => dispatch(actions.select(id))}
          savedAssets={savedAssets}
          onSaveAsset={(asset) => setSavedAssets((current) => current.some((item) => item.id === asset.id) ? current : [...current, asset])}
          onAddAsset={addAsset}
        />
        <CanvasViewport
          size={size}
          zoom={zoom}
          pan={pan}
          grid={grid}
          snapping={snapping}
          objects={objects}
          selectedId={selectedId}
          spaceDown={spaceDown}
          areaRef={areaRef}
          onDrop={dropObject}
          onObjectEdited={() => setSaved(false)}
          wallMode={wallMode}
          onWallModeChange={setWallMode}
        />
        <PropertiesPanel
          selected={selected}
          objectCount={objects.length}
          onChange={change}
          onShapeChange={(shape) => {
            if (!selected) return;
            dispatch(actions.updateObject({ id: selected.id, shape }));
            setSaved(false);
          }}
          onFillChange={(fill) => {
            if (!selected) return;
            dispatch(actions.updateObject({ id: selected.id, fill }));
            setSaved(false);
          }}
          onRemove={() => {
            dispatch(actions.removeSelected());
            setSaved(false);
          }}
        />
      </div>
      <footer className="statusbar">
        <div>
          <span className="online-dot" /> Studio ready <span className="foot-sep">·</span>{' '}
          {objects.length} objects
        </div>
        <div>
          Canvas 2,000 × 1,500 <span className="foot-sep">·</span> Grid{' '}
          {grid ? '25 units' : 'off'} <span className="foot-sep">·</span> Zoom{' '}
          {Math.round(zoom * 100)}%
        </div>
        <div className="powered">
          Designed for hospitality <span>✦</span>
        </div>
      </footer>
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
