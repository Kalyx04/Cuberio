# Cuberio

A visual first restaurant management POC. The current slice is the Cuberio floor plan editor.

## Local setup

1. Install Node.js 20 or newer and MongoDB Community Server.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` if needed.
3. Install workspace dependencies with `npm install`.
4. Start the API and client with `npm run dev`.
5. Open `http://localhost:5173`. The API listens on `http://localhost:4000`.

If MongoDB is unavailable, the editor still opens and saves a local draft in browser storage. The local draft is not synced to MongoDB.

## Scripts

- `npm run dev` — client and API
- `npm run build` — production builds
- `npm run typecheck` — TypeScript checks
- `npm run format` — format source and project docs with Prettier
- `npm run format:check` — check formatting without changing files

The API uses Nodemon to restart when server source, shared schemas, `.env`, or server TypeScript configuration changes.

## Current API

- `GET /api/health`
- `GET /api/layouts`
- `GET /api/layouts/:id`
- `POST /api/layouts`
- `PUT /api/layouts/:id`

The editor now lists layouts returned by `GET /api/layouts` and loads them
through `GET /api/layouts/:id`. Updates send the revision they loaded; the API
returns `409` when another save has changed that layout. Edited layouts
autosave after about 1.5 seconds. When the API is offline, autosave writes the
current draft to browser storage.

The POC does not yet have authentication, restaurant membership checks, or tenant isolation. Do not deploy it with real restaurant data until those controls are implemented.
