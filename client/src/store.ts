import {
  configureStore,
  createSlice,
  current,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type { CanvasObject } from '../../shared/layout';

interface EditorState {
  objects: CanvasObject[];
  selectedId: string | null;
  zoom: number;
  pan: { x: number; y: number };
  grid: boolean;
  snap: boolean;
  history: CanvasObject[][];
  future: CanvasObject[][];
}
const initialState: EditorState = {
  objects: [],
  selectedId: null,
  zoom: 0.62,
  pan: { x: 100, y: 72 },
  grid: true,
  snap: true,
  history: [],
  future: [],
};
const commit = (state: EditorState) => {
  state.history.push(structuredClone(current(state.objects)));
  if (state.history.length > 60) state.history.shift();
  state.future = [];
};
const editor = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    addObject(state, action: PayloadAction<CanvasObject>) {
      commit(state);
      state.objects.push(action.payload);
      state.selectedId = action.payload.id;
    },
    updateObject(state, action: PayloadAction<Partial<CanvasObject> & { id: string }>) {
      const item = state.objects.find((o) => o.id === action.payload.id);
      if (item) {
        const changed = Object.entries(action.payload).some(
          ([key, value]) => key !== 'id' && item[key as keyof CanvasObject] !== value,
        );
        if (changed) {
          commit(state);
          Object.assign(item, action.payload);
        }
      }
    },
    moveObject(state, action: PayloadAction<{ id: string; x: number; y: number }>) {
      commit(state);
      const item = state.objects.find((o) => o.id === action.payload.id);
      if (item) {
        item.x = action.payload.x;
        item.y = action.payload.y;
      }
    },
    removeSelected(state) {
      if (!state.selectedId) return;
      commit(state);
      state.objects = state.objects.filter((o) => o.id !== state.selectedId);
      state.selectedId = null;
    },
    select(state, action: PayloadAction<string | null>) {
      state.selectedId = action.payload;
    },
    setZoom(state, action: PayloadAction<number>) {
      state.zoom = Math.max(0.12, Math.min(1.8, action.payload));
    },
    setPan(state, action: PayloadAction<{ x: number; y: number }>) {
      state.pan = action.payload;
    },
    toggleGrid(state) {
      state.grid = !state.grid;
    },
    toggleSnap(state) {
      state.snap = !state.snap;
    },
    undo(state) {
      const previous = state.history.pop();
      if (previous) {
        state.future.unshift(structuredClone(current(state.objects)));
        state.objects = previous;
        state.selectedId = null;
      }
    },
    redo(state) {
      const next = state.future.shift();
      if (next) {
        state.history.push(structuredClone(current(state.objects)));
        state.objects = next;
        state.selectedId = null;
      }
    },
    replaceObjects(state, action: PayloadAction<CanvasObject[]>) {
      state.objects = action.payload;
      state.history = [];
      state.future = [];
      state.selectedId = null;
    },
    replaceObjectsAndAdd(state, action: PayloadAction<{ objects: CanvasObject[]; object: CanvasObject }>) {
      commit(state);
      state.objects = [...action.payload.objects, action.payload.object];
      state.selectedId = action.payload.object.id;
    },
  },
});
export const actions = editor.actions;
export const store = configureStore({ reducer: { editor: editor.reducer } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
