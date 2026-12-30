import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import type { CanvasObject } from '../../shared/layout';
import { actions, store } from './store';

const table: CanvasObject = {
  id: 'table-1',
  type: 'TABLE',
  name: 'Table 01',
  x: 100,
  y: 120,
  width: 120,
  height: 120,
  rotation: 0,
  fill: '#d6e4dc',
  shape: 'ROUND',
  tableNumber: '01',
  capacity: 4,
  entityId: 'entity-1',
  locked: false,
};

beforeEach(() => {
  store.dispatch(actions.replaceObjects([]));
});

test('adding an object updates editor state and selects it', () => {
  assert.doesNotThrow(() => store.dispatch(actions.addObject(table)));
  assert.deepEqual(store.getState().editor.objects, [table]);
  assert.equal(store.getState().editor.selectedId, table.id);
});

test('property and position edits can be undone and redone', () => {
  store.dispatch(actions.addObject(table));

  assert.doesNotThrow(() =>
    store.dispatch(actions.updateObject({ id: table.id, name: 'Window Table' })),
  );
  assert.doesNotThrow(() =>
    store.dispatch(actions.moveObject({ id: table.id, x: 250, y: 300 })),
  );
  assert.deepEqual(
    { x: store.getState().editor.objects[0].x, y: store.getState().editor.objects[0].y },
    { x: 250, y: 300 },
  );

  assert.doesNotThrow(() => store.dispatch(actions.undo()));
  assert.deepEqual(
    { x: store.getState().editor.objects[0].x, y: store.getState().editor.objects[0].y },
    { x: 100, y: 120 },
  );
  assert.doesNotThrow(() => store.dispatch(actions.undo()));
  assert.equal(store.getState().editor.objects[0].name, table.name);

  assert.doesNotThrow(() => store.dispatch(actions.redo()));
  assert.equal(store.getState().editor.objects[0].name, 'Window Table');
  assert.doesNotThrow(() => store.dispatch(actions.redo()));
  assert.deepEqual(
    { x: store.getState().editor.objects[0].x, y: store.getState().editor.objects[0].y },
    { x: 250, y: 300 },
  );
});

test('removing an object records history without cloning a draft', () => {
  store.dispatch(actions.addObject(table));
  assert.doesNotThrow(() => store.dispatch(actions.removeSelected()));
  assert.equal(store.getState().editor.objects.length, 0);
  assert.doesNotThrow(() => store.dispatch(actions.undo()));
  assert.equal(store.getState().editor.objects.length, 1);
});
