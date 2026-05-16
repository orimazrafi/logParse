import { pool } from '../db/pool.js'

export type CreateUploadInput = {
  id: string
  originalName: string
  storedName: string
  storagePath: string
  byteSize: number
}

export async function createUpload(input: CreateUploadInput): Promise<void> {
  await pool.query(
    `INSERT INTO uploads (id, original_name, stored_name, storage_path, byte_size, status)
     VALUES ($1, $2, $3, $4, $5, 'processing')`,
    [
      input.id,
      input.originalName,
      input.storedName,
      input.storagePath,
      input.byteSize,
    ],
  )
}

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
