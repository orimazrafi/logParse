/**
 * Virtualized log table; reads search from URL only so toolbar typing does not
 * trigger re-renders here.
 */
import { useCallback, useMemo } from 'react'
import { useFullscreenParam } from '../../hooks/useDebouncedSearchParam.ts'
import { useSearchQueryParam } from '../../hooks/useSearchQueryParam.ts'
import { useLogEntriesInfiniteQuery } from '../../lib/query.ts'
import { enrichLogEntries } from './displayLogEntry.ts'
import { LogEntriesVirtualizedBody } from './LogEntriesVirtualizedBody.tsx'

type Props = {
  uploadId: string
}

export function LogEntriesTableContent({ uploadId }: Props) {
  const searchQuery = useSearchQueryParam()
  const { fullscreen } = useFullscreenParam()

  const { data, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useLogEntriesInfiniteQuery(uploadId, searchQuery)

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

  if (entries.length === 0) return null

  return (
    <LogEntriesVirtualizedBody
      entries={entries}
      fullscreen={fullscreen}
      hasMore={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
      onLoadMore={handleLoadMore}
    />
  )
}
