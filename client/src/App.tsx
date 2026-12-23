import { useEffect, useRef, useState } from 'react';
import {
  BrickWall,
  Circle,
  DoorOpen,
  Grid2X2,
  Layers2,
  Minus,
  MousePointer2,
  PanelsTopLeft,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Square,
  Undo2,
  Users,
} from 'lucide-react';
import {
  Circle as KCircle,
  Group,
  Layer,
  Line,
  Rect,
  Stage,
  Text,
  Transformer,
} from 'react-konva';
import type Konva from 'konva';
import { useDispatch, useSelector } from 'react-redux';
import type { CanvasObject } from '../../shared/layout';
import { actions, type AppDispatch, type RootState } from './store';

const api = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';
const snap = (n: number) => Math.round(n / 10) * 10;
type Kind = CanvasObject['type'];
const defaults: Record<Kind, Partial<CanvasObject>> = {
  TABLE: {
    name: 'Table',
    width: 84,
    height: 84,
    fill: '#d6e4dc',
    shape: 'ROUND',
    capacity: 4,
  },
  WALL: { name: 'Wall', width: 140, height: 12, fill: '#777e77' },
  DOOR: { name: 'Door', width: 78, height: 12, fill: '#bc8e65' },
  WINDOW: { name: 'Window', width: 105, height: 10, fill: '#8eb8bd' },
  ZONE: { name: 'Zone', width: 240, height: 160, fill: '#e7ecdf' },
};
const kinds: Array<{ kind: Kind; label: string; icon: typeof Circle }> = [
  { kind: 'TABLE', label: 'Table', icon: Circle },
  { kind: 'WALL', label: 'Wall', icon: BrickWall },
  { kind: 'DOOR', label: 'Door', icon: DoorOpen },
  { kind: 'WINDOW', label: 'Window', icon: PanelsTopLeft },
  { kind: 'ZONE', label: 'Zone', icon: Square },
];
function App() {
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
  const stageRef = useRef<Konva.Stage>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1000, height: 680 });
  const [layoutId, setLayoutId] = useState<string | null>(null);
  const [saved, setSaved] = useState(true);
  const [toast, setToast] = useState('');
  const [spaceDown, setSpaceDown] = useState(false);
  const [dragPan, setDragPan] = useState(false);
  useEffect(() => {
    const node = areaRef.current;
    if (!node) return;
    const update = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!trRef.current || !stageRef.current) return;
    const node = selectedId ? stageRef.current.findOne(`#${selectedId}`) : null;
    trRef.current.nodes(node ? [node] : []);
    trRef.current.getLayer()?.batchDraw();
  }, [selectedId, objects]);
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
  const add = (kind: Kind) => {
    const d = defaults[kind];
    const object: CanvasObject = {
      id: crypto.randomUUID(),
      type: kind,
      name:
        kind === 'TABLE'
          ? `Table ${String(objects.filter((o) => o.type === 'TABLE').length + 1).padStart(2, '0')}`
          : d.name!,
      x: snap((size.width / 2 - pan.x) / zoom),
      y: snap((size.height / 2 - pan.y) / zoom),
      width: d.width!,
      height: d.height!,
      rotation: 0,
      fill: d.fill!,
      ...(kind === 'TABLE'
        ? {
            shape: 'ROUND',
            tableNumber: String(
              objects.filter((o) => o.type === 'TABLE').length + 1,
            ).padStart(2, '0'),
            capacity: 4,
            entityId: crypto.randomUUID(),
          }
        : {}),
      locked: false,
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
      };
      const response = await fetch(
        layoutId ? `${api}/layouts/${layoutId}` : `${api}/layouts`,
        {
          method: layoutId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      if (!response.ok) throw new Error('API unavailable');
      const data = await response.json();
      setLayoutId(data._id);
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
    const v = key === 'tableNumber' || key === 'name' ? value : Number(value);
    dispatch(actions.updateObject({ id: selected.id, [key]: v }));
    setSaved(false);
  };
  const onWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const old = zoom;
    const pointer = stageRef.current?.getPointerPosition();
    if (!pointer) return;
    const factor = e.evt.deltaY > 0 ? 0.92 : 1.08;
    const next = Math.max(0.25, Math.min(1.8, old * factor));
    const logical = { x: (pointer.x - pan.x) / old, y: (pointer.y - pan.y) / old };
    dispatch(actions.setZoom(next));
    dispatch(
      actions.setPan({
        x: pointer.x - logical.x * next,
        y: pointer.y - logical.y * next,
      }),
    );
  };
  const gridLines = [];
  for (let x = 0; x <= 2000; x += 50)
    gridLines.push(
      <Line
        key={`gx${x}`}
        points={[x, 0, x, 1500]}
        stroke="#deded8"
        strokeWidth={1}
        listening={false}
      />,
    );
  for (let y = 0; y <= 1500; y += 50)
    gridLines.push(
      <Line
        key={`gy${y}`}
        points={[0, y, 2000, y]}
        stroke="#deded8"
        strokeWidth={1}
        listening={false}
      />,
    );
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
          <span className={`save-state ${saved ? '' : 'dirty'}`}>
            <i />
            {saved ? 'All changes saved' : 'Unsaved changes'}
          </span>
          <button
            className="icon-btn"
            title="Undo"
            onClick={() => dispatch(actions.undo())}
          >
            <Undo2 size={17} />
          </button>
          <button
            className="icon-btn"
            title="Redo"
            onClick={() => dispatch(actions.redo())}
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
        <aside className="left-panel">
          <div className="panel-head">
            <div>
              <h3>Object library</h3>
              <p>Build your floor plan</p>
            </div>
            <button className="more">···</button>
          </div>
          <div className="section-label">FURNITURE</div>
          <div className="library-grid">
            {kinds
              .filter((k) => k.kind === 'TABLE')
              .map((k) => (
                <button className="library-card" key={k.kind} onClick={() => add(k.kind)}>
                  <span className="object-symbol round">
                    <k.icon size={19} />
                  </span>
                  <span>{k.label}</span>
                  <small>Click to add</small>
                </button>
              ))}
          </div>
          <div className="section-label spaced">STRUCTURE</div>
          <div className="library-list">
            {kinds
              .filter((k) => k.kind !== 'TABLE')
              .map((k) => (
                <button key={k.kind} onClick={() => add(k.kind)}>
                  <k.icon size={16} />
                  <span>{k.label}</span>
                  <Plus size={14} />
                </button>
              ))}
          </div>
          <div className="section-label spaced">
            LAYERS <span className="count">{objects.length}</span>
          </div>
          <div className="layer-list">
            {objects.length ? (
              [...objects].reverse().map((o) => (
                <button
                  className={o.id === selectedId ? 'active' : ''}
                  key={o.id}
                  onClick={() => dispatch(actions.select(o.id))}
                >
                  <span className="layer-dot" style={{ background: o.fill }} />
                  <span>{o.type === 'TABLE' ? `Table ${o.tableNumber}` : o.name}</span>
                  <span className="layer-type">{o.type.toLowerCase()}</span>
                </button>
              ))
            ) : (
              <div className="empty-layers">Your objects will appear here</div>
            )}
          </div>
          <div className="left-foot">
            <Layers2 size={15} /> <span>{objects.length} objects on this floor</span>
          </div>
        </aside>
        <section className="canvas-column">
          <div className="canvas-toolbar">
            <div className="tool-group">
              <button className="tool active" title="Select">
                <MousePointer2 size={16} />
              </button>
              <span className="tool-divider" />
              <button
                className="tool"
                title="Toggle grid"
                onClick={() => dispatch(actions.toggleGrid())}
              >
                <Grid2X2 size={16} />
              </button>
            </div>
            <div className="canvas-hint">
              {spaceDown ? 'Drag to pan' : 'Select and drag objects to arrange'}
            </div>
            <div className="zoom-tools">
              <button onClick={() => dispatch(actions.setZoom(zoom - 0.1))}>
                <Minus size={15} />
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button onClick={() => dispatch(actions.setZoom(zoom + 0.1))}>
                <Plus size={15} />
              </button>
              <span className="tool-divider" />
              <button
                title="Toggle snap"
                className={snapping ? 'snap-on' : ''}
                onClick={() => dispatch(actions.toggleSnap())}
              >
                Snap
              </button>
            </div>
          </div>
          <div
            className="canvas-area"
            ref={areaRef}
            onMouseDown={(e) => {
              if (spaceDown && e.button === 0) setDragPan(true);
            }}
            onMouseMove={(e) => {
              if (dragPan)
                dispatch(
                  actions.setPan({ x: pan.x + e.movementX, y: pan.y + e.movementY }),
                );
            }}
            onMouseUp={() => setDragPan(false)}
            onMouseLeave={() => setDragPan(false)}
          >
            <div className="floor-label">
              <span className="floor-dot" /> FLOOR PLAN <b>·</b> 2,000 × 1,500
            </div>
            <Stage
              ref={stageRef}
              width={size.width}
              height={size.height}
              scaleX={zoom}
              scaleY={zoom}
              x={pan.x}
              y={pan.y}
              onWheel={onWheel}
              onMouseDown={(e) => {
                if (e.target === e.target.getStage()) dispatch(actions.select(null));
              }}
            >
              <Layer listening={false}>
                <Rect
                  x={0}
                  y={0}
                  width={2000}
                  height={1500}
                  fill="#fbfaf7"
                  shadowColor="#5d5b50"
                  shadowBlur={18}
                  shadowOpacity={0.08}
                />
                {grid && gridLines}
              </Layer>
              <Layer>
                {objects.map((o) => (
                  <Group
                    id={o.id}
                    key={o.id}
                    x={o.x}
                    y={o.y}
                    rotation={o.rotation}
                    draggable={!o.locked}
                    onClick={() => dispatch(actions.select(o.id))}
                    onTap={() => dispatch(actions.select(o.id))}
                    onDragEnd={(e) => {
                      const x = snapping ? snap(e.target.x()) : e.target.x();
                      const y = snapping ? snap(e.target.y()) : e.target.y();
                      dispatch(actions.moveObject({ id: o.id, x, y }));
                      setSaved(false);
                    }}
                    onTransformEnd={(e) => {
                      const node = e.target;
                      dispatch(
                        actions.updateObject({
                          id: o.id,
                          x: node.x(),
                          y: node.y(),
                          width: Math.max(24, o.width * node.scaleX()),
                          height: Math.max(24, o.height * node.scaleY()),
                          rotation: node.rotation(),
                        }),
                      );
                      node.scaleX(1);
                      node.scaleY(1);
                      setSaved(false);
                    }}
                  >
                    {o.type === 'TABLE' && o.shape === 'ROUND' ? (
                      <KCircle
                        radius={o.width / 2}
                        x={o.width / 2}
                        y={o.height / 2}
                        fill={o.fill}
                        stroke={o.id === selectedId ? '#547461' : '#b9c9be'}
                        strokeWidth={o.id === selectedId ? 2 : 1}
                        shadowColor="#72776e"
                        shadowBlur={7}
                        shadowOffsetY={2}
                        shadowOpacity={0.1}
                      />
                    ) : (
                      <Rect
                        width={o.width}
                        height={o.height}
                        cornerRadius={
                          o.type === 'TABLE' ? 10 : o.type === 'ZONE' ? 16 : 3
                        }
                        fill={o.fill}
                        opacity={o.type === 'ZONE' ? 0.68 : 1}
                        stroke={o.id === selectedId ? '#547461' : '#b9c9be'}
                        strokeWidth={o.id === selectedId ? 2 : 1}
                        dash={o.type === 'ZONE' ? [8, 5] : []}
                      />
                    )}
                    {o.type === 'TABLE' && (
                      <>
                        <Text
                          text={o.tableNumber ?? o.name}
                          width={o.width}
                          y={o.height / 2 - 9}
                          align="center"
                          fontSize={17}
                          fontFamily="Georgia"
                          fill="#34453c"
                        />
                        <Text
                          text={`${o.capacity ?? 4} seats`}
                          width={o.width}
                          y={o.height / 2 + 12}
                          align="center"
                          fontSize={10}
                          fill="#69776e"
                        />
                      </>
                    )}
                    {o.type !== 'TABLE' && (
                      <Text
                        text={o.name}
                        width={o.width}
                        y={o.height / 2 - 7}
                        align="center"
                        fontSize={12}
                        fill="#46534a"
                      />
                    )}
                  </Group>
                ))}
                <Transformer
                  ref={trRef}
                  rotateEnabled={true}
                  keepRatio={false}
                  enabledAnchors={[
                    'top-left',
                    'top-right',
                    'bottom-left',
                    'bottom-right',
                    'middle-left',
                    'middle-right',
                    'top-center',
                    'bottom-center',
                  ]}
                  anchorSize={8}
                  anchorCornerRadius={4}
                  borderStroke="#547461"
                  anchorStroke="#547461"
                  anchorFill="#fff"
                />
              </Layer>
            </Stage>
            <div className="canvas-coords">X 000 · Y 000</div>
          </div>
        </section>
        <aside className="right-panel">
          <div className="inspector-title">
            <div>
              <h3>Properties</h3>
              <p>{selected ? 'Selected object' : 'Floor settings'}</p>
            </div>
            <button className="more">···</button>
          </div>
          {selected ? (
            <>
              <div className="selected-card">
                <span className="selected-symbol">
                  <Circle size={18} />
                </span>
                <div>
                  <strong>
                    {selected.type === 'TABLE'
                      ? `Table ${selected.tableNumber}`
                      : selected.name}
                  </strong>
                  <small>{selected.type.toLowerCase()} object</small>
                </div>
                <button className="mini-more">···</button>
              </div>
              <div className="property-section">
                <div className="prop-heading">
                  GENERAL <RotateCcw size={13} />
                </div>
                <label className="field-label">
                  Name
                  <input
                    value={selected.name}
                    onChange={(e) => change('name', e.target.value)}
                  />
                </label>
                {selected.type === 'TABLE' && (
                  <>
                    <label className="field-label">
                      Table number
                      <input
                        value={selected.tableNumber ?? ''}
                        onChange={(e) => change('tableNumber', e.target.value)}
                      />
                    </label>
                    <label className="field-label">
                      Table shape
                      <select
                        value={selected.shape ?? 'ROUND'}
                        onChange={(e) =>
                          dispatch(
                            actions.updateObject({
                              id: selected.id,
                              shape: e.target.value as CanvasObject['shape'],
                            }),
                          )
                        }
                      >
                        <option value="ROUND">Round</option>
                        <option value="SQUARE">Square</option>
                        <option value="RECTANGLE">Rectangle</option>
                      </select>
                    </label>
                    <label className="field-label">
                      Seating capacity
                      <div className="number-control">
                        <button
                          onClick={() =>
                            change(
                              'capacity',
                              String(Math.max(1, (selected.capacity ?? 4) - 1)),
                            )
                          }
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={selected.capacity ?? 4}
                          onChange={(e) => change('capacity', e.target.value)}
                        />
                        <button
                          onClick={() =>
                            change('capacity', String((selected.capacity ?? 4) + 1))
                          }
                        >
                          +
                        </button>
                      </div>
                    </label>
                  </>
                )}
                <div className="two-fields">
                  <label className="field-label">
                    Width
                    <input
                      type="number"
                      value={Math.round(selected.width)}
                      onChange={(e) => change('width', e.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    Height
                    <input
                      type="number"
                      value={Math.round(selected.height)}
                      onChange={(e) => change('height', e.target.value)}
                    />
                  </label>
                </div>
                <label className="field-label">
                  Rotation{' '}
                  <div className="suffix-input">
                    <input
                      type="number"
                      value={Math.round(selected.rotation)}
                      onChange={(e) => change('rotation', e.target.value)}
                    />
                    <span>°</span>
                  </div>
                </label>
              </div>
              <div className="property-section">
                <div className="prop-heading">
                  POSITION <span>LOGICAL UNITS</span>
                </div>
                <div className="two-fields">
                  <label className="field-label">
                    X
                    <input
                      type="number"
                      value={Math.round(selected.x)}
                      onChange={(e) => change('x', e.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    Y
                    <input
                      type="number"
                      value={Math.round(selected.y)}
                      onChange={(e) => change('y', e.target.value)}
                    />
                  </label>
                </div>
              </div>
              <div className="property-section">
                <div className="prop-heading">APPEARANCE</div>
                <label className="field-label">
                  Fill color
                  <div className="color-row">
                    <input
                      type="color"
                      value={selected.fill}
                      onChange={(e) => {
                        dispatch(
                          actions.updateObject({ id: selected.id, fill: e.target.value }),
                        );
                        setSaved(false);
                      }}
                    />
                    <span>{selected.fill.toUpperCase()}</span>
                  </div>
                </label>
              </div>
              <button
                className="delete-btn"
                onClick={() => {
                  dispatch(actions.removeSelected());
                  setSaved(false);
                }}
              >
                Remove object
              </button>
            </>
          ) : (
            <>
              <div className="floor-summary">
                <div className="summary-icon">
                  <Users size={19} />
                </div>
                <h4>Main Dining Room</h4>
                <p>Ground Floor · Active floor</p>
                <div className="summary-row">
                  <span>Canvas size</span>
                  <b>2,000 × 1,500</b>
                </div>
                <div className="summary-row">
                  <span>Grid spacing</span>
                  <b>10 units</b>
                </div>
                <div className="summary-row">
                  <span>Objects</span>
                  <b>{objects.length}</b>
                </div>
              </div>
              <div className="tip-card">
                <span>✦</span>
                <p>
                  <b>Make it yours</b>
                  <br />
                  Choose an object from the library to start designing your dining room.
                </p>
              </div>
            </>
          )}
        </aside>
      </div>
      <footer className="statusbar">
        <div>
          <span className="online-dot" /> Studio ready <span className="foot-sep">·</span>{' '}
          {objects.length} objects
        </div>
        <div>
          Canvas 2,000 × 1,500 <span className="foot-sep">·</span> Grid{' '}
          {grid ? 'on' : 'off'} <span className="foot-sep">·</span> Zoom{' '}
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
export { App };
