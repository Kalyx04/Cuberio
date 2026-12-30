import { BrickWall, Circle, DoorOpen, PanelsTopLeft, Square } from 'lucide-react';
import type { CanvasObject } from '../../../../shared/layout';

export type ObjectKind = CanvasObject['type'] | 'TABLE_TWO' | 'TABLE_FOUR' | 'TABLE_SIX' | 'HIGH_TABLE' | 'SOFA_TABLE' | 'RECEPTION' | 'ENTRANCE' | 'FENCE';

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
  TABLE_TWO: { type: 'TABLE', variant: 'TABLE_TWO', name: 'Table for 2', width: 90, height: 90, fill: '#cbb38c', shape: 'ROUND', capacity: 2 },
  TABLE_FOUR: { type: 'TABLE', variant: 'TABLE_FOUR', name: 'Table for 4', width: 120, height: 120, fill: '#cbb38c', shape: 'ROUND', capacity: 4 },
  TABLE_SIX: { type: 'TABLE', variant: 'TABLE_SIX', name: 'Table for 6', width: 150, height: 100, fill: '#cbb38c', shape: 'RECTANGLE', capacity: 6 },
  HIGH_TABLE: { type: 'TABLE', variant: 'HIGH_TABLE', name: 'High table', width: 100, height: 100, fill: '#b89468', shape: 'ROUND', capacity: 4 },
  SOFA_TABLE: { type: 'TABLE', variant: 'SOFA_TABLE', name: 'Sofa table', width: 160, height: 70, fill: '#b9a58a', shape: 'RECTANGLE', capacity: 0 },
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
  RECEPTION: { type: 'WALL', variant: 'RECEPTION', name: 'Main reception counter', width: 220, height: 60, fill: '#7d6650' },
  ENTRANCE: { type: 'DOOR', variant: 'ENTRANCE', name: 'Kitchen entrance', width: 125, height: 28, fill: '#a98254' },
  FENCE: { type: 'WALL', variant: 'FENCE', name: 'Outdoor seating fence', width: 200, height: 18, fill: '#71846a' },
};

export const objectLibraryItems: Array<{
  kind: ObjectKind;
  label: string;
  icon: typeof Circle;
}> = [
  { kind: 'TABLE_TWO', label: 'Tables for 2', icon: Circle },
  { kind: 'TABLE_FOUR', label: 'Tables for 4', icon: Circle },
  { kind: 'TABLE_SIX', label: 'Tables for 6', icon: Circle },
  { kind: 'HIGH_TABLE', label: 'High tables', icon: Circle },
  { kind: 'SOFA_TABLE', label: 'Sofa tables', icon: Circle },
  { kind: 'WALL', label: 'Wall', icon: BrickWall },
  { kind: 'DOOR', label: 'Door', icon: DoorOpen },
  { kind: 'WINDOW', label: 'Window', icon: PanelsTopLeft },
  { kind: 'ZONE', label: 'Zone', icon: Square },
  { kind: 'RECEPTION', label: 'Reception counter', icon: Square },
  { kind: 'ENTRANCE', label: 'Kitchen entrance', icon: DoorOpen },
  { kind: 'FENCE', label: 'Outdoor seating fence', icon: BrickWall },
];
