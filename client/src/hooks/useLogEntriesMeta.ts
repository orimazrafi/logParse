import { useMemo } from 'react'
import { useLogEntriesInfiniteQuery } from '../features/upload/queries.ts'
import { useUploadId } from './useUploadId.ts'

/** Toolbar stats from the log entries query (no row enrichment). */
export function useLogEntriesMeta(searchQuery: string) {
  const uploadId = useUploadId()
  const query = useLogEntriesInfiniteQuery(uploadId, searchQuery)

  const loadedCount = useMemo(
    () =>
      query.data?.pages.reduce((count, page) => count + page.entries.length, 0) ??
      0,
    [query.data],
  )

  const firstPage = query.data?.pages[0]

  return {
    loadedCount,
    total: firstPage?.total ?? 0,
    originalName: firstPage?.originalName ?? '',
    isPending: query.isPending,
    isError: query.isError,
  }
}
