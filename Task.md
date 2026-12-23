# Work Tracker

Status flow: **To Do -> In Progress -> Test -> Done**. If a tested item needs changes, move it to **Improvement** and capture the feedback. Return it to **In Progress** when implementation resumes. **Test** means ready for your hands-on review; it does not mean you have accepted the feature.

## Done

- [x] **FND-001 - Inspect brief and repository.** Read `restaurant_visual_platform_codex_brief.md`; confirmed the workspace initially had no app code.

## In Progress

- [ ] **ARC-003 - Persist layout draft and publish state.** Basic POST/PUT API save and local browser draft fallback exist. Saved-layout browsing/loading, autosave, revisions, and a robust draft/publish lifecycle remain.

## Test

- [ ] **FND-002 - Establish client/server workspace foundation.** React/Vite/TypeScript client, Express/TypeScript server, environment validation, shared Zod schema, Mongoose layout model, and local setup docs. `npm run typecheck` and `npm run build` pass. Please check local setup with MongoDB.
- [ ] **ARC-001 - Build Architect shell and canvas.** Premium editor shell, Konva canvas, grid, pan/zoom, object library, table/wall/door/window/zone placement, selection and drag. Please check visual layout and interactions in the browser.
- [ ] **ARC-002 - Add table properties and canvas interactions.** Table shapes, number, capacity, dimensions, position, fill, rotation, resize/rotate Transformer, snapping, delete, undo and redo. Please exercise these interactions and report issues.

## To Do

- [ ] **FND-003 - Add lint, format and automated checks.** Configure ESLint and Prettier; add focused coordinate, reducer, schema, and API checks.
- [ ] **ARC-004 - Create persistent table entities and entity links.** Replace placeholder entity IDs and validate the business entity reference.
- [ ] **ARC-005 - Add saved-layout list and reload.** Let the owner select and reload a MongoDB layout in the editor.
- [ ] **ARC-006 - Add autosave and revision-safe draft/publish.** Persist versions and support reliable recovery and publishing.
- [ ] **SEC-001 - Add authentication and tenant security.** Add membership and role checks plus tenant-scoped reads/writes before real restaurant data or deployment.
- [ ] **ARC-007 - Finish editor details from the brief.** Review object interactions, keyboard behavior, accessibility and responsive layout; address feedback from Test tickets.

## Feedback protocol

When an item reaches **Test**, you can move it to **Done** after acceptance or move it to **Improvement** and record the requested changes. I will move improvement work back to **In Progress** as implementation resumes.
