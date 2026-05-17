/**
 * Virtualized log table + feedback; reads search from URL only so toolbar
 * typing does not trigger re-renders here.
 */
import { useCallback, useMemo } from 'react'
import { useFullscreenParam } from '../../hooks/useDebouncedSearchParam.ts'
import { useSearchQueryParam } from '../../hooks/useSearchQueryParam.ts'
import { useLogEntriesInfiniteQuery } from '../../lib/query.ts'
import { enrichLogEntries } from './displayLogEntry.ts'
import { LogEntriesVirtualizedBody } from './LogEntriesVirtualizedBody.tsx'
import { LogEntriesFeedback } from './LogEntriesFeedback.tsx'

type Props = {
  uploadId: string
}

export function LogEntriesTableContent({ uploadId }: Props) {
  const searchQuery = useSearchQueryParam()
  const { fullscreen } = useFullscreenParam()

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
  } = useLogEntriesInfiniteQuery(uploadId, searchQuery)

  const rawEntries = useMemo(
    () => data?.pages.flatMap((page) => page.entries) ?? [],
    [data],
  )

  const entries = useMemo(
    () => enrichLogEntries(rawEntries, searchQuery),
    [rawEntries, searchQuery],
  )

  const handleLoadMore = useCallback(() => {
    void fetchNextPage()
  }, [fetchNextPage])

  return (
    <>
      <LogEntriesFeedback
        isLoading={isLoading}
        isFetching={isFetching}
        isFetchingNextPage={isFetchingNextPage}
        error={error}
        isEmpty={!isLoading && !error && entries.length === 0}
        searchQuery={searchQuery}
      />

      {entries.length > 0 && (
        <LogEntriesVirtualizedBody
          entries={entries}
          fullscreen={fullscreen}
          hasMore={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={handleLoadMore}
        />
      )}
    </>
  )
}
