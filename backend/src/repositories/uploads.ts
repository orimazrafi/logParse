/** SQL access for uploads metadata and lifecycle (processing → done | failed). */
import type { Pool } from 'pg'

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

function mapUploadRecord(row: UploadRow): UploadRecord {
  return {
    id: row.id,
    originalName: row.original_name,
    status: row.status,
    lineCount: row.line_count,
  }
}

export class UploadsRepository {
  constructor(private readonly pool: Pool) {}

  async create(input: CreateUploadInput): Promise<void> {
    await this.pool.query(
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

  async complete(uploadId: string, lineCount: number): Promise<void> {
    await this.pool.query(
      `UPDATE uploads
       SET status = 'done', line_count = $2, completed_at = now()
       WHERE id = $1`,
      [uploadId, lineCount],
    )
  }

  async findById(uploadId: string): Promise<UploadRecord | null> {
    const result = await this.pool.query<UploadRow>(
      `SELECT id, original_name, stored_name, byte_size, status, line_count
       FROM uploads WHERE id = $1`,
      [uploadId],
    )

    const row = result.rows[0]
    if (!row) return null

    return mapUploadRecord(row)
  }

  async findDoneByContentHash(
    contentHash: string,
  ): Promise<DoneUploadByHash | null> {
    const result = await this.pool.query<UploadRow>(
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

  async fail(uploadId: string, errorMessage: string): Promise<void> {
    await this.pool.query(
      `UPDATE uploads
       SET status = 'failed', error_message = $2, completed_at = now()
       WHERE id = $1`,
      [uploadId, errorMessage],
    )
  }
}
