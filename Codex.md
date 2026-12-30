# Codex Session Context

## Product

**Cuberio** is the product name. The source brief is `restaurant_visual_platform_codex_brief.md`; do not use the prohibited existing brand name mentioned there. Product goal: a shared visual floor plan for owner design, staff operations, and future customer booking.

## Decisions from the brief

- React + Vite + TypeScript client; Express + TypeScript API; MongoDB + Mongoose.
- React Konva for the 2D architect, Redux Toolkit for client state, Zod for validation.
- Keep the product modular and the layout model independent from future 3D rendering.
- Persist logical coordinates; distinguish table business identity from its canvas representation.
- Keep the product name undecided and use neutral identifiers.

## Required code organization

- Keep both the frontend and backend modular by feature/domain. This is a standing requirement for all new code and refactors.
- Frontend code belongs in cohesive feature modules under `client/src/features/<feature>/`. Keep page composition, UI components, hooks/controllers, domain types, and API access in separate modules when they have distinct responsibilities. `App.tsx` should remain an application entry/composition point, not a home for an entire feature implementation.
- Backend code belongs in cohesive domain modules under `server/src/modules/<domain>/`, with routing, request handling, business logic, persistence models, and validation separated where useful. Shared schemas and cross-app contracts belong in `shared/`.
- Keep modules focused and make dependencies flow through explicit imports. Avoid monolithic components, route files, or services; split files when they own multiple unrelated responsibilities.
- Before adding a feature, inspect the existing structure and extend the relevant module instead of placing unrelated feature code in a root component or catch-all file.

## Work started this session

- Inspected the root: it initially contained only the product brief and no existing application code.
- Added npm workspaces for `client` and `server`, Vite/React/TypeScript setup, Express API, environment validation, a Mongoose layout model, and shared Zod layout/object schemas.
- Added an Architect page with object library, Konva stage, grid, zoom, pan gesture, selection, drag, transformer resize/rotate, inspector, Redux undo/redo, and draft save/publish controls. A browser-local draft fallback is available when the API cannot be reached.
- Split the Architect frontend into feature modules for page orchestration, canvas viewport, object library, properties panel, and editor model/config; keep future frontend and backend work aligned with the modular code-organization rule above.
- Added `README.md` with setup instructions and current API limitations.

## Current limitations / next work

- Dependencies and build/type checks have not been run yet.
- MongoDB layout persistence is started, but the editor currently creates or updates its current layout and does not provide a full saved-layout picker/reload workflow.
- The editor's table canvas object carries a generated `entityId`; a persistent table business entity and reliable entity-to-canvas relationship still need implementation.
- Draft/publish state is stored, but revision history, autosave, and safe publish/version lifecycle are incomplete.
- API has no authentication, role permissions, restaurant membership, or tenant isolation. Keep it local only.
- ESLint/Prettier configuration and tests are still outstanding.
- Continue using `Task.md` and the Notion board as the task/status source of truth; move completed implementation tickets into Test for the user's review.
