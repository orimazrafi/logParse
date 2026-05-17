/**
 * Log viewer: toolbar (search/fullscreen) + virtualized table.
 * Toolbar and body are split so typing in search does not re-render the table
 * until the debounced URL query updates.
 */
import { memo, useCallback, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  useDebouncedSearchParam,
  useFullscreenParam,
} from '../../hooks/useDebouncedSearchParam.ts'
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

function ToolbarHeader({
  originalName,
  total,
  loadedCount,
  searchQuery,
}: {
  originalName: string
  total: number
  loadedCount: number
  searchQuery: string
}) {
  return (
    <div className={styles.header}>
      <h2>Log entries</h2>
      {originalName && (
        <p className={styles.meta}>
          {originalName} · {total.toLocaleString()}{' '}
          {searchQuery ? 'matching' : ''} lines
          {loadedCount > 0 && (
            <> · showing {loadedCount.toLocaleString()} loaded</>
          )}
        </p>
      )}
    </div>
  )
}

function MessageSearch({
  value,
  onChange,
  onClear,
}: {
  value: string
  onChange: (value: string) => void
  onClear: () => void
}) {
  function handleSearchInputChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value)
  }

  return (
    <label className={styles.search}>
      <span className={styles.visuallyHidden}>Search messages</span>
      <input
        type="search"
        value={value}
        onChange={handleSearchInputChange}
        placeholder="Search message text…"
        spellCheck={false}
      />
      {value && (
        <button
          type="button"
          className={styles.clear}
          onClick={onClear}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </label>
  )
}

function LogEntriesToolbar({ uploadId }: Props) {
  const { searchInput, setSearchInput, searchQuery } = useDebouncedSearchParam()
  const { fullscreen, setFullscreen } = useFullscreenParam()
  const { loadedCount, total, originalName } = useLogEntriesView(
    uploadId,
    searchQuery,
  )

  function handleSearchClear() {
    setSearchInput('')
  }

  function handleFullscreenToggle() {
    setFullscreen(!fullscreen)
  }

  return (
    <div className={styles.toolbar}>
      <ToolbarHeader
        originalName={originalName}
        total={total}
        loadedCount={loadedCount}
        searchQuery={searchQuery}
      />
      <div className={styles.actions}>
        <MessageSearch
          value={searchInput}
          onChange={setSearchInput}
          onClear={handleSearchClear}
        />
        <button
          type="button"
          className={styles.fullscreenBtn}
          onClick={handleFullscreenToggle}
        >
          {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        </button>
        {!fullscreen && (
          <Link to="/" className={styles.back}>
            Upload
          </Link>
        )}
      </div>
    </div>
  )
}

function LogEntriesBody({ uploadId }: Props) {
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

export function LogEntriesTable({ uploadId }: Props) {
  const { fullscreen } = useFullscreenParam()
  const rootClassName = fullscreen
    ? `${styles.root} ${styles.fullscreen}`
    : styles.root

  return (
    <section className={rootClassName}>
      <LogEntriesToolbar uploadId={uploadId} />
      <LogEntriesBody uploadId={uploadId} />
    </section>
  )
}
