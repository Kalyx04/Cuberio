import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type DragEvent,
  type RefObject,
} from 'react';
import { Expand, Grid2X2, Minus, MousePointer2, Plus } from 'lucide-react';
import { Group, Layer, Line, Rect, Stage, Transformer } from 'react-konva';
import type Konva from 'konva';
import { useDispatch } from 'react-redux';
import type { CanvasObject } from '../../../../../shared/layout';
import { actions, type AppDispatch } from '../../../store';
import { clampToFloor, FLOOR_HEIGHT, FLOOR_WIDTH, GRID_SIZE, snapToGrid } from '../model';
import { FloorObjectArtwork } from './FloorObjectArtwork';

type CanvasViewportProps = {
  size: { width: number; height: number };
  zoom: number;
  pan: { x: number; y: number };
  grid: boolean;
  snapping: boolean;
  objects: CanvasObject[];
  selectedId: string | null;
  spaceDown: boolean;
  areaRef: RefObject<HTMLDivElement>;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
  onObjectEdited: () => void;
};

export function CanvasViewport({
  size,
  zoom,
  pan,
  grid,
  snapping,
  objects,
  selectedId,
  spaceDown,
  areaRef,
  onDrop,
  onObjectEdited,
}: CanvasViewportProps) {
  const dispatch = useDispatch<AppDispatch>();
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const didInitialFit = useRef(false);
  const [dragPan, setDragPan] = useState(false);
  const stageWidth = Math.max(1, Math.floor(size.width));
  const stageHeight = Math.max(1, Math.floor(size.height));
  const [dragOver, setDragOver] = useState(false);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  const fitFloor = useCallback(() => {
    const availableWidth = Math.max(160, size.width - 72);
    const availableHeight = Math.max(160, size.height - 72);
    const nextZoom = Math.min(
      1,
      availableWidth / FLOOR_WIDTH,
      availableHeight / FLOOR_HEIGHT,
    );
    dispatch(actions.setZoom(nextZoom));
    dispatch(
      actions.setPan({
        x: (size.width - FLOOR_WIDTH * nextZoom) / 2,
        y: (size.height - FLOOR_HEIGHT * nextZoom) / 2,
      }),
    );
  }, [dispatch, size.height, size.width]);

  useLayoutEffect(() => {
    if (!didInitialFit.current && size.width > 0 && size.height > 0) {
      didInitialFit.current = true;
      fitFloor();
    }
  }, [fitFloor, size.height, size.width]);

  useEffect(() => {
    if (!transformerRef.current || !stageRef.current) return;
    const node = selectedId ? stageRef.current.findOne(`#${selectedId}`) : null;
    transformerRef.current.nodes(node ? [node] : []);
    transformerRef.current.getLayer()?.batchDraw();
  }, [objects, selectedId, stageRef]);

  const onWheel = (event: Konva.KonvaEventObject<WheelEvent>) => {
    event.evt.preventDefault();
    const pointer = stageRef.current?.getPointerPosition();
    if (!pointer) return;
    const next = Math.max(
      0.12,
      Math.min(1.8, zoom * (event.evt.deltaY > 0 ? 0.92 : 1.08)),
    );
    const logical = { x: (pointer.x - pan.x) / zoom, y: (pointer.y - pan.y) / zoom };
    dispatch(actions.setZoom(next));
    dispatch(
      actions.setPan({
        x: pointer.x - logical.x * next,
        y: pointer.y - logical.y * next,
      }),
    );
  };

  const gridStep = zoom < 0.42 ? GRID_SIZE * 4 : zoom < 0.78 ? GRID_SIZE * 2 : GRID_SIZE;
  const majorGridStep = gridStep * 4;
  const gridLines = [];
  for (let x = 0; x <= FLOOR_WIDTH; x += gridStep)
    gridLines.push(
      <Line
        key={`gx${x}`}
        points={[x, 0, x, FLOOR_HEIGHT]}
        stroke={x % majorGridStep === 0 ? '#c8cec5' : '#e5e7e1'}
        strokeWidth={x % majorGridStep === 0 ? 1.2 / zoom : 0.7 / zoom}
        listening={false}
      />,
    );
  for (let y = 0; y <= FLOOR_HEIGHT; y += gridStep)
    gridLines.push(
      <Line
        key={`gy${y}`}
        points={[0, y, FLOOR_WIDTH, y]}
        stroke={y % majorGridStep === 0 ? '#c8cec5' : '#e5e7e1'}
        strokeWidth={y % majorGridStep === 0 ? 1.2 / zoom : 0.7 / zoom}
        listening={false}
      />,
    );

  return (
    <section className="canvas-column">
      <div className="canvas-toolbar">
        <div className="tool-group">
          <button
            className="tool active"
            title="Select and move objects"
            aria-label="Select and move objects"
          >
            <MousePointer2 size={16} />
          </button>
          <span className="tool-divider" />
          <button
            className="tool"
            title="Toggle grid"
            aria-label={grid ? 'Hide grid' : 'Show grid'}
            aria-pressed={grid}
            onClick={() => dispatch(actions.toggleGrid())}
          >
            <Grid2X2 size={16} />
          </button>
        </div>
        <div className="canvas-hint">
          {spaceDown ? 'Drag to pan' : 'Drag objects to arrange · Drop from the library'}
        </div>
        <div className="zoom-tools">
          <button
            title="Zoom out"
            aria-label="Zoom out"
            onClick={() => dispatch(actions.setZoom(zoom - 0.1))}
          >
            <Minus size={15} />
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button
            title="Zoom in"
            aria-label="Zoom in"
            onClick={() => dispatch(actions.setZoom(zoom + 0.1))}
          >
            <Plus size={15} />
          </button>
          <span className="tool-divider" />
          <button title="Fit floor plan" aria-label="Fit floor plan" onClick={fitFloor}>
            <Expand size={14} />
          </button>
          <button
            title="Toggle snap"
            aria-label={snapping ? 'Disable grid snapping' : 'Enable grid snapping'}
            aria-pressed={snapping}
            className={snapping ? 'snap-on' : ''}
            onClick={() => dispatch(actions.toggleSnap())}
          >
            Snap
          </button>
        </div>
      </div>
      <div
        ref={areaRef}
        className={`canvas-area${dragOver ? ' drag-over' : ''}${dragPan ? ' panning' : ''}`}
        onDragOver={(event) => {
          if (
            event.dataTransfer.types.includes('application/x-cuberio-object') ||
            event.dataTransfer.types.includes('text/plain')
          ) {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'copy';
          }
        }}
        onDragEnter={(event) => {
          if (event.dataTransfer.types.includes('application/x-cuberio-object'))
            setDragOver(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            setDragOver(false);
        }}
        onDrop={(event) => {
          setDragOver(false);
          onDrop(event);
        }}
        onMouseDown={(event) => {
          if (spaceDown && event.button === 0) setDragPan(true);
        }}
        onMouseMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          setCursor({
            x: (event.clientX - bounds.left - pan.x) / zoom,
            y: (event.clientY - bounds.top - pan.y) / zoom,
          });
          if (dragPan)
            dispatch(
              actions.setPan({ x: pan.x + event.movementX, y: pan.y + event.movementY }),
            );
        }}
        onMouseUp={() => setDragPan(false)}
        onMouseLeave={() => {
          setDragPan(false);
          setCursor(null);
        }}
      >
        <div className="floor-label">
          <span className="floor-dot" /> FLOOR PLAN <b>·</b> 2,000 × 1,500
        </div>
        <Stage
          ref={stageRef}
          width={stageWidth}
          height={stageHeight}
          scaleX={zoom}
          scaleY={zoom}
          x={pan.x}
          y={pan.y}
          onWheel={onWheel}
          onMouseDown={(event) => {
            if (event.target === event.target.getStage()) dispatch(actions.select(null));
          }}
        >
          <Layer listening={false}>
            <Rect
              x={0}
              y={0}
              width={FLOOR_WIDTH}
              height={FLOOR_HEIGHT}
              fill="#f5f0e6"
              shadowColor="#5d5b50"
              shadowBlur={18}
              shadowOpacity={0.08}
              stroke="#dfe3dc"
              strokeWidth={1}
            />
            {grid && gridLines}
          </Layer>
          <Layer>
            {objects.map((object) => (
              <Group
                id={object.id}
                key={object.id}
                x={object.x}
                y={object.y}
                rotation={object.rotation}
                draggable={!object.locked}
                listening
                onMouseDown={() => dispatch(actions.select(object.id))}
                onClick={() => dispatch(actions.select(object.id))}
                onTap={() => dispatch(actions.select(object.id))}
                onDragStart={() => dispatch(actions.select(object.id))}
                onDragEnd={(event) => {
                  const boundedX = clampToFloor(
                    event.target.x(),
                    FLOOR_WIDTH - object.width,
                    snapping,
                  );
                  const boundedY = clampToFloor(
                    event.target.y(),
                    FLOOR_HEIGHT - object.height,
                    snapping,
                  );
                  event.target.position({ x: boundedX, y: boundedY });
                  dispatch(
                    actions.moveObject({ id: object.id, x: boundedX, y: boundedY }),
                  );
                  onObjectEdited();
                }}
                onTransformEnd={(event) => {
                  const node = event.target;
                  dispatch(
                    actions.updateObject({
                      id: object.id,
                      x: clampToFloor(node.x(), FLOOR_WIDTH - object.width, snapping),
                      y: clampToFloor(node.y(), FLOOR_HEIGHT - object.height, snapping),
                      width: snapping
                        ? Math.max(GRID_SIZE, snapToGrid(object.width * node.scaleX()))
                        : Math.max(24, object.width * node.scaleX()),
                      height: snapping
                        ? Math.max(GRID_SIZE, snapToGrid(object.height * node.scaleY()))
                        : Math.max(24, object.height * node.scaleY()),
                      rotation: node.rotation(),
                    }),
                  );
                  node.scaleX(1);
                  node.scaleY(1);
                  onObjectEdited();
                }}
              >
                <FloorObjectArtwork
                  object={object}
                  selected={object.id === selectedId}
                  zoom={zoom}
                />
              </Group>
            ))}
            <Transformer
              ref={transformerRef}
              rotateEnabled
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
        <div className="canvas-coords">
          {cursor
            ? `X ${Math.max(0, Math.min(FLOOR_WIDTH, Math.round(cursor.x)))} · Y ${Math.max(0, Math.min(FLOOR_HEIGHT, Math.round(cursor.y)))}`
            : `GRID ${GRID_SIZE} UNITS`}
        </div>
      </div>
    </section>
  );
}
