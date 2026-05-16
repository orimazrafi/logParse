/**
 * GET /api/uploads/:id/entries — query parsing, access checks, response assembly.
 */
import {
  countByUploadId,
  findByUploadId,
} from '../repositories/logEntries.js'
import type { UploadRecord } from '../repositories/uploads.js'
import type { LogEntriesResponse } from '../types/logEntry.js'

const DEFAULT_LIMIT = 100
const MAX_LIMIT = 500

export type EntriesQuery = {
  limit: number
  offset: number
  search?: string
}

export type UploadAccessError = {
  status: number
  error: string
}

/** Normalizes `limit`, `offset`, and optional `q` from Express query into EntriesQuery. */
export function parseEntriesQuery(
  query: Record<string, unknown>,
): EntriesQuery {
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, Number(query.limit) || DEFAULT_LIMIT),
  )
  const offset = Math.max(0, Number(query.offset) || 0)
  const search =
    typeof query.q === 'string' ? query.q.trim() : undefined

  return search ? { limit, offset, search } : { limit, offset }
}

/**
 * Checks whether the client may read entries for this upload.
 * Returns null if allowed; otherwise HTTP status + error message (404 or 409).
 */
export function uploadAccessError(
  upload: UploadRecord | null,
): UploadAccessError | null {
  if (!upload) {
    return { status: 404, error: 'Upload not found' }
  }

  if (upload.status !== 'done') {
    return {
      status: 409,
      error: `Upload is not ready (status: ${upload.status})`,
    }
  }

  return null
}

/** Loads a page of log entries + total count and shapes the GET JSON response. */
export async function buildLogEntriesPage(
  uploadId: string,
  upload: UploadRecord,
  query: EntriesQuery,
): Promise<LogEntriesResponse> {
  const [entries, total] = await Promise.all([
    findByUploadId(uploadId, query.limit, query.offset, query.search),
    countByUploadId(uploadId, query.search),
  ])

  return {
    uploadId,
    originalName: upload.originalName,
    total,
    limit: query.limit,
    offset: query.offset,
    ...(query.search ? { search: query.search } : {}),
    entries,
  }
}
