/** SQL access for uploads metadata and lifecycle (processing → done | failed). */
import { pool } from '../db/pool.js'

export type CreateUploadInput = {
  id: string
  originalName: string
  storedName: string
  storagePath: string
  byteSize: number
  contentHash: string
}

export type UploadRecord = {
  id: string
  originalName: string
  status: string
  lineCount: number | null
}

export type DoneUploadByHash = {
  id: string
  originalName: string
  storedName: string
  byteSize: number
  lineCount: number
}

type UploadRow = {
  id: string
  original_name: string
  stored_name: string
  byte_size: string
  status: string
  line_count: number | null
}

/** Maps a snake_case DB row to the API-facing UploadRecord shape. */
function mapUploadRecord(row: UploadRow): UploadRecord {
  return {
    id: row.id,
    originalName: row.original_name,
    status: row.status,
    lineCount: row.line_count,
  }
}

/** Inserts a new upload with status `processing`. */
export async function createUpload(input: CreateUploadInput): Promise<void> {
  await pool.query(
    `INSERT INTO uploads (
       id, original_name, stored_name, storage_path, byte_size, content_hash, status
     ) VALUES ($1, $2, $3, $4, $5, $6, 'processing')`,
    [
      input.id,
      input.originalName,
      input.storedName,
      input.storagePath,
      input.byteSize,
      input.contentHash,
    ],
  )
}

/** Marks upload `done`, sets line count and completed_at. */
export async function completeUpload(
  uploadId: string,
  lineCount: number,
): Promise<void> {
  await pool.query(
    `UPDATE uploads
     SET status = 'done', line_count = $2, completed_at = now()
     WHERE id = $1`,
    [uploadId, lineCount],
  )
}

/** Fetches upload metadata by primary key; null if not found. */
export async function getUploadById(
  uploadId: string,
): Promise<UploadRecord | null> {
  const result = await pool.query<UploadRow>(
    `SELECT id, original_name, stored_name, byte_size, status, line_count
     FROM uploads WHERE id = $1`,
    [uploadId],
  )

  const row = result.rows[0]
  if (!row) return null

  return mapUploadRecord(row)
}

/**
 * Finds the most recent done upload with the given SHA-256 hash.
 * Used to skip re-ingest when the same file bytes were uploaded before.
 */
export async function findDoneUploadByContentHash(
  contentHash: string,
): Promise<DoneUploadByHash | null> {
  const result = await pool.query<UploadRow>(
    `SELECT id, original_name, stored_name, byte_size, status, line_count
     FROM uploads
     WHERE content_hash = $1 AND status = 'done'
     ORDER BY completed_at DESC
     LIMIT 1`,
    [contentHash],
  )

  const row = result.rows[0]
  if (!row || row.line_count === null) return null

  return {
    id: row.id,
    originalName: row.original_name,
    storedName: row.stored_name,
    byteSize: Number(row.byte_size),
    lineCount: row.line_count,
  }
}

/** Marks upload `failed` and stores the error message. */
export async function failUpload(
  uploadId: string,
  errorMessage: string,
): Promise<void> {
  await pool.query(
    `UPDATE uploads
     SET status = 'failed', error_message = $2, completed_at = now()
     WHERE id = $1`,
    [uploadId, errorMessage],
  )
}
