import type { PoolClient } from 'pg'
import type { ParsedLogLine } from '../services/parseLogLine.js'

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
