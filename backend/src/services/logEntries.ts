/**
 * Business logic for log entry retrieval — pagination, search, response assembly.
 */
import {
  countByUploadId,
  findByUploadId,
} from '../repositories/logEntries.js'
import type { UploadRecord } from '../repositories/uploads.js'
import type { LogEntriesResponse } from '../types/logEntry.js'

const DEFAULT_LIMIT = 100
const MAX_LIMIT = 500

export type LogEntriesQuery = {
  limit: number
  offset: number
  search?: string
}

export type UploadNotFoundResponse = {
  status: 404
  error: string
}

export function parseLogEntriesQuery(
  query: Record<string, unknown>,
): LogEntriesQuery {
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, Number(query.limit) || DEFAULT_LIMIT),
  )
  const offset = Math.max(0, Number(query.offset) || 0)
  const search =
    typeof query.q === 'string' ? query.q.trim() : undefined

  return search ? { limit, offset, search } : { limit, offset }
}

export function uploadNotFoundResponse(
  upload: UploadRecord | null,
): UploadNotFoundResponse | null {
  if (!upload) {
    return { status: 404, error: 'Upload not found' }
  }

  return null
}

export async function buildLogEntriesPage(
  uploadId: string,
  upload: UploadRecord,
  query: LogEntriesQuery,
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
