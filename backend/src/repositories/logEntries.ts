/** SQL access for log_entries: batch insert, paginated fetch, message search. */
import type { PoolClient, QueryResultRow } from 'pg'
import { pool } from '../db/pool.js'
import type { ParsedLogLine } from '../types/parsedLogLine.js'
import type { LogEntryDto } from '../types/logEntry.js'

type LogEntryRow = QueryResultRow & {
  id: number
  time: Date
  level: string
  message: string
}

/** Maps a DB row to the JSON DTO (ISO time string). */
function mapRow(row: LogEntryRow): LogEntryDto {
  return {
    id: row.id,
    time: row.time.toISOString(),
    level: row.level,
    message: row.message,
  }
}

/**
 * Appends one row to a multi-value INSERT: ($n, $n+1, $n+2, $n+3) placeholders + bound values.
 * Placeholder indices follow whatever is already in params (1-based for Postgres).
 */
function appendInsertRow(
  uploadId: string,
  row: ParsedLogLine,
  rowPlaceholders: string[],
  params: unknown[],
): void {
  const start = params.length + 1
  rowPlaceholders.push(
    `($${start}, $${start + 1}, $${start + 2}, $${start + 3})`,
  )
  params.push(uploadId, row.time, row.level, row.message)
}

/** One multi-row INSERT per ingest batch (uses transaction client). */
export async function insertLogBatch(
  client: PoolClient,
  uploadId: string,
  batch: ParsedLogLine[],
): Promise<void> {
  if (batch.length === 0) return

  const rowPlaceholders: string[] = []
  const params: unknown[] = []

  for (const row of batch) {
    appendInsertRow(uploadId, row, rowPlaceholders, params)
  }

  await client.query(
    `INSERT INTO log_entries (upload_id, time, level, message) VALUES ${rowPlaceholders.join(', ')}`,
    params,
  )
}

const MAX_SEARCH_LENGTH = 200

/** Trims and caps search length; returns undefined when empty. */
function normalizeSearch(search: string | undefined): string | undefined {
  const trimmed = search?.trim()
  if (!trimmed) return undefined
  return trimmed.slice(0, MAX_SEARCH_LENGTH)
}

/**
 * Appends `AND message ILIKE $n` when ?q= is present.
 * Mutates params with the ILIKE pattern; returns SQL fragment or empty string.
 */
function messageFilterClause(
  search: string | undefined,
  params: unknown[],
): string {
  const term = normalizeSearch(search)
  if (!term) return ''
  params.push(`%${term}%`)
  return ` AND message ILIKE $${params.length}`
}

type EntriesSqlQuery = {
  sql: string
  params: unknown[]
}

/** Builds COUNT(*) for an upload, with optional message search. */
function buildEntriesCountQuery(
  uploadId: string,
  search?: string,
): EntriesSqlQuery {
  const params: unknown[] = [uploadId]
  const messageSearchSql = messageFilterClause(search, params)

  const sql = `SELECT COUNT(*)::text AS count FROM log_entries WHERE upload_id = $1${messageSearchSql}`

  return { sql, params }
}

/** Runs the COUNT query and returns the total as a number. */
async function fetchEntriesCount(query: EntriesSqlQuery): Promise<number> {
  const result = await pool.query<{ count: string }>(query.sql, query.params)
  return Number(result.rows[0]?.count ?? 0)
}

/** Total log lines for an upload, optionally filtered by message substring. */
export async function countByUploadId(
  uploadId: string,
  search?: string,
): Promise<number> {
  const query = buildEntriesCountQuery(uploadId, search)
  return fetchEntriesCount(query)
}

/** Builds SELECT + LIMIT/OFFSET for one page of log_entries. */
function buildPaginatedEntriesQuery(
  uploadId: string,
  limit: number,
  offset: number,
  search?: string,
): EntriesSqlQuery {
  const params: unknown[] = [uploadId]
  const messageSearchSql = messageFilterClause(search, params)
  const limitPlaceholder = params.length + 1
  const offsetPlaceholder = params.length + 2
  params.push(limit, offset)

  const sql = `SELECT id, time, level, message
     FROM log_entries
     WHERE upload_id = $1${messageSearchSql}
     ORDER BY time ASC, id ASC
     LIMIT $${limitPlaceholder} OFFSET $${offsetPlaceholder}`

  return { sql, params }
}

/** Runs the paginated SELECT and returns raw DB rows. */
async function fetchLogEntryRows(
  query: EntriesSqlQuery,
): Promise<LogEntryRow[]> {
  const result = await pool.query<LogEntryRow>(query.sql, query.params)
  return result.rows
}

/** Paginated log lines for an upload, ordered by time then id. */
export async function findByUploadId(
  uploadId: string,
  limit: number,
  offset: number,
  search?: string,
): Promise<LogEntryDto[]> {
  const query = buildPaginatedEntriesQuery(uploadId, limit, offset, search)
  const rows = await fetchLogEntryRows(query)
  return rows.map(mapRow)
}
