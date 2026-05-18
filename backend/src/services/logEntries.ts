/**
 * Business logic for log entry retrieval — pagination, search, response assembly.
 */
import { isValidUploadId } from '../lib/uploadId.js'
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

export type ApiErrorBody = {
  status: 400 | 404 | 409 | 422
  error: string
}

export type LogEntriesServiceDeps = {
  uploads: UploadsRepository
  logEntries: LogEntriesRepository
}

export class LogEntriesService {
  constructor(private readonly deps: LogEntriesServiceDeps) {}

  // Parses the query parameters and returns a LogEntriesQuery object.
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

  // Returns a 400 error if the upload ID is invalid.
  invalidUploadIdResponse(uploadId: string): ApiErrorBody | null {
    if (isValidUploadId(uploadId)) return null
    return { status: 400, error: 'Invalid upload id' }
  }

  uploadReadinessResponse(
    upload: UploadRecord | null,
  ): ApiErrorBody | null {
    if (!upload) {
      return { status: 404, error: 'Upload not found' }
    }

    if (upload.status === 'processing') {
      return {
        status: 409,
        error: 'Log file is still being processed. Try again shortly.',
      }
    }

    if (upload.status === 'failed') {
      return {
        status: 422,
        error: upload.errorMessage ?? 'Log file processing failed',
      }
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
