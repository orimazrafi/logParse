# logParse

Upload `.log` / `.txt` files, parse structured log lines into Postgres, and browse them in the browser with search, infinite scroll, and a virtualized table.

Monorepo: **Express 5 + TypeScript** API, **React 19 + Vite** client, **PostgreSQL 16** (Docker).

## Quick start

**Prerequisites:** Node.js 20+, Docker (for Postgres).

```bash
# Install dependencies (root workspaces)
npm install

# Start Postgres on localhost:5433
npm run db:up

# Optional: backend env (defaults work for local dev)
cp backend/.env.example backend/.env

# Run API (3001) + client (Vite, proxies /api → 3001)
npm run dev
```

- **App:** http://localhost:5173 (Vite default)
- **API:** http://localhost:3001
- **Health:** http://localhost:3001/api/health

Production-style run:

```bash
npm run build
npm run start          # API only (serves from backend/dist)
# Serve client/dist with any static host, or use Vite preview:
npm run preview -w client
```

## Log line format

Each non-empty line must match:

```text
YYYY-MM-DD HH:mm:ss [LEVEL] message text
```

Example:

```text
2023-07-04 10:15:23 [INFO] User logged in
```

Malformed or blank lines are **skipped** during ingest (they do not fail the whole upload).

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | DB connectivity check |
| `POST` | `/api/uploads` | Multipart field `file` — hash, dedupe, ingest |
| `GET` | `/api/uploads/:uploadId/entries` | Paginated entries (`limit`, `offset`, optional `q`) |

**POST response:** `200` if same file bytes were uploaded before (reused), `201` if newly ingested.

**GET entries:** returns `entries`, `total`, `limit`, `offset`, and optional `search` echo.

## Environment variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | `postgresql://logparse:logparse@localhost:5433/logparse` | Postgres connection |
| `PORT` | `3001` | API port |
| `UPLOAD_DIR` | `backend/data/uploads` | Multer disk storage |
| `MAX_FILE_SIZE` | `500` (MB) | Upload size limit |
| `INGEST_BATCH_SIZE` | `1000` | Rows per `INSERT` batch during ingest |

Copy `backend/.env.example` to `backend/.env` to override.

## Architecture overview

```text
┌─────────────┐     proxy /api      ┌──────────────┐
│  React SPA  │ ──────────────────► │ Express API  │
│  (Vite)     │                     │              │
└─────────────┘                     └──────┬───────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    ▼                      ▼                      ▼
              disk (uploads/)        PostgreSQL            lib helpers
```

### Backend (`backend/src/`)

Layered by responsibility — routes stay thin; business logic lives in services.

| Layer | Role |
|-------|------|
| `routes/` | HTTP: parse request, call service, send JSON |
| `services/` | Use cases: **upload** (POST), **entries** (GET), **ingest** (stream file → DB) |
| `repositories/` | Parameterized SQL (`pg`) |
| `lib/` | Pure/small utilities: parse line, hash file, multer helpers, ensure upload dir |
| `middleware/` | Multer upload, global error handler |
| `db/` | Pool + apply `db/schema.sql` on startup |

**Upload flow (POST):**

1. Multer writes `{uuid}.ext` to `UPLOAD_DIR`.
2. SHA-256 hash of file bytes (`lib/fileHash.ts`).
3. If a **done** upload with the same hash exists → delete duplicate file on disk, return existing id (`200`).
4. Else → `createUpload` (`processing`) → `ingestLogFile` (transaction) → `completeUpload` (`done`) → `201`.
5. On error after row creation → `markUploadFailed` (status `failed`).

**Ingest (`services/ingest.ts`):**

- `BEGIN` → stream file line-by-line → `parseLogLine` → batch `INSERT` → `COMMIT`.
- On failure → `ROLLBACK` (no partial `log_entries` for that upload).

**Read flow (GET entries):**

- Load upload metadata → 404 if missing.
- Fetch one page of rows + `COUNT(*)` in parallel (for “load more” UI).

### Client (`client/src/`)

| Area | Role |
|------|------|
| `pages/` | Routes: `/` upload, `/uploads/:uploadId` viewer |
| `components/FileUpload/` | Upload UI (small subcomponents in one file) |
| `components/LogEntriesTable/` | Toolbar, feedback, virtualized body |
| `components/VirtualizedTable/` | Reusable virtual scroll + infinite load sentinel |
| `lib/query.ts` | React Query: upload mutation, infinite entries |
| `hooks/` | URL sync for `?q=` and `?fullscreen=1`, intersection observer |
| `api/` | `fetch` helpers and shared types |

Vite dev server proxies `/api` to `http://localhost:3001`.

## Project structure

```text
logParse/
├── client/                 # React SPA
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── lib/query.ts
│       └── hooks/
├── backend/
│   ├── src/
│   │   ├── routes/uploads.ts
│   │   ├── services/       # upload.ts, entries.ts, ingest.ts
│   │   ├── repositories/
│   │   └── lib/
│   ├── db/schema.sql
│   └── data/uploads/       # uploaded files (gitignored)
├── docker-compose.yml      # Postgres :5433
└── package.json            # npm workspaces
```

## Design tradeoffs

### Raw SQL (`pg`) instead of an ORM

**Chosen:** repositories with explicit SQL and `$1, $2` parameters.

| Pros | Cons |
|------|------|
| Full control over batch insert and indexes | More manual SQL as schema grows |
| Easy to read exact queries in code | No auto-migrations from models |
| Fine for two tables and a handful of queries | |

**Alternative:** Drizzle or Prisma — worthwhile if you add many entities and migrations; overkill for the current scope.

### Split services: `upload` / `entries` / `ingest`

**Chosen:** three service files by HTTP / pipeline concern.

| Pros | Cons |
|------|------|
| Clear entry points (“where is POST?”) | More files than one `services/index.ts` |
| Ingest isolated (stream + transaction) | |

Earlier versions had more files (`ingestPipeline` + `ingestLogFile`, `logEntriesPage`); these were merged to reduce navigation cost without changing behavior.

### Content-hash deduplication

**Chosen:** SHA-256 before ingest; reuse existing **done** upload.

| Pros | Cons |
|------|------|
| Same file uploaded twice → one copy in DB | Extra disk read on every upload |
| Duplicate multer file deleted from disk | Hash stored per upload row |

### Transaction per ingest

**Chosen:** one connection, `BEGIN` … `COMMIT` for all batches.

| Pros | Cons |
|------|------|
| All-or-nothing `log_entries` for a file | Holds one pool connection for whole ingest |
| `ROLLBACK` on parse/insert error | Long files = longer transaction |

The **`uploads` row** is created *before* the transaction; on ingest failure it may stay `processing` or move to `failed` via `markUploadFailed` — not rolled back with `log_entries`.

### GET entries: page + total count

**Chosen:** each request returns `entries` and `total` (`COUNT(*)` with same filters).

| Pros | Cons |
|------|------|
| Client knows when infinite scroll ends | Re-runs count on every page fetch |
| Simple mental model | Could use `hasMore` only to skip count |

### Client: virtualized table + React Query

**Chosen:** `@tanstack/react-virtual` + `useInfiniteQuery`.

| Pros | Cons |
|------|------|
| Handles large logs in the DOM | `VirtualizedTable/` is extra abstraction |
| Prefetch via intersection observer | More moving parts than a plain `<table>` |

Toolbar and upload UI use **small components in the same file** to avoid huge JSX without multiplying folders.

### What we intentionally did not add

- Auth / multi-tenant uploads
- Background job queue for ingest (POST is synchronous)
- ORM migrations (schema applied via `schema.sql` on startup)
- Re-parse from disk if DB is empty

## Scripts (root)

| Script | Description |
|--------|-------------|
| `npm run dev` | Client + API concurrently |
| `npm run dev:client` | Vite only |
| `npm run dev:backend` | API with `tsx watch` |
| `npm run build` | Build backend + client |
| `npm run start` | Run compiled API |
| `npm run db:up` / `db:down` | Docker Postgres |
| `npm run lint` | ESLint (client) |

## Debugging tips

- **Breakpoints in services:** run `npm run dev:backend` and attach a Node debugger to the `tsx` process (not the Vite process).
- **Upload fails:** check API logs, `uploads.status` / `error_message`, and that Postgres is up on port **5433**.
- **Empty viewer:** confirm lines match the log format above; only matching lines are stored.
