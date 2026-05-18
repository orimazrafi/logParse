/**
 * React Query setup, API fetchers, and hooks for uploads + infinite log entries.
 */
import {
  QueryClient,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import type { LogEntriesPage, UploadResult } from '../api/types.ts'
import { ApiError, ensureOk, parseJson } from '../api/http.ts'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

/** Cache keys: separate entry lists per upload and search string (?q=). */
export const uploadKeys = {
  all: ['uploads'] as const,
  entries: (uploadId: string, search = '') =>
    [...uploadKeys.all, uploadId, 'entries', search] as const,
}

export const LOG_ENTRIES_PAGE_SIZE = 100

/** POST multipart file to /api/uploads; throws ApiError on failure. */
export async function uploadLogFile(file: File): Promise<UploadResult> {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch('/api/uploads', {
    method: 'POST',
    body: formData,
  })

  const data = await parseJson<UploadResult & { error?: string }>(res)
  return ensureOk(res, data)
}

/** GET one page of log entries (limit/offset/q). */
export async function fetchLogEntriesPage(
  uploadId: string,
  offset: number,
  search?: string,
): Promise<LogEntriesPage> {
  const params = new URLSearchParams({
    limit: String(LOG_ENTRIES_PAGE_SIZE),
    offset: String(offset),
  })
  const trimmed = search?.trim()
  if (trimmed) params.set('q', trimmed)

  const res = await fetch(
    `/api/uploads/${uploadId}/entries?${params.toString()}`,
  )

  const data = await parseJson<LogEntriesPage & { error?: string }>(res)
  return ensureOk(res, data)
}

function invalidateUploadEntries(
  client: QueryClient,
  uploadId: string,
): void {
  void client.invalidateQueries({
    queryKey: [...uploadKeys.all, uploadId],
  })
}

/** React Query mutation for file upload; invalidates cache on success. */
export function useUploadMutation(options?: {
  onSuccess?: (result: UploadResult) => void
}) {
  const client = useQueryClient()

  function handleUploadSuccess(result: UploadResult) {
    invalidateUploadEntries(client, result.id)
    options?.onSuccess?.(result)
  }

  return useMutation({
    mutationFn: uploadLogFile,
    onSuccess: handleUploadSuccess,
  })
}

/** Infinite query over log entry pages for one upload and optional search. */
export function useLogEntriesInfiniteQuery(
  uploadId: string | null,
  search?: string,
) {
  const searchKey = search?.trim() ?? ''

  function fetchEntriesPage({ pageParam }: { pageParam: unknown }) {
    return fetchLogEntriesPage(uploadId!, pageParam as number, searchKey)
  }

  function getNextEntriesPageParam(lastPage: LogEntriesPage) {
    // Offset advances by rows returned; stop when we've reached total.
    const nextOffset = lastPage.offset + lastPage.entries.length
    return nextOffset < lastPage.total ? nextOffset : undefined
  }

  return useInfiniteQuery({
    queryKey: uploadKeys.entries(uploadId ?? '', searchKey),
    queryFn: fetchEntriesPage,
    initialPageParam: 0,
    getNextPageParam: getNextEntriesPageParam,
    enabled: Boolean(uploadId),
  })
}

/** Normalizes unknown errors (ApiError, Error, network) to a display string. */
export function getUploadErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Network error'
}
