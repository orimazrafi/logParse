import type { PoolClient, QueryResultRow } from 'pg'
import { pool } from '../db/pool.js'
import type { ParsedLogLine } from '../services/parseLogLine.js'
import type { LogEntryDto } from '../types/logEntry.js'

type LogEntryRow = QueryResultRow & {
  id: number
  time: Date
  level: string
  message: string
}

function mapRow(row: LogEntryRow): LogEntryDto {
  return {
    id: row.id,
    time: row.time.toISOString(),
    level: row.level,
    message: row.message,
  }
}

export async function insertLogBatch(
  client: PoolClient,
  uploadId: string,
  batch: ParsedLogLine[],
): Promise<void> {
  if (batch.length === 0) return

  const values: string[] = []
  const params: unknown[] = []

  for (let i = 0; i < batch.length; i++) {
    const row = batch[i]
    const base = i * 4 + 1
    values.push(`($${base}, $${base + 1}, $${base + 2}, $${base + 3})`)
    params.push(uploadId, row.time, row.level, row.message)
  }

  await client.query(
    `INSERT INTO log_entries (upload_id, time, level, message) VALUES ${values.join(', ')}`,
    params,
  )
}

export async function countByUploadId(uploadId: string): Promise<number> {
  const result = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM log_entries WHERE upload_id = $1`,
    [uploadId],
  )

  return Number(result.rows[0]?.count ?? 0)
}

export async function findByUploadId(
  uploadId: string,
  limit: number,
  offset: number,
): Promise<LogEntryDto[]> {
  const result = await pool.query<LogEntryRow>(
    `SELECT id, time, level, message
     FROM log_entries
     WHERE upload_id = $1
     ORDER BY time ASC, id ASC
     LIMIT $2 OFFSET $3`,
    [uploadId, limit, offset],
  )

  return result.rows.map(mapRow)
}
