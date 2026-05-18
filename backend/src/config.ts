/** Central env-backed settings for uploads, Postgres, and ingest batching. */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Default upload directory is ../data/uploads.
export const UPLOAD_DIR =
  process.env.UPLOAD_DIR ?? path.resolve(__dirname, '../data/uploads')

// Default max file size is 500MB.
export const MAX_FILE_SIZE = Number(
  process.env.MAX_FILE_SIZE ?? 500 * 1024 * 1024,
)
// Only allow .log and .txt files.
export const ALLOWED_EXTENSIONS = new Set(['.log', '.txt'])

export const DATABASE_URL =
  process.env.DATABASE_URL ??
  'postgresql://logparse:logparse@localhost:5433/logparse'

// Default ingest batch size is 1000.
export const INGEST_BATCH_SIZE = Number(process.env.INGEST_BATCH_SIZE ?? 1000)
