import { Layers2, Plus } from 'lucide-react';
import type { DragEvent } from 'react';
import type { CanvasObject } from '../../../../../shared/layout';
import { objectDragType, objectLibraryItems, type ObjectKind } from '../model';

type ObjectLibraryProps = {
  objects: CanvasObject[];
  selectedId: string | null;
  onAdd: (kind: ObjectKind) => void;
  onSelect: (id: string) => void;
};

export function ObjectLibrary({
  objects,
  selectedId,
  onAdd,
  onSelect,
}: ObjectLibraryProps) {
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
      <div className="section-label">FURNITURE</div>
      <div className="library-grid">
        {objectLibraryItems
          .filter((item) => item.kind === 'TABLE')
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
      <div className="section-label spaced">STRUCTURE</div>
      <div className="library-list">
        {objectLibraryItems
          .filter((item) => item.kind !== 'TABLE')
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
              <span>
                {object.type === 'TABLE' ? `Table ${object.tableNumber}` : object.name}
              </span>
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
    </aside>
  );
}
