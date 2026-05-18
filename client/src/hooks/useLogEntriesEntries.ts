import { useMemo } from 'react'
import type { LogEntry } from '../api/types.ts'
import { useLogEntriesInfiniteQuery } from '../features/upload/queries.ts'
import { useUploadId } from './useUploadId.ts'

export type DisplayLogEntry = LogEntry & {
  timeFormatted: string
}

function enrichLogEntries(entries: LogEntry[]): DisplayLogEntry[] {
  return entries.map((entry) => ({
    ...entry,
    timeFormatted: new Date(entry.time).toLocaleString(),
  }))
}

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
