/** SQL access for log_entries: batch insert, paginated fetch, message search. */
import type { Pool, PoolClient, QueryResultRow } from 'pg'
import { escapeIlikePattern, normalizeSearch } from '../lib/search.js'
import type { ParsedLogLine } from '../types/parsedLogLine.js'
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

function appendInsertRow(
  uploadId: string,
  row: ParsedLogLine,
  rowPlaceholders: string[],
  params: unknown[],
): void {
  // Append the row to the placeholders and parameters.
  const start = params.length + 1
  // Append the row to the placeholders and parameters.
  rowPlaceholders.push(
    `($${start}, $${start + 1}, $${start + 2}, $${start + 3})`,
  )
  params.push(uploadId, row.time, row.level, row.message)
}

function messageFilterClause(
  search: string | undefined,
  params: unknown[],
): string {
  const term = normalizeSearch(search)
  if (!term) return ''
  params.push(`%${escapeIlikePattern(term)}%`)
  return ` AND message ILIKE $${params.length} ESCAPE '\\'`
}

type EntriesSqlQuery = {
  sql: string
  params: unknown[]
}

function buildEntriesCountQuery(
  uploadId: string,
  search?: string,
): EntriesSqlQuery {
  const params: unknown[] = [uploadId]
  const messageSearchSql = messageFilterClause(search, params)

  const sql = `SELECT COUNT(*)::text AS count FROM log_entries WHERE upload_id = $1${messageSearchSql}`

  return { sql, params }
}

function buildPaginatedEntriesQuery(
  uploadId: string,
  limit: number,
  offset: number,
  search?: string,
): EntriesSqlQuery {
  // Build the query.
  const params: unknown[] = [uploadId]
  const messageSearchSql = messageFilterClause(search, params)
  // Add the limit and offset placeholders.
  const limitPlaceholder = params.length + 1
  // Add the offset placeholder.
  const offsetPlaceholder = params.length + 2
  params.push(limit, offset)

  // Build the query.
  const sql = `SELECT id, time, level, message
     FROM log_entries
     WHERE upload_id = $1${messageSearchSql}
     ORDER BY time ASC, id ASC
     LIMIT $${limitPlaceholder} OFFSET $${offsetPlaceholder}`

  return { sql, params }
}

export class LogEntriesRepository {
  constructor(private readonly pool: Pool) {}

  async insertBatch(
    client: PoolClient,
    uploadId: string,
    batch: ParsedLogLine[],
  ): Promise<void> {
    if (batch.length === 0) return

    const rowPlaceholders: string[] = []
    const params: unknown[] = []

    // Append the rows to the placeholders and parameters.
    for (const row of batch) {
      appendInsertRow(uploadId, row, rowPlaceholders, params)
    }

    // Insert the batch into the database.
    await client.query(
      `INSERT INTO log_entries (upload_id, time, level, message) VALUES ${rowPlaceholders.join(', ')}`,
      params,
    )
  }

  async countByUploadId(uploadId: string, search?: string): Promise<number> {
    const query = buildEntriesCountQuery(uploadId, search)
    const result = await this.pool.query<{ count: string }>(
      query.sql,
      query.params,
    )
    return Number(result.rows[0]?.count ?? 0)
  }

  async findByUploadId(
    uploadId: string,
    limit: number,
    offset: number,
    search?: string,
  ): Promise<LogEntryDto[]> {
    const query = buildPaginatedEntriesQuery(uploadId, limit, offset, search)
    const result = await this.pool.query<LogEntryRow>(query.sql, query.params)
    return result.rows.map(mapRow)
  }
}
