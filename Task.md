# Work Tracker

## Notion source of truth

- **Build Board:** [Restaurant Visual Platform — Build Board](https://app.notion.com/p/43ff3ac7cba081c38cefe7200ff20cce)
- **Tickets database / board:** [Restaurant Visual Platform Tickets](https://app.notion.com/p/43ff3ac7cba081e98d02eba1395d39b3)
- **Current placement bug ticket:** [Fix object placement and canvas interaction](https://app.notion.com/p/446f3ac7cba0814fb74dd8e6676c006f)
- Check the **Improvement** group for feedback before starting implementation. Current review feedback includes **RVP-3**: “The tables or any entities are not being selected.”

Status flow: **To Do -> In Progress -> Test -> Done**. If a tested item needs changes, move it to **Improvement** and capture the feedback. Return it to **In Progress** when implementation resumes. **Test** means ready for your hands-on review; it does not mean you have accepted the feature.

## Done

- [x] **FND-001 - Inspect brief and repository.** Read `restaurant_visual_platform_codex_brief.md`; confirmed the workspace initially had no app code.

## In Progress

- [ ] **VIS-001 - Build the architectural-plan visual direction.** Option 2 selected: top-down table seating symbols, architectural wall/door/window details, muted zones, and a warmer floor/grid treatment.
- [ ] **RVP-3 - Build Architect shell and canvas.** Placement failed because the history snapshot called `structuredClone` on an Immer draft. Snapshot the plain state and cover the history paths with reducer tests. [Notion ticket](https://app.notion.com/p/43ff3ac7cba081539eeefc4d6d98af18)
- [ ] **ARC-001 follow-up - Restore canvas object selection.** RVP-3 Improvement feedback: tables and other canvas entities do not select. Select on pointer-down and drag-start so click and drag interactions activate the inspector and Transformer.
- [ ] **ARC-002 follow-up - Restore property undo/redo.** Property edits now enter editor history, and toolbar undo/redo marks the document dirty so autosave persists the result.
- [ ] **ARC-003 - Persist layout draft and publish state.** Basic POST/PUT API save and local browser draft fallback exist. Saved-layout browsing/loading, autosave, revisions, and a robust draft/publish lifecycle remain.
- [ ] **ARC-005 - Add saved-layout list and reload.** Added an API-backed saved-layout selector and load flow in the editor; needs hands-on verification.
- [ ] **ARC-006 - Add autosave and revision-safe draft/publish.** Added a 1.5-second autosave after edits and an expected-revision check for API updates; conflict UX and recovery still need review.

## Test

- [ ] **ARCH-REF-001 - Modularize frontend feature structure.** Architect page orchestration, canvas viewport, object library, properties panel, and feature model/config are separated under `client/src/features/architect/`; `App.tsx` is a small entry point. Frontend and backend TypeScript checks pass.

## Improvement

- [ ] **RVP-12 - Fix object placement and canvas interaction.** User reports objects still do not render after click or drag/drop. Also guard the Konva Stage from transient zero-size measurements that throw `drawImage` errors. [Notion ticket](https://app.notion.com/p/446f3ac7cba0814fb74dd8e6676c006f)
- [ ] **RVP-4 / ARC-002 - Add table properties and canvas interactions.** Notion status is Improvement; selection and property undo/redo are addressed, but the full interaction set still needs review.
- [ ] **FND-002 - Establish client/server workspace foundation.** Notion status is Improvement; review the ticket details before returning it to implementation.

## To Do

- [ ] **FND-003 - Add lint, format and automated checks.** Configure ESLint and Prettier; add focused coordinate, reducer, schema, and API checks.
- [ ] **ARC-004 - Create persistent table entities and entity links.** Replace placeholder entity IDs and validate the business entity reference.
- [ ] **SEC-001 - Add authentication and tenant security.** Add membership and role checks plus tenant-scoped reads/writes before real restaurant data or deployment.
- [ ] **ARC-007 - Finish editor details from the brief.** Review object interactions, keyboard behavior, accessibility and responsive layout; address feedback from Test tickets.

## Feedback protocol

When an item reaches **Test**, you can move it to **Done** after acceptance or move it to **Improvement** and record the requested changes. I will move improvement work back to **In Progress** as implementation resumes.
