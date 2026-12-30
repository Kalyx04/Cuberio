import { Circle, RotateCcw, Users } from 'lucide-react';
import type { CanvasObject } from '../../../../../shared/layout';

type EditableProperty =
  'tableNumber' | 'capacity' | 'name' | 'width' | 'height' | 'rotation' | 'x' | 'y';

type PropertiesPanelProps = {
  selected: CanvasObject | undefined;
  objectCount: number;
  onChange: (key: EditableProperty, value: string) => void;
  onShapeChange: (shape: CanvasObject['shape']) => void;
  onFillChange: (fill: string) => void;
  onRemove: () => void;
};

export function PropertiesPanel({
  selected,
  objectCount,
  onChange,
  onShapeChange,
  onFillChange,
  onRemove,
}: PropertiesPanelProps) {
  return (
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
                onChange={(event) => onChange('name', event.target.value)}
              />
            </label>
            {selected.type === 'TABLE' && (
              <>
                <label className="field-label">
                  Table number
                  <input
                    value={selected.tableNumber ?? ''}
                    onChange={(event) => onChange('tableNumber', event.target.value)}
                  />
                </label>
                <label className="field-label">
                  Table shape
                  <select
                    value={selected.shape ?? 'ROUND'}
                    onChange={(event) =>
                      onShapeChange(event.target.value as CanvasObject['shape'])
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
                        onChange(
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
                      onChange={(event) => onChange('capacity', event.target.value)}
                    />
                    <button
                      onClick={() =>
                        onChange('capacity', String((selected.capacity ?? 4) + 1))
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
                  onChange={(event) => onChange('width', event.target.value)}
                />
              </label>
              <label className="field-label">
                Height
                <input
                  type="number"
                  value={Math.round(selected.height)}
                  onChange={(event) => onChange('height', event.target.value)}
                />
              </label>
            </div>
            <label className="field-label">
              Rotation
              <div className="suffix-input">
                <input
                  type="number"
                  value={Math.round(selected.rotation)}
                  onChange={(event) => onChange('rotation', event.target.value)}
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
                  onChange={(event) => onChange('x', event.target.value)}
                />
              </label>
              <label className="field-label">
                Y
                <input
                  type="number"
                  value={Math.round(selected.y)}
                  onChange={(event) => onChange('y', event.target.value)}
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
                  onChange={(event) => onFillChange(event.target.value)}
                />
                <span>{selected.fill.toUpperCase()}</span>
              </div>
            </label>
          </div>
          <button className="delete-btn" onClick={onRemove}>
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
              <b>25 units</b>
            </div>
            <div className="summary-row">
              <span>Objects</span>
              <b>{objectCount}</b>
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
  );
}
