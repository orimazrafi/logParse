import { useMemo } from 'react'
import type { LogEntry } from '../api/types.ts'
import { useLogEntriesInfiniteQuery } from '../features/uploadQuery.ts'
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

/** Shared log entries query + flattened, display-ready rows for the log table view. */
export function useLogEntriesView(searchQuery: string) {
  const uploadId = useUploadId()
  const { data, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useLogEntriesInfiniteQuery(uploadId, searchQuery)

  const rawEntries = useMemo(
    () => data?.pages.flatMap((page) => page.entries) ?? [],
    [data],
  )

  const entries = useMemo(() => enrichLogEntries(rawEntries), [rawEntries])

  const firstPage = data?.pages[0]

  return {
    entries,
    loadedCount: rawEntries.length,
    total: firstPage?.total ?? 0,
    originalName: firstPage?.originalName ?? '',
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  }
}
