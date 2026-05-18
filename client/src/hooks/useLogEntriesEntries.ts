import { useLogEntriesInfiniteQuery } from '../features/upload/queries.ts'
import {
  useEnrichedLogEntries,
  type DisplayLogEntry,
} from './useEnrichedLogEntries.ts'
import { useUploadId } from './useUploadId.ts'

export type { DisplayLogEntry }

/** Log rows for the virtualized table (includes formatted time). */
export function useLogEntriesEntries(searchQuery: string) {
  const uploadId = useUploadId()
  const query = useLogEntriesInfiniteQuery(uploadId, searchQuery)
  const entries = useEnrichedLogEntries(query.data)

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
