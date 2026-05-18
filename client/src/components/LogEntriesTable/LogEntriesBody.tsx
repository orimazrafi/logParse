import { memo, useCallback } from 'react'
import { getUploadErrorMessage } from '../../features/upload/errors.ts'
import { useFullscreenParam } from '../../hooks/useDebouncedSearchParam.ts'
import {
  useLogEntriesEntries,
  type DisplayLogEntry,
} from '../../hooks/useLogEntriesEntries.ts'
import { useSearchQueryParam } from '../../hooks/useSearchQueryParam.ts'
import {
  VirtualizedTable,
  DEFAULT_ROW_ESTIMATE,
  type VirtualizedTableColumn,
} from '../ui/VirtualizedTable/index.tsx'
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

function getLogEntryKey(entry: DisplayLogEntry): number {
  return entry.id
}

// Renders a single log entry row with time, level, and message.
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

// Renders a status message with retry button, used for loading, error, and empty states.
function LogEntriesStatus({
  message,
  error = false,
  onRetry,
}: {
  message: string
  error?: boolean
  onRetry?: () => void
}) {
  return (
    <div className={styles.tableWrap}>
      <p
        className={error ? styles.error : styles.status}
        role={error ? 'alert' : 'status'}
      >
        {message}
      </p>
      {onRetry && (
        <button type="button" className={styles.retryBtn} onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  )
}

/** Virtualized log rows; reads search from URL only (not debounced input). */
export function LogEntriesBody() {
  const searchQuery = useSearchQueryParam()
  const { fullscreen } = useFullscreenParam()
  const {
    entries,
    isPending,
    isError,
    error,
    refetch,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useLogEntriesEntries(searchQuery)

  const renderRow = useCallback(
    (entry: DisplayLogEntry) => <LogEntryRow entry={entry} />,
    [],
  )

  const handleLoadMore = useCallback(() => {
    void fetchNextPage()
  }, [fetchNextPage])

  const handleRetry = useCallback(() => {
    void refetch()
  }, [refetch])

  if (isPending) {
    return <LogEntriesStatus message="Loading log entries…" />
  }

  if (isError) {
    return (
      <LogEntriesStatus
        message={getUploadErrorMessage(error)}
        error
        onRetry={handleRetry}
      />
    )
  }

  if (entries.length === 0) {
    const emptyMessage = searchQuery.trim()
      ? `No lines match “${searchQuery.trim()}”.`
      : 'No log entries in this file.'
    return <LogEntriesStatus message={emptyMessage} />
  }

  return (
    <div className={styles.tableWrap}>
      <VirtualizedTable
        items={entries}
        getItemKey={getLogEntryKey}
        renderRow={renderRow}
        columns={LOG_ENTRY_TABLE_COLUMNS}
        gridTemplateColumns={GRID_TEMPLATE_COLUMNS}
        rowEstimatePx={DEFAULT_ROW_ESTIMATE}
        fillHeight={fullscreen}
        hasMore={hasNextPage ?? false}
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
