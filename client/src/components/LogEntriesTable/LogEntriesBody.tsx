import { memo, useCallback } from 'react'
import { useFullscreenParam } from '../../hooks/useDebouncedSearchParam.ts'
import {
  useLogEntriesView,
  type DisplayLogEntry,
} from '../../hooks/useLogEntriesView.ts'
import { useSearchQueryParam } from '../../hooks/useSearchQueryParam.ts'
import {
  VirtualizedTable,
  type VirtualizedTableColumn,
} from '../ui/VirtualizedTable/VirtualizedTable.tsx'
import styles from './LogEntriesTable.module.css'

const GRID_TEMPLATE_COLUMNS = '180px 100px 1fr'

const LOG_ENTRY_TABLE_COLUMNS: VirtualizedTableColumn[] = [
  { id: 'time', header: 'Time', className: styles.colTime },
  { id: 'level', header: 'Level' },
  { id: 'message', header: 'Message', className: styles.colMessage },
]

const LEVEL_CLASS: Record<string, string> = {
  info: styles.levelInfo,
  warning: styles.levelWarning,
  error: styles.levelError,
  debug: styles.levelDebug,
}

type Props = {
  uploadId: string
}

function getLogEntryKey(entry: DisplayLogEntry): number {
  return entry.id
}

const LogEntryRow = memo(function LogEntryRow({
  entry,
}: {
  entry: DisplayLogEntry
}) {
  const levelClass =
    LEVEL_CLASS[entry.level.toLowerCase()] ?? styles.levelDebug

  return (
    <>
      <div className={styles.colTime} role="cell">
        {entry.timeFormatted}
      </div>
      <div role="cell">
        <span className={`${styles.levelBadge} ${levelClass}`}>
          {entry.level}
        </span>
      </div>
      <div className={styles.colMessage} role="cell">
        {entry.message}
      </div>
    </>
  )
})

/** Virtualized log rows; reads search from URL only (not debounced input). */
export function LogEntriesBody({ uploadId }: Props) {
  const searchQuery = useSearchQueryParam()
  const { fullscreen } = useFullscreenParam()
  const {
    entries,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useLogEntriesView(uploadId, searchQuery)

  const renderRow = useCallback(
    (entry: DisplayLogEntry) => <LogEntryRow entry={entry} />,
    [],
  )

  const handleLoadMore = useCallback(() => {
    void fetchNextPage()
  }, [fetchNextPage])

  if (entries.length === 0) return null

  return (
    <div className={styles.tableWrap}>
      <VirtualizedTable
        items={entries}
        getItemKey={getLogEntryKey}
        renderRow={renderRow}
        columns={LOG_ENTRY_TABLE_COLUMNS}
        gridTemplateColumns={GRID_TEMPLATE_COLUMNS}
        fillHeight={fullscreen}
        hasMore={hasNextPage}
        isLoadingMore={isFetchingNextPage}
        onLoadMore={handleLoadMore}
      />

      {isFetchingNextPage && (
        <p className={`${styles.status} ${styles.loadingMore}`}>
          Loading more…
        </p>
      )}
      {!hasNextPage && (
        <p className={`${styles.status} ${styles.end}`}>End of log</p>
      )}
    </div>
  )
}
