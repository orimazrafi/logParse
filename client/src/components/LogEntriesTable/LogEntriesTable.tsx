/**
 * Main log viewer: URL-backed search/fullscreen, infinite query, virtualized table.
 */
import { useMemo } from 'react'
import {
  useDebouncedSearchParam,
  useFullscreenParam,
} from '../../hooks/useDebouncedSearchParam.ts'
import { useLogEntriesInfiniteQuery } from '../../lib/query.ts'
import { LogEntriesVirtualizedBody } from './body/LogEntriesVirtualizedBody.tsx'
import { buildLogEntryColumns } from './body/cells/logEntryColumns.tsx'
import { LogEntriesFeedback } from './feedback/LogEntriesFeedback.tsx'
import { LogEntriesToolbar } from './toolbar/LogEntriesToolbar.tsx'
import styles from './LogEntriesTable.module.css'

type Props = {
  uploadId: string
}

/** Orchestrates toolbar, feedback, infinite query, and virtualized log table. */
export function LogEntriesTable({ uploadId }: Props) {
  const { searchInput, setSearchInput, searchQuery } = useDebouncedSearchParam()
  const { fullscreen, setFullscreen } = useFullscreenParam()

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
  } = useLogEntriesInfiniteQuery(uploadId, searchQuery)

  const columns = useMemo(
    () => buildLogEntryColumns(searchQuery),
    [searchQuery],
  )

  // Flatten all loaded pages into one array for the virtualizer.
  const entries = useMemo(
    () => data?.pages.flatMap((page) => page.entries) ?? [],
    [data],
  )

  const firstPage = data?.pages[0]
  const total = firstPage?.total ?? 0
  const originalName = firstPage?.originalName ?? ''
  const sectionClassName = fullscreen
    ? `${styles.root} ${styles.fullscreen}`
    : styles.root

  return (
    <section className={sectionClassName}>
      <LogEntriesToolbar
        originalName={originalName}
        total={total}
        loadedCount={entries.length}
        searchQuery={searchQuery}
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        onSearchClear={() => setSearchInput('')}
        fullscreen={fullscreen}
        onFullscreenToggle={() => setFullscreen(!fullscreen)}
      />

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
          columns={columns}
          entries={entries}
          fullscreen={fullscreen}
          hasMore={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={() => void fetchNextPage()}
        />
      )}
    </section>
  )
}
