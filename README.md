# logParse

Upload `.log` / `.txt` files, parse structured log lines into Postgres, and browse them in the browser with search, infinite scroll, and a virtualized table.

Monorepo: **Express 5 + TypeScript** API, **React 19 + Vite** client, **PostgreSQL 16** (Docker).

## Quick start

**Prerequisites:** Docker Desktop (and Node.js 20+ for local dev without Docker).

### One command (Docker)

Starts Postgres, API, and Vite dev server in containers (first run installs deps via `npm ci` and may take a minute):

```bash
npm run dev:docker
# equivalent: docker compose --profile dev up
```

| URL | Service |
|-----|---------|
| http://localhost:5173 | React app (Vite) |
| http://localhost:3001 | API |
| http://localhost:3001/api/health | Health + DB check |

Stop with `Ctrl+C`, then `npm run db:down` to remove containers.

### Local dev (Node on host)

```bash
npm install
npm run db:up
cp backend/.env.example backend/.env   # optional; defaults work locally
npm run dev
```

Same URLs as above.

Production-style run:

```bash
npm run build
npm run start              # API from backend/dist
npm run preview -w client  # static client preview
```

## Tests

```bash
npm run test               # backend + client (local Node)
npm run test -w backend    # Node test runner (parser, search, services)
npm run test -w client     # Vitest (API helpers, hooks, ViewPage)
```

In Docker (starts Postgres, waits until healthy, then runs the full suite):

```bash
npm run test:docker
# equivalent: docker compose --profile test run --rm test
```

## Log line format

Each non-empty line must match:

```text
YYYY-MM-DD HH:mm:ss [LEVEL] message text
```

Example: `2023-07-04 10:15:23 [INFO] User logged in`

Malformed or blank lines are **skipped** during ingest (they do not fail the whole upload).

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | DB connectivity check |
| `POST` | `/api/uploads` | Multipart field `file` — hash, dedupe, ingest |
| `GET` | `/api/uploads/:uploadId/entries` | Paginated entries (`limit`, `offset`, optional `q`) |

### POST `/api/uploads`

- **`201`** — new file ingested  
- **`200`** — same file bytes as an existing **done** upload (reused id, duplicate file removed from disk)  
- **`409`** — same content hash is already **processing** (concurrent duplicate upload)  
- **`400` / `413`** — validation / size (Multer)

### GET `/api/uploads/:uploadId/entries`

- **`200`** — `{ entries, total, limit, offset, originalName, … }`  
- **`400`** — `uploadId` is not a valid UUID  
- **`404`** — upload not found  
- **`409`** — upload still **processing** (client retries automatically)  
- **`422`** — upload **failed** (`error` includes server message)

Search (`q`) uses case-insensitive `ILIKE`; `%`, `_`, and `\` in the query are matched literally (escaped server-side).

## Environment variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | `postgresql://logparse:logparse@localhost:5433/logparse` | Postgres |
| `PORT` | `3001` | API port |
| `UPLOAD_DIR` | `backend/data/uploads` | Multer disk storage |
| `MAX_FILE_SIZE` | `500` (MB) | Upload size limit |
| `INGEST_BATCH_SIZE` | `1000` | Rows per `INSERT` batch during ingest |

Copy `backend/.env.example` → `backend/.env` to override.

## Architecture overview

```text
┌─────────────┐     proxy /api      ┌──────────────┐
│  React SPA  │ ──────────────────► │ Express API  │
│  (Vite)     │                     │              │
└─────────────┘                     └──────┬───────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    ▼                      ▼                      ▼
              disk (uploads/)        PostgreSQL            lib / features
```

### Backend (`backend/src/`)

| Layer | Role |
|-------|------|
| `routes/` | HTTP adapters (thin) |
| `services/` | Use cases: upload, ingest, log entries |
| `repositories/` | Parameterized SQL (`pg`) |
| `api/uploads.ts` | HTTP calls to `/api/uploads` (no Express) |
| `lib/` | UUID check, ILIKE escape, pg error helpers |
| `errors/httpError.ts` | Typed HTTP errors for routes |
| `middleware/` | Multer, global error handler |
| `db/` | Pool + apply `db/schema.sql` on startup |
| `container.ts` | Composition root (wires dependencies) |
| `app/queryClient.ts` | — (client only) |

**Upload flow (POST):**

1. Multer writes `{uuid}.ext` to `UPLOAD_DIR` (DB id = UUID stem).  
2. SHA-256 hash (`lib/crypto.ts`).  
3. If a **done** upload with the same hash exists → delete duplicate file, return existing id (`200`).  
4. Else insert `uploads` row (`processing`) → stream ingest (transaction) → `done` (`201`).  
5. Unique index on `content_hash` for active uploads prevents duplicate concurrent ingests of the same bytes.  
6. On failure → `markUploadFailed`; `log_entries` for that attempt are rolled back (ingest transaction).

**Ingest (`services/ingest.ts`):** `BEGIN` → readline stream → `LogParser` → batch `INSERT` → `COMMIT`.

**Read flow (GET entries):** validate UUID → check upload status → page of rows + `COUNT(*)` in parallel.

### Client (`client/src/`)

| Area | Role |
|------|------|
| `pages/` | `/` upload, `/uploads/:uploadId` viewer |
| `components/FileUpload/` | Upload form |
| `components/LogEntriesTable/` | `index` shell, `LogEntriesToolbar`, `LogEntriesBody` |
| `components/ui/VirtualizedTable/` | Reusable virtual scroll + infinite load |
| `features/upload/` | `queries.ts`, `keys.ts`, `errors.ts` |
| `api/` | `http.ts`, `uploads.ts`, shared types |
| `app/queryClient.ts` | React Query client (bootstrap) |
| `hooks/` | URL params (`useUploadId`, search, fullscreen), view hooks |
| `lib/enrichLogEntries.ts` | Format row times for the table |

**Search performance:** toolbar uses debounced input (`useDebouncedSearchParam`); table reads committed `?q=` only (`useSearchQueryParam`) so typing does not re-render virtualized rows.

**Data hooks:** `useLogEntriesMeta` (toolbar counts) and `useLogEntriesEntries` (table rows) share one React Query cache; only the table enriches dates.

Vite proxies `/api` → `http://localhost:3001`.

## Project structure

```text
logParse/
├── client/
│   └── src/
│       ├── app/queryClient.ts
│       ├── api/                    # fetch + types
│       ├── features/upload/        # React Query
│       ├── hooks/
│       ├── components/
│       │   ├── FileUpload/
│       │   ├── LogEntriesTable/    # index, Toolbar, Body
│       │   └── ui/VirtualizedTable/
│       └── pages/
├── backend/
│   ├── src/
│   │   ├── app.ts, container.ts, index.ts
│   │   ├── routes/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── api/uploads.ts
│   │   ├── lib/
│   │   └── errors/
│   └── db/schema.sql
├── docker-compose.yml
└── package.json                    # npm workspaces
```

## Design tradeoffs

### Raw SQL (`pg`) instead of an ORM

Explicit repositories with `$1, $2` parameters. Simple for two tables; more manual work if the schema grows.

### Split services: `upload` / `logEntries` / `ingest`

Clear entry points per use case. Ingest stays isolated (stream + transaction).

### Content-hash deduplication

SHA-256 before ingest; reuse **done** uploads. Partial unique index on `content_hash` for `processing` + `done` rows reduces duplicate concurrent ingests.

### Transaction per ingest

All `log_entries` for a file are committed or rolled back together. The `uploads` metadata row lives outside that transaction (status `processing` → `done` / `failed`).

### GET entries: page + total + status gates

Client uses `total` for infinite scroll end detection. API returns `409` while processing so the UI can poll (React Query retries on 409).

### Client: virtualized table + React Query

`@tanstack/react-virtual` + `useInfiniteQuery`. Toolbar/body split avoids re-rendering rows on every keystroke.

### What we intentionally did not add

- Auth / multi-tenant uploads  
- Background job queue for ingest (POST is synchronous)  
- Migration tool beyond idempotent `schema.sql` on startup  
- ORM  

## Scripts (root)

| Script | Description |
|--------|-------------|
| `npm run dev` | Client + API (concurrently) |
| `npm run dev:docker` | Full stack in Docker (`postgres` + `dev` profile) |
| `npm run dev:client` / `dev:backend` | One workspace only |
| `npm run build` | Build backend + client |
| `npm run start` | Compiled API |
| `npm run test` | Backend + client tests |
| `npm run test:docker` | Tests in Node container (+ Postgres healthcheck) |
| `npm run test -w backend` / `client` | One workspace only |
| `npm run db:up` / `db:down` | Docker Postgres |
| `npm run lint` | ESLint (client) |

## Debugging tips

- **API:** `npm run dev:backend` — attach debugger to `tsx`, not Vite.  
- **Upload fails:** check `uploads.status`, `error_message`, Postgres on port **5433**.  
- **Empty viewer:** lines must match the log format; only matching lines are stored.  
- **“Still processing”:** large files ingest synchronously on POST; GET returns `409` until `done`.
