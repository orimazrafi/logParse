import type { LogEntriesPage, UploadResult } from './types.ts'
import { ensureOk, parseJson } from './http.ts'

export const LOG_ENTRIES_PAGE_SIZE = 100

/** POST multipart file to /api/uploads; throws ApiError on failure. */
export async function uploadLogFile(
  file: File,
  signal?: AbortSignal,
): Promise<UploadResult> {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch('/api/uploads', {
    method: 'POST',
    body: formData,
    signal,
  })

  const data = await parseJson<UploadResult & { error?: string }>(res)
  return ensureOk(res, data)
}

/** GET one page of log entries (limit/offset/q). */
export async function fetchLogEntriesPage(
  uploadId: string,
  offset: number,
  search?: string,
  signal?: AbortSignal,
): Promise<LogEntriesPage> {
  const params = new URLSearchParams({
    limit: String(LOG_ENTRIES_PAGE_SIZE),
    offset: String(offset),
  })
  const trimmed = search?.trim()
  if (trimmed) params.set('q', trimmed)

  const res = await fetch(
    `/api/uploads/${uploadId}/entries?${params.toString()}`,
    { signal },
  )

  const data = await parseJson<LogEntriesPage & { error?: string }>(res)
  return ensureOk(res, data)
}
