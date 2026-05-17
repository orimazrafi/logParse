/**
 * Business logic for log entry retrieval — pagination, search, response assembly.
 */
import type { LogEntriesRepository } from '../repositories/logEntries.js'
import type {
  UploadRecord,
  UploadsRepository,
} from '../repositories/uploads.js'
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

export type LogEntriesServiceDeps = {
  uploads: UploadsRepository
  logEntries: LogEntriesRepository
}

export class LogEntriesService {
  constructor(private readonly deps: LogEntriesServiceDeps) {}

  parseQuery(query: Record<string, unknown>): LogEntriesQuery {
    const limit = Math.min(
      MAX_LIMIT,
      Math.max(1, Number(query.limit) || DEFAULT_LIMIT),
    )
    const offset = Math.max(0, Number(query.offset) || 0)
    const search =
      typeof query.q === 'string' ? query.q.trim() : undefined

    return search ? { limit, offset, search } : { limit, offset }
  }

  uploadNotFoundResponse(
    upload: UploadRecord | null,
  ): UploadNotFoundResponse | null {
    if (!upload) {
      return { status: 404, error: 'Upload not found' }
    }

    return null
  }

  async getUpload(uploadId: string): Promise<UploadRecord | null> {
    return this.deps.uploads.findById(uploadId)
  }

  async buildPage(
    uploadId: string,
    upload: UploadRecord,
    query: LogEntriesQuery,
  ): Promise<LogEntriesResponse> {
    const [entries, total] = await Promise.all([
      this.deps.logEntries.findByUploadId(
        uploadId,
        query.limit,
        query.offset,
        query.search,
      ),
      this.deps.logEntries.countByUploadId(uploadId, query.search),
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
}
