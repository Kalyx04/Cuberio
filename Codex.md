# Codex Session Context

## Product

**Cuberio** is the product name. The source brief is `restaurant_visual_platform_codex_brief.md`; do not use the prohibited existing brand name mentioned there. Product goal: a shared visual floor plan for owner design, staff operations, and future customer booking.

## Decisions from the brief

- React + Vite + TypeScript client; Express + TypeScript API; MongoDB + Mongoose.
- React Konva for the 2D architect, Redux Toolkit for client state, Zod for validation.
- Keep the product modular and the layout model independent from future 3D rendering.
- Persist logical coordinates; distinguish table business identity from its canvas representation.
- Keep the product name undecided and use neutral identifiers.

## Work started this session

- Inspected the root: it initially contained only the product brief and no existing application code.
- Added npm workspaces for `client` and `server`, Vite/React/TypeScript setup, Express API, environment validation, a Mongoose layout model, and shared Zod layout/object schemas.
- Added an Architect page with object library, Konva stage, grid, zoom, pan gesture, selection, drag, transformer resize/rotate, inspector, Redux undo/redo, and draft save/publish controls. A browser-local draft fallback is available when the API cannot be reached.
- Added `README.md` with setup instructions and current API limitations.

## Current limitations / next work

- Dependencies and build/type checks have not been run yet.
- MongoDB layout persistence is started, but the editor currently creates or updates its current layout and does not provide a full saved-layout picker/reload workflow.
- The editor's table canvas object carries a generated `entityId`; a persistent table business entity and reliable entity-to-canvas relationship still need implementation.
- Draft/publish state is stored, but revision history, autosave, and safe publish/version lifecycle are incomplete.
- API has no authentication, role permissions, restaurant membership, or tenant isolation. Keep it local only.
- ESLint/Prettier configuration and tests are still outstanding.
- Continue using `Task.md` and the Notion board as the task/status source of truth; move completed implementation tickets into Test for the user's review.
