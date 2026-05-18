import { useMemo } from 'react'
import {
  enrichLogEntries,
  type DisplayLogEntry,
} from '../lib/enrichLogEntries.ts'
import { useLogEntriesInfiniteQuery } from '../features/upload/queries.ts'
import { useUploadId } from './useUploadId.ts'

export type { DisplayLogEntry }

/** Log rows for the virtualized table (includes formatted time). */
export function useLogEntriesEntries(searchQuery: string) {
  const uploadId = useUploadId()
  const query = useLogEntriesInfiniteQuery(uploadId, searchQuery)

  const rawEntries = useMemo(
    () => query.data?.pages.flatMap((page) => page.entries) ?? [],
    [query.data],
  )

  const entries = useMemo(() => enrichLogEntries(rawEntries), [rawEntries])

  return {
    entries,
    isPending: query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
  }
}
