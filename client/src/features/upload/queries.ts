import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../../api/http.ts'
import { fetchLogEntriesPage, uploadLogFile } from '../../api/uploads.ts'
import type { LogEntriesPage, UploadResult } from '../../api/types.ts'
import { uploadKeys } from './keys.ts'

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
    mutationFn: (file: File) => uploadLogFile(file),
    onSuccess: handleUploadSuccess,
  })
}

/** Infinite query over log entry pages for one upload and optional search. */
export function useLogEntriesInfiniteQuery(uploadId: string, search?: string) {
  const searchKey = search?.trim() ?? ''

  function fetchEntriesPage({
    pageParam,
    signal,
  }: {
    pageParam: unknown
    signal: AbortSignal
  }) {
    return fetchLogEntriesPage(
      uploadId,
      pageParam as number,
      searchKey,
      signal,
    )
  }

  function getNextEntriesPageParam(lastPage: LogEntriesPage) {
    const nextOffset = lastPage.offset + lastPage.entries.length
    return nextOffset < lastPage.total ? nextOffset : undefined
  }

  return useInfiniteQuery({
    queryKey: uploadKeys.entries(uploadId, searchKey),
    queryFn: fetchEntriesPage,
    initialPageParam: 0,
    getNextPageParam: getNextEntriesPageParam,
    retry(failureCount, error) {
      if (error instanceof Error && error.name === 'AbortError') return false
      if (error instanceof ApiError && error.status === 409) {
        return failureCount < 10
      }
      return failureCount < 1
    },
    retryDelay: 1000,
  })
}
