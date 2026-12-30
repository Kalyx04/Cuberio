import { BrickWall, Circle, DoorOpen, PanelsTopLeft, Square } from 'lucide-react';
import type { CanvasObject } from '../../../../shared/layout';

export type ObjectKind = CanvasObject['type'];

export type SavedLayout = {
  _id: string;
  name: string;
  width: number;
  height: number;
  objects: CanvasObject[];
  status: 'DRAFT' | 'PUBLISHED';
  revision: number;
  updatedAt?: string;
};

export const api = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';
export const objectDragType = 'application/x-cuberio-object';
export const FLOOR_WIDTH = 2000;
export const FLOOR_HEIGHT = 1500;
export const GRID_SIZE = 25;
export const snapToGrid = (value: number) => Math.round(value / GRID_SIZE) * GRID_SIZE;
export const clampToFloor = (value: number, max: number, snapping: boolean) => {
  const ceiling = snapping ? Math.floor(max / GRID_SIZE) * GRID_SIZE : max;
  const position = snapping ? snapToGrid(value) : value;
  return Math.min(ceiling, Math.max(0, position));
};
export const createId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `object-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const objectDefaults: Record<ObjectKind, Partial<CanvasObject>> = {
  TABLE: {
    name: 'Table',
    width: 120,
    height: 120,
    fill: '#cbb38c',
    shape: 'ROUND',
    capacity: 4,
  },
  WALL: { name: 'Wall', width: 200, height: 28, fill: '#59615c' },
  DOOR: { name: 'Door', width: 100, height: 28, fill: '#a98254' },
  WINDOW: { name: 'Window', width: 150, height: 28, fill: '#96b9bf' },
  ZONE: { name: 'Zone', width: 300, height: 200, fill: '#aab99a' },
};

export const objectLibraryItems: Array<{
  kind: ObjectKind;
  label: string;
  icon: typeof Circle;
}> = [
  { kind: 'TABLE', label: 'Table', icon: Circle },
  { kind: 'WALL', label: 'Wall', icon: BrickWall },
  { kind: 'DOOR', label: 'Door', icon: DoorOpen },
  { kind: 'WINDOW', label: 'Window', icon: PanelsTopLeft },
  { kind: 'ZONE', label: 'Zone', icon: Square },
];
