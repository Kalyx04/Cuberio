# Restaurant Visual Operations Platform

## Product Brief, Architecture Decisions & Codex Implementation Guide

**Document purpose:** Give Codex a durable, self-contained understanding
of the product concept, decisions made so far, proposed architecture,
and the first implementation milestones.

**Status:** Initial POC blueprint\
**Product name:** **TBD**. Do not use "DineSpace" as the product name.
It is already in use.\
**Temporary repository name:** `restaurant-visual-platform` (working
identifier only, not a public brand).

------------------------------------------------------------------------

# 1. Executive Summary

We are building a **visual-first restaurant management platform**. The
defining feature is an interactive restaurant floor-plan editor that
lets restaurant owners create a digital representation of their physical
restaurant.

The platform is not intended to be another conventional restaurant POS
with tables represented only as rows in a list. The central idea is:

> **One restaurant, one digital floor plan, multiple experiences.**

-   **Owners and managers** design and configure the restaurant layout.
-   **Restaurant staff** use the same layout to operate tables, view
    orders, identify assigned waiters, and monitor table activity.
-   **Customers** will eventually use a published, simplified version of
    the layout to explore seating and choose a preferred table when
    making a reservation.

A user should be able to locate Table 09 on the visual floor plan and
click it to see its operational details, rather than searching through a
long table list.

The first POC should prove the core visual experience and its technical
foundation. Build the 2D architect first, then connect it to table
operations. A 3D view and full customer reservation flow are future
capabilities; the architecture should anticipate them without making
them blockers for the initial POC.

------------------------------------------------------------------------

# 2. Product Naming

The previous working name **DineSpace must not be used** because it is
already being used by another party.

The final product name is undecided. Treat naming as an open workstream.

## Naming requirements

The name should:

-   Be distinctive and suitable for a long-term SaaS product.
-   Communicate hospitality, spatial design, table experience, or
    restaurant operations without being too literal.
-   Be easy to pronounce and spell in Indian and international markets.
-   Work as a product brand, not merely as a feature name.
-   Have a plausible domain and social handle opportunity.

## Naming validation required before adoption

Do not claim that a name is unique or available without checking. Before
finalising any candidate, verify:

1.  Domain availability and relevant domain variations.
2.  Existing SaaS/software products with the same or confusingly similar
    name.
3.  Relevant trademark databases and classes in intended markets.
4.  Company/business name conflicts where applicable.
5.  Social handles, if relevant.

Until the name is confirmed, use neutral identifiers such as
`restaurant-visual-platform`, `restaurant-platform`, or `architect` in
code, package names, environment variables, and documentation. Do not
hardcode "DineSpace" into source code.

------------------------------------------------------------------------

# 3. Product Vision and Experiences

The platform has three connected experiences sharing one backend and a
common restaurant data model.

## 3.1 Owner Studio

For restaurant owners and managers:

-   Create and configure a restaurant.
-   Create multiple floors (for example, Ground Floor, First Floor,
    Terrace).
-   Design floor layouts using a drag-and-drop canvas.
-   Add tables, chairs, walls, doors, windows, zones, labels, and
    decorations.
-   Configure table number, shape, capacity, and location attributes.
-   Save layouts as drafts and publish approved versions.
-   Manage staff and permissions.
-   Configure menus and reservations in later phases.
-   View business and operational analytics in later phases.

## 3.2 Restaurant Operations

For waiters, managers, kitchen staff, and cashiers:

-   View the restaurant's floor plan.
-   Click a table to inspect its current state.
-   See table number, capacity, assigned waiter, customer/party, active
    order, order value, elapsed dining time, and payment state as
    applicable.
-   Create and update orders.
-   Track kitchen preparation and ready status.
-   Handle table transfer, merge, bill request, and payment workflows in
    later phases.

The floor map should be the primary visual navigation surface, not just
a decorative dashboard.

## 3.3 Customer Booking Experience (future phase)

Customers should eventually be able to:

1.  Open a restaurant's public booking page.
2.  Select date, time, and party size.
3.  Explore a published, read-only restaurant floor plan.
4.  See which tables are available, held, or unavailable.
5.  Explore seating attributes such as window-side, outdoor, VIP, quiet
    area, or accessible seating.
6.  Select a preferred table and confirm a reservation.

Customer-facing layouts must be simplified and safe. Never expose staff
assignments, order details, customer identities, internal notes, or
private operational statuses.

A customer selecting a table is a request/preference until the backend
validates and confirms the reservation. Prevent double booking with
server-side atomic validation and appropriate database
constraints/transactions.

------------------------------------------------------------------------

# 4. Confirmed Product and Technical Decisions

These decisions have been made and should be treated as the current
baseline.

  -----------------------------------------------------------------------
  Area                                Decision
  ----------------------------------- -----------------------------------
  Product category                    Visual-first restaurant management
                                      SaaS

  Platform                            Web application

  Initial editor                      2D interactive floor-plan editor

  Future visual mode                  3D representation/editor

  Canvas library                      React Konva

  Design direction                    Premium hospitality-inspired
                                      interface

  Canvas units                        Abstract logical units, not
                                      metres/feet in the POC

  Frontend                            React + Vite + TypeScript

  Backend                             Node.js + Express + TypeScript

  Database                            MongoDB

  ODM                                 Mongoose

  State management                    **Redux Toolkit (RTK)**

  API/server-state integration        Prefer RTK Query to avoid
                                      duplicating API cache state in
                                      Redux and another query library

  Validation                          Zod

  Real-time                           Socket.IO, introduced when
                                      operational live updates are
                                      implemented

  3D future                           Three.js / React Three Fiber

  Deployment goal                     POC using free tiers/local
                                      development; no paid services
                                      required initially

  Architecture style                  Modular monolith, not microservices

  SaaS model                          Multi-tenant architecture from the
                                      beginning

  Primary audiences                   Owners/managers and restaurant
                                      operational staff; customers in a
                                      later booking experience
  -----------------------------------------------------------------------

**Do not introduce Zustand.** The user has experience with Redux Toolkit
and has explicitly selected Redux for this project.

**Do not introduce Next.js for the POC.** Use a conventional React +
Vite SPA to keep deployment simple and independently deployable from the
Express API.

------------------------------------------------------------------------

# 5. Proposed Technology Stack

## Frontend

-   React
-   Vite
-   TypeScript
-   Tailwind CSS
-   shadcn/ui (optional; use only where it helps)
-   Lucide React
-   React Konva + Konva
-   Redux Toolkit
-   RTK Query
-   React Router
-   Zod
-   React Hook Form (when forms become substantial)

## Backend

-   Node.js
-   Express
-   TypeScript
-   Mongoose
-   MongoDB
-   Zod
-   JWT access/refresh token approach
-   bcryptjs or another maintained password-hashing library
-   Socket.IO (for later real-time operational events)
-   CORS and dotenv

## Testing and quality

-   Vitest
-   React Testing Library
-   Playwright for browser/E2E tests
-   ESLint
-   Prettier

## Future 3D support

-   Three.js
-   React Three Fiber

Do not implement a full 3D editor in the initial milestone. The shared
layout model should be designed so a future 3D renderer can interpret
it, with optional 3D-specific properties added when required.

------------------------------------------------------------------------

# 6. High-Level System Architecture

Use a **modular monolith** for the POC. Keep frontend and backend
independently deployable, but do not split the backend into
microservices.

``` text
Browser
  |
  +-- Owner Studio (React + Vite)
  +-- Operations UI (React + Vite)
  +-- Public Booking UI (future)
  |
  | REST API / Socket.IO
  v
Express API
  |
  +-- Auth and Memberships
  +-- Restaurants
  +-- Floors
  +-- Layouts
  +-- Tables
  +-- Orders (later)
  +-- Reservations (later)
  +-- Staff (later)
  |
  v
MongoDB
```

The frontend may use separate routes/layouts for Owner Studio,
Operations, and public booking. They should consume the same underlying
restaurant data model and API.

## 6.1 Multi-tenancy

Use one MongoDB database with shared collections and tenant scoping
through `restaurantId` for the POC.

Important rules:

-   Every restaurant-owned document must be associated with a
    restaurant.
-   Authenticate the user and resolve their active membership on the
    server.
-   Never trust a client-provided `restaurantId` as proof of access.
-   Every read and write must enforce tenant membership and role
    permissions.
-   A user may eventually belong to multiple restaurants, so model
    membership separately from the User document.
-   Add compound indexes that include tenant identifiers where
    appropriate.
-   Test cross-tenant access explicitly.

## 6.2 Roles

Initial roles:

-   `OWNER`
-   `MANAGER`
-   `WAITER`
-   `KITCHEN`
-   `CASHIER`

The first architect milestone can implement owner/manager permissions
first, but the data model should not prevent the other roles.

------------------------------------------------------------------------

# 7. Visual Architect: Core Design Principles

The Visual Architect is the product's primary differentiator and must be
treated as a reusable subsystem.

## 7.1 Keep four concerns separate

1.  **Business entity:** The real restaurant table record (identity,
    number, capacity, restaurant, floor, etc.).
2.  **Canvas object:** Its visual placement, dimensions, rotation,
    z-order, and visual properties.
3.  **Editor state:** Selection, active tool, zoom, pan, temporary drag
    state, and interaction mode.
4.  **Renderer:** How the object is drawn on the canvas.

For example, Table 09 has a persistent table entity. A layout object
references that entity through `entityId` and stores its visual
position. Moving Table 09 must not change its identity, order history,
or reservation history.

The canvas must not become the source of truth for operational state
such as occupancy or active orders.

## 7.2 Initial editor layout

Use a premium hospitality-inspired visual design:

-   Top toolbar: restaurant/floor selector, undo/redo, zoom, save state,
    preview, publish.
-   Left sidebar: object library and layers.
-   Centre: interactive canvas viewport.
-   Right sidebar: contextual properties inspector.
-   Optional bottom status bar: zoom level, selected object count, save
    state, canvas dimensions.

The canvas should feel polished and calm. Avoid an overly technical CAD
appearance. Use refined typography, subtle borders, restrained colour,
clear selection states, and a premium hospitality visual language.

## 7.3 Object library

Initial object types:

-   Table: round, square, rectangle.
-   Chair/seating marker.
-   Wall.
-   Door.
-   Window.
-   Zone.
-   Decoration.
-   Text/label.

For the first working slice, implement tables first. Then walls, doors,
windows, and zones.

## 7.4 Konva layers

Recommended stage structure:

``` text
KonvaStage
  BackgroundLayer
  GridLayer
  StructureLayer
  FurnitureLayer
  AnnotationLayer
  InteractionLayer
```

-   Background and grid layers should generally be non-interactive.
-   Structure layer: walls, doors, windows.
-   Furniture layer: tables, chairs, decorations.
-   Annotation layer: text, labels, measurements.
-   Interaction layer: selection outlines, Transformer controls, guides.

Use Konva's `listening` setting appropriately to avoid unnecessary
hit-testing. Avoid redrawing all layers for every small interaction
where practical.

## 7.5 Interaction requirements

Initial interaction requirements:

-   Add an object from the library by drag-and-drop.
-   Also support clicking an object type to add it near the viewport
    centre.
-   Select and deselect objects.
-   Drag to move.
-   Multi-select (for example Shift + click).
-   Resize using Transformer handles.
-   Rotate using Transformer controls.
-   Delete selected object.
-   Copy/paste can be added after core interactions.
-   Keyboard shortcuts:
    -   Delete/Backspace: delete selected object.
    -   Ctrl/Cmd + Z: undo.
    -   Ctrl/Cmd + Shift + Z: redo.
    -   Space + drag: pan.
    -   Escape: cancel/deselect.
-   Mouse wheel or trackpad: zoom, with deliberate behaviour and
    sensible bounds.
-   Grid visibility and snapping can be toggled independently.
-   Initial grid spacing: 10 logical units.
-   Add alignment guides after the basic editor works.

Temporary drag coordinates should not be committed as a new history
entry on every pointer movement. Commit a single move command when the
drag ends.

------------------------------------------------------------------------

# 8. Coordinate System

Use **abstract logical units** for the POC.

Suggested default floor canvas: `2000 x 1500` logical units. This is a
configurable initial default, not a hard limit.

Three coordinate spaces must be kept distinct:

1.  Browser/screen coordinates.
2.  Konva stage coordinates.
3.  Restaurant document/logical coordinates.

Persist only logical document coordinates. Do not persist browser pixel
coordinates, current viewport size, or current zoom as object positions.

Zoom and pan are viewport/editor state, not layout geometry.

Create tested utilities for converting pointer positions into logical
canvas coordinates. Account for stage translation and scale correctly.

Grid snapping should be applied in logical coordinates. For example,
with a 10-unit grid, a position of 423 may snap to 420 when snapping is
enabled.

Do not introduce metres or feet into the initial POC. Real-world scale
can be considered later.

------------------------------------------------------------------------

# 9. Canvas Object Model

Use TypeScript discriminated unions. Avoid one giant interface with many
unrelated optional fields.

A simplified conceptual model:

``` typescript
export type CanvasObjectType =
  | "TABLE"
  | "CHAIR"
  | "WALL"
  | "DOOR"
  | "WINDOW"
  | "ZONE"
  | "DECORATION"
  | "TEXT";

export interface BaseCanvasObject {
  id: string;
  type: CanvasObjectType;
  name: string;

  position: {
    x: number;
    y: number;
    rotation: number;
  };

  dimensions: {
    width: number;
    height: number;
  };

  style: {
    fill: string;
    stroke: string;
    strokeWidth: number;
    opacity: number;
  };

  locked: boolean;
  visible: boolean;
  zIndex: number;

  createdAt: string;
  updatedAt: string;
}
```

Table object:

``` typescript
export interface TableCanvasObject extends BaseCanvasObject {
  type: "TABLE";
  entityId: string;

  table: {
    tableNumber: string;
    shape: "ROUND" | "SQUARE" | "RECTANGLE";
    capacity: number;
    zone?: string;
    attributes: string[];
  };

  seating: {
    arrangement: "AUTO" | "CUSTOM";
    positions: Array<{
      x: number;
      y: number;
      rotation: number;
    }>;
  };
}
```

Wall object:

``` typescript
export interface WallCanvasObject extends BaseCanvasObject {
  type: "WALL";

  wall: {
    startPoint: { x: number; y: number };
    endPoint: { x: number; y: number };
    thickness: number;
    material?: string;
  };
}
```

Door object:

``` typescript
export interface DoorCanvasObject extends BaseCanvasObject {
  type: "DOOR";

  door: {
    openingDirection: "LEFT" | "RIGHT";
    openingAngle: number;
  };
}
```

Window object:

``` typescript
export interface WindowCanvasObject extends BaseCanvasObject {
  type: "WINDOW";

  window: {
    style: "STANDARD" | "FLOOR_TO_CEILING";
  };
}
```

Zone object:

``` typescript
export interface ZoneCanvasObject extends BaseCanvasObject {
  type: "ZONE";

  zone: {
    zoneType: "INDOOR" | "OUTDOOR" | "VIP" | "BAR" | "PRIVATE";
    description?: string;
  };
}
```

Then define the union:

``` typescript
export type CanvasObject =
  | TableCanvasObject
  | WallCanvasObject
  | DoorCanvasObject
  | WindowCanvasObject
  | ZoneCanvasObject;
```

Add Chair, Decoration, and Text variants when those renderers are
implemented.

**Implementation note:** These interfaces are an initial direction, not
a reason to copy every field blindly. Refine geometry as needed, but
preserve the separation between business entity and visual object. Use
shared Zod schemas for runtime validation at API boundaries.

------------------------------------------------------------------------

# 10. Frontend Component Architecture

Suggested structure:

``` text
client/src/
  app/
    App.tsx
    router.tsx
    store.ts

  features/
    architect/
      components/
        ArchitectPage.tsx
        ArchitectHeader.tsx
        ArchitectWorkspace.tsx
        ObjectLibrary.tsx
        PropertiesInspector.tsx
        LayersPanel.tsx
        CanvasViewport.tsx

      canvas/
        KonvaStage.tsx
        layers/
          BackgroundLayer.tsx
          GridLayer.tsx
          StructureLayer.tsx
          FurnitureLayer.tsx
          AnnotationLayer.tsx
          InteractionLayer.tsx

      renderers/
        ObjectRenderer.tsx
        TableRenderer.tsx
        ChairRenderer.tsx
        WallRenderer.tsx
        DoorRenderer.tsx
        WindowRenderer.tsx
        ZoneRenderer.tsx
        TextRenderer.tsx

      tools/
        selection/
        table/
        wall/
        door/
        window/
        zone/

      geometry/
        coordinates.ts
        snapping.ts
        bounds.ts
        alignment.ts

      history/
        commands/
        HistoryManager.ts

      schemas/
      types/
      utils/

    restaurants/
    floors/
    operations/
    orders/
    reservations/

  store/
    store.ts
    api/
      baseApi.ts
    architect/
      editorSlice.ts
      documentSlice.ts
      historySlice.ts
    application/
      uiSlice.ts
      preferencesSlice.ts

  components/
    ui/
    shared/

  lib/
  hooks/
```

Keep the architecture proportional to the implementation. Do not create
dozens of empty files or abstractions before they are needed.

## 10.1 Redux Toolkit state design

Use Redux Toolkit. Do not use Zustand.

Recommended separation:

-   `editorSlice`: active tool, selected IDs, zoom, pan, grid/snap
    settings, viewport-related state.
-   `documentSlice`: working layout objects and layout metadata.
-   `historySlice` or a dedicated history manager: undo/redo history.
-   `uiSlice`: sidebar state, dialogs, notifications, and general UI
    state.
-   RTK Query: API requests, server cache, loading/error state, and
    invalidation.

Avoid putting high-frequency transient pointer movement into the global
Redux store if it causes unnecessary renders. Keep drag previews local
to the relevant interaction/component and commit the final geometry to
the document slice on drag end.

Use selectors so components subscribe only to the state they need.

History should group a drag/resize/rotate interaction into one undoable
operation, rather than creating a history entry for every pointer event.
A command-based history abstraction is acceptable even if Redux stores
the resulting document state.

Do not introduce both RTK Query and TanStack Query for the same API
state. Prefer RTK Query for this Redux-based project unless a concrete
requirement justifies otherwise.

------------------------------------------------------------------------

# 11. MongoDB Data Model

Initial collections:

1.  `users`
2.  `restaurants`
3.  `memberships`
4.  `floors`
5.  `tables`
6.  `layouts`

Later collections:

-   `orders`
-   `orderItems`
-   `reservations`
-   `customers`
-   `menuCategories`
-   `menuItems`
-   `payments`
-   `staffAssignments`

## 11.1 Restaurant

Fields:

-   `name`
-   `slug`
-   `ownerId`
-   `description`
-   `status`
-   timestamps

Use a unique index on `slug` if public restaurant URLs use globally
unique slugs.

## 11.2 Membership

Fields:

-   `userId`
-   `restaurantId`
-   `role`
-   `status`
-   timestamps

Use a unique compound index on `{ userId, restaurantId }`.

## 11.3 Floor

Fields:

-   `restaurantId`
-   `name`
-   `floorNumber`
-   `canvas.width`
-   `canvas.height`
-   `isActive`
-   timestamps

Suggested initial canvas default: width 2000, height 1500.

## 11.4 Table

Fields:

-   `restaurantId`
-   `floorId`
-   `tableNumber`
-   `capacity`
-   `shape`
-   `attributes`
-   `isActive`
-   timestamps

Use a unique compound index on `{ restaurantId, floorId, tableNumber }`.

Table status, current order, assigned waiter, and customer session
belong to operational data, not the architect's layout document.

## 11.5 Layout

Fields:

-   `restaurantId`
-   `floorId`
-   `version`
-   `status`: `DRAFT`, `PUBLISHED`, or `ARCHIVED`
-   `objects`
-   `settings`
-   `createdBy`
-   timestamps

The `objects` array contains validated discriminated canvas objects.
MongoDB `Schema.Types.Mixed` may be used initially for the nested object
array, but the API must validate all incoming objects with Zod. Do not
treat `Mixed` as validation.

Recommended settings:

-   `gridSize`
-   `gridEnabled`
-   `snapEnabled`

Versioning rules:

-   A floor should have one current draft and one current published
    layout.
-   Editing a draft must not mutate the currently published layout.
-   Publishing should create/promote a version using a safe server-side
    operation.
-   Use revision/version checks to prevent silent overwrites from
    concurrent editors.
-   Add suitable indexes for restaurant, floor, status, and version
    queries.

For the initial POC, a single active editor per layout is sufficient.
Other users may view the layout. A simple expiring edit lock can be
added if needed. Collaborative editing is out of scope.

------------------------------------------------------------------------

# 12. API Design for the Architect POC

Initial REST endpoints:

  Method   Endpoint                              Purpose
  -------- ------------------------------------- ------------------------
  POST     `/api/restaurants`                    Create restaurant
  GET      `/api/restaurants/:id`                Get restaurant
  POST     `/api/floors`                         Create floor
  GET      `/api/floors/:id`                     Get floor
  POST     `/api/floors/:id/tables`              Create table entity
  GET      `/api/floors/:id/tables`              List table entities
  POST     `/api/floors/:id/layouts`             Create draft layout
  GET      `/api/floors/:id/layouts/draft`       Load current draft
  PUT      `/api/layouts/:id`                    Save draft layout
  POST     `/api/layouts/:id/publish`            Publish layout
  GET      `/api/floors/:id/layouts/published`   Fetch published layout

All endpoints must:

-   Authenticate where required.
-   Resolve the user's membership and role on the server.
-   Enforce tenant scoping.
-   Validate request payloads with Zod.
-   Return consistent error responses.
-   Avoid leaking internal data to public endpoints.

Socket.IO is not required for the initial canvas save/load milestone.
Use REST for layout persistence. Introduce Socket.IO for live
table/order/reservation updates in the operations milestone.

------------------------------------------------------------------------

# 13. Save, Autosave, and Recovery

Expected save lifecycle:

1.  User changes an object.
2.  The document is marked dirty.
3.  Wait approximately 1.5 seconds after the last committed edit before
    autosaving.
4.  Send the layout with its expected revision.
5.  Backend validates and persists it.
6.  Backend returns the new revision.
7.  Frontend marks the document saved.

Additional requirements:

-   Do not send an API request for every pointer movement.
-   Save after a completed drag/resize/rotate interaction.
-   Warn before leaving with unsaved changes.
-   Attempt a local recovery copy for unsaved work.
-   Show clear states: `Saved`, `Saving`, `Unsaved changes`, and
    `Save failed`.
-   Handle revision conflicts instead of silently overwriting another
    user's changes.
-   Save before switching floors where practical.

The exact local recovery mechanism can be decided during implementation.
Avoid storing authentication secrets in browser storage.

------------------------------------------------------------------------

# 14. Future 3D and Customer-Facing Rendering

The layout model should be renderer-independent.

The 2D editor uses React Konva. A future 3D view can use Three.js/React
Three Fiber.

Keep shared geometry and object definitions in a reusable visual-engine
module/package when the codebase justifies extracting it.

Potential future structure:

``` text
packages/
  restaurant-core/
    models/
    schemas/

  visual-engine/
    models/
    geometry/
    renderers/

  architect-editor/
    tools/
    interactions/
    panels/

  shared-ui/
```

Do not over-engineer this as a package workspace on day one if it slows
the first implementation. Maintain clean module boundaries first;
extract packages when there is a real second consumer.

The public customer floor-plan viewer should reuse the same layout model
but have a separate read-only renderer and strict data filtering. It
must never expose editor controls or private operations data.

------------------------------------------------------------------------

# 15. Free POC Deployment Strategy

The POC must be developed and demonstrated without requiring paid
infrastructure.

Candidate deployment approach:

-   Frontend: Vercel or Netlify free tier.
-   Backend: a free Node hosting tier where available (for example,
    Render, subject to current plan limits).
-   Database: MongoDB Atlas free tier, subject to current eligibility
    and limits.
-   Images/assets: local assets for initial demo; select a free-tier
    object storage option only if needed.

These are candidates, not guaranteed current entitlements. Check current
limits and availability before relying on any provider.

Potential free-hosting constraints:

-   Backend may sleep after inactivity.
-   Initial requests may be slow after wake-up.
-   WebSocket connections may disconnect.
-   Free database storage and connection limits may apply.

Mitigations:

-   Implement Socket.IO reconnection for the later real-time phase.
-   Display connection state.
-   Keep server state in MongoDB, not process memory.
-   Make API operations retry-safe where appropriate.
-   Make the app work locally without relying on the hosted backend.
-   Do not promise production-grade uptime or payment reliability on
    free hosting.

Do not introduce Redis, Kubernetes, microservices, paid managed
services, or a paid authentication provider for the initial POC.

------------------------------------------------------------------------

# 16. Development Roadmap

Suggested roadmap, assuming focused part-time development. Treat weeks
as estimates, not deadlines.

## Phase 0 --- Foundation

-   Monorepo or clearly separated `client` and `server` projects.
-   React + Vite + TypeScript setup.
-   Express + TypeScript setup.
-   MongoDB connection.
-   Environment configuration.
-   ESLint and Prettier.
-   Shared types and validation approach.
-   Basic application shell.

## Phase 1 --- Visual Architect (highest priority)

-   Architect page and premium UI shell.
-   Konva Stage and viewport.
-   Background and grid layers.
-   Pan and zoom.
-   Object library.
-   Add circular, square, and rectangular tables.
-   Select and drag tables.
-   Resize and rotate.
-   Table properties inspector.
-   Create table business entity and link canvas object using
    `entityId`.
-   Add walls, doors, windows, and zones.
-   Grid snapping.
-   Undo and redo.
-   Save and reload layout from MongoDB.
-   Autosave and revision handling.
-   Draft/publish workflow.

## Phase 2 --- Table Operations

-   Operations floor map.
-   Table status.
-   Customer/party information.
-   Waiter assignment.
-   Basic order creation.
-   Table details panel.
-   Socket.IO live updates.

## Phase 3 --- Customer Booking

-   Public restaurant page.
-   Published layout viewer.
-   Date/time/party-size selection.
-   Available/held/unavailable table states.
-   Reservation validation.
-   Conflict prevention and table holds.
-   Reservation confirmation.

## Phase 4 --- 3D Preview

-   Three.js/React Three Fiber integration.
-   Convert supported 2D objects to 3D representations.
-   Camera controls.
-   Basic materials and heights.
-   Keep 2D and 3D views driven by the same layout data.

## Later possibilities

-   Kitchen display system.
-   Billing and payments.
-   Staff management.
-   Analytics and heatmaps.
-   Multi-branch management.
-   Smart seating.
-   AI-assisted layout suggestions.
-   AR navigation.

------------------------------------------------------------------------

# 17. First Sprint: Build the First Table

Do not begin by implementing every module. The first vertical slice
should make the core product tangible.

## Sprint objective

Open the web application, add Table 01 to a canvas, move it, select it,
edit its properties, and see those changes reflected immediately.

## Tasks

1.  Initialise React + Vite + TypeScript.
2.  Install and configure React Konva.
3.  Install and configure Redux Toolkit.
4.  Configure the Redux store and typed hooks.
5.  Create the premium Architect page shell.
6.  Implement the canvas viewport.
7.  Add a circular table renderer.
8.  Add a table object through the object library.
9.  Implement selection.
10. Implement drag.
11. Implement the properties inspector.
12. Edit table number and capacity.
13. Implement zoom and pan.
14. Add unit tests for coordinate conversion and relevant reducers.

## Definition of Done

-   The app starts locally using documented commands.
-   The canvas renders without errors.
-   A table can be added.
-   The table can be selected and moved.
-   The table number and capacity can be edited.
-   Canvas coordinates remain correct while zooming and panning.
-   No Zustand dependency is present.
-   The code is typed and organised into sensible feature modules.

Persistence can be the next slice if keeping Sprint 1 focused makes the
implementation more reliable.

------------------------------------------------------------------------

# 18. Instructions to Codex

Act as a senior full-stack engineer helping build this product
incrementally.

## Working rules

1.  **Inspect the existing repository before making changes.** Do not
    overwrite existing work or assume the repository is empty.
2.  Read this document and use it as the current product and
    architecture brief.
3.  Do not use the name DineSpace in new code, UI, package names, or
    public-facing copy. The product name is TBD.
4.  Use React + Vite, not Next.js, for the POC.
5.  Use Redux Toolkit. Do not use Zustand.
6.  Prefer RTK Query for API state. Do not add TanStack Query for the
    same server data.
7.  Use React Konva for the 2D canvas.
8.  Use TypeScript throughout frontend and backend.
9.  Keep the backend as a modular Express monolith.
10. Enforce tenant isolation and server-side authorisation from the
    start.
11. Keep business entities separate from canvas objects.
12. Persist logical canvas coordinates, never screen coordinates.
13. Validate API payloads at runtime with Zod.
14. Do not implement a full 3D editor, payments, or complete reservation
    engine in the first sprint.
15. Do not add paid services or dependencies that require paid accounts
    for local development.
16. Avoid premature abstraction and unnecessary empty files.
17. Write small, reviewable changes and explain the purpose of each
    significant architectural choice.
18. Add tests for geometry, reducers, validation, and tenant-sensitive
    backend behaviour as those areas are implemented.
19. Keep a useful README with setup, environment variables, scripts, and
    local run instructions.
20. Never claim a feature is complete unless it has been implemented and
    tested.

## Initial execution sequence

When starting work:

1.  Inspect the repository and report the current state.
2.  Identify any existing code, dependencies, conventions, or conflicts
    with this brief.
3.  Propose the smallest safe implementation plan for the first sprint.
4.  Implement the project foundation and the first draggable table
    slice.
5.  Run the available type checks, linting, and tests.
6.  Report changed files, commands run, test results, known limitations,
    and the next recommended task.

Do not generate the entire platform in one response or one large code
dump. Build it in verified increments.

------------------------------------------------------------------------

# 19. Product Success Criteria for the POC

The POC is successful when it can demonstrate this end-to-end story:

1.  An owner creates a restaurant.
2.  The owner creates a floor.
3.  The owner opens the Visual Architect.
4.  The owner adds and positions tables, walls, doors, and windows.
5.  The owner configures Table 09 with four seats and a window-side
    attribute.
6.  The layout is saved and can be reloaded exactly.
7.  The owner publishes a layout version.
8.  A staff-facing view can render the same published floor plan.
9.  The architecture clearly supports attaching live table/order
    information to the same table entity.
10. A customer-facing read-only view can eventually consume the
    published layout without exposing private data.

The strongest demonstration is consistency: **the same Table 09 has one
business identity and appears consistently in the owner editor, staff
operations, and future customer booking experience.**

------------------------------------------------------------------------

# 20. Final Product Principle

The product should not make restaurant staff adapt their mental model to
a spreadsheet of tables.

It should represent the restaurant in a way that resembles the real
physical space and make operations understandable through that visual
representation.

**Design the restaurant. Operate the restaurant. Let customers
experience the restaurant before they arrive.**

That is the central idea this project must preserve.
