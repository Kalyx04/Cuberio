import { Layers2, Plus, Search, X } from 'lucide-react';
import { useEffect, useState, type DragEvent } from 'react';
import type { CanvasObject } from '../../../../../shared/layout';
import type { PolyHavenAsset } from '../../../../../shared/assets';
import { api, objectDragType, objectLibraryItems, type ObjectKind } from '../model';
import { authenticatedFetch } from '../../auth/session';

type ObjectLibraryProps = {
  objects: CanvasObject[];
  selectedId: string | null;
  onAdd: (kind: ObjectKind) => void;
  onSelect: (id: string) => void;
  savedAssets: PolyHavenAsset[];
  onSaveAsset: (asset: PolyHavenAsset) => void;
  onAddAsset: (asset: PolyHavenAsset) => void;
};

export function ObjectLibrary({
  objects,
  selectedId,
  onAdd,
  onSelect,
  savedAssets,
  onSaveAsset,
  onAddAsset,
}: ObjectLibraryProps) {
  const [browseOpen, setBrowseOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PolyHavenAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!browseOpen) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError('');
      void authenticatedFetch(`${api}/polyhaven/assets?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error('Asset catalog is unavailable. Try again in a moment.');
          return response.json() as Promise<PolyHavenAsset[]>;
        })
        .then(setResults)
        .catch((reason: unknown) => {
          if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not load assets.');
        })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 180);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [browseOpen, query]);
  const startDrag = (event: DragEvent<HTMLButtonElement>, kind: ObjectKind) => {
    event.dataTransfer.setData(objectDragType, kind);
    event.dataTransfer.setData('text/plain', kind);
    event.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside className="left-panel">
      <div className="panel-head">
        <div>
          <h3>Object library</h3>
          <p>Click to add or drag onto the grid</p>
        </div>
        <button className="more">···</button>
      </div>
      <div className="section-label">DINING TABLES</div>
      <div className="library-grid">
        {objectLibraryItems
          .filter((item) => item.kind.startsWith('TABLE_') || item.kind === 'HIGH_TABLE' || item.kind === 'SOFA_TABLE')
          .map((item) => (
            <button
              className="library-card"
              key={item.kind}
              draggable
              title="Click to add a table, or drag it onto the floor plan"
              aria-label="Add a table or drag it onto the floor plan"
              onDragStart={(event) => startDrag(event, item.kind)}
              onClick={() => onAdd(item.kind)}
            >
              <span className="object-symbol round">
                <item.icon size={19} />
              </span>
              <span>{item.label}</span>
              <small>Click to add</small>
            </button>
          ))}
      </div>
      <button className="browse-assets-btn" onClick={() => setBrowseOpen(true)}><Search size={14} /> Explore more assets</button>
      {savedAssets.length > 0 && <>
        <div className="section-label spaced">MY ASSETS <span className="count">{savedAssets.length}</span></div>
        <div className="saved-assets-list">
          {savedAssets.map((asset) => <button key={asset.id} onClick={() => onAddAsset(asset)} title={`Add ${asset.name} to the floor plan`}>
            <img src={asset.thumbnailUrl} alt="" /><span>{asset.name}</span><Plus size={14} />
          </button>)}
        </div>
      </>}
      <div className="section-label spaced">SERVICE & OUTDOOR</div>
      <div className="library-list">
        {objectLibraryItems.filter((item) => ['RECEPTION', 'ENTRANCE', 'FENCE'].includes(item.kind)).map((item) => (
          <button key={item.kind} draggable title={`Add ${item.label.toLowerCase()}`} aria-label={`Add ${item.label.toLowerCase()}`} onDragStart={(event) => startDrag(event, item.kind)} onClick={() => onAdd(item.kind)}>
            <item.icon size={16} /><span>{item.label}</span><Plus size={14} />
          </button>
        ))}
      </div>
      <div className="section-label spaced">STRUCTURE</div>
      <div className="library-list">
        {objectLibraryItems
          .filter((item) => ['WALL', 'DOOR', 'WINDOW', 'ZONE'].includes(item.kind))
          .map((item) => (
            <button
              key={item.kind}
              draggable
              title={`Click to add a ${item.label.toLowerCase()}, or drag it onto the floor plan`}
              aria-label={`Add a ${item.label.toLowerCase()} or drag it onto the floor plan`}
              onDragStart={(event) => startDrag(event, item.kind)}
              onClick={() => onAdd(item.kind)}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
              <Plus size={14} />
            </button>
          ))}
      </div>
      <div className="section-label spaced">
        LAYERS <span className="count">{objects.length}</span>
      </div>
      <div className="layer-list">
        {objects.length ? (
          [...objects].reverse().map((object) => (
            <button
              className={object.id === selectedId ? 'active' : ''}
              key={object.id}
              onClick={() => onSelect(object.id)}
            >
              <span className="layer-dot" style={{ background: object.fill }} />
              <span>{object.name}</span>
              <span className="layer-type">{object.type.toLowerCase()}</span>
            </button>
          ))
        ) : (
          <div className="empty-layers">Your objects will appear here</div>
        )}
      </div>
      <div className="left-foot">
        <Layers2 size={15} /> <span>{objects.length} objects on this floor</span>
      </div>
      {browseOpen && <div className="asset-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setBrowseOpen(false); }}>
        <section className="asset-modal" role="dialog" aria-modal="true" aria-labelledby="asset-modal-title">
          <header><div><h2 id="asset-modal-title">Explore Poly Haven assets</h2><p>Save an asset to your library, then add it to a floor plan.</p></div><button aria-label="Close asset browser" onClick={() => setBrowseOpen(false)}><X size={18} /></button></header>
          <label className="asset-search"><Search size={16} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search furniture, fixtures, structures…" /></label>
          <div className="asset-results">
            {loading && <div className="asset-state">Loading assets…</div>}
            {!loading && error && <div className="asset-state error">{error}</div>}
            {!loading && !error && results.length === 0 && <div className="asset-state">No matching models found.</div>}
            {!loading && !error && results.map((asset) => {
              const saved = savedAssets.some((item) => item.id === asset.id);
              return <article className="asset-result" key={asset.id}>
                <img src={asset.thumbnailUrl} alt="" loading="lazy" />
                <div><strong>{asset.name}</strong><small>{asset.category}</small></div>
                <button disabled={saved} onClick={() => onSaveAsset(asset)}>{saved ? 'In library' : 'Add to library'}</button>
              </article>;
            })}
          </div>
          <footer>Powered by <a href="https://polyhaven.com" target="_blank" rel="noreferrer">Poly Haven</a> · CC0 assets</footer>
        </section>
      </div>}
    </aside>
  );
}
