/**
 * Main log viewer: URL-backed search/fullscreen, infinite query, virtualized table.
 */
import { useMemo, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  useDebouncedSearchParam,
  useFullscreenParam,
} from '../../hooks/useDebouncedSearchParam.ts'
import { useLogEntriesInfiniteQuery } from '../../lib/query.ts'
import { LogEntriesVirtualizedBody } from './body/LogEntriesVirtualizedBody.tsx'
import { buildLogEntryColumns } from './body/cells/logEntryColumns.tsx'
import { LogEntriesFeedback } from './feedback/LogEntriesFeedback.tsx'
import styles from './LogEntriesTable.module.css'

type Props = {
  uploadId: string
}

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

function ToolbarActions({
  searchInput,
  onSearchChange,
  onSearchClear,
  fullscreen,
  onFullscreenToggle,
}: {
  searchInput: string
  onSearchChange: (value: string) => void
  onSearchClear: () => void
  fullscreen: boolean
  onFullscreenToggle: () => void
}) {
  return (
    <div className={styles.actions}>
      <MessageSearch
        value={searchInput}
        onChange={onSearchChange}
        onClear={onSearchClear}
      />
      <button
        type="button"
        className={styles.fullscreenBtn}
        onClick={onFullscreenToggle}
      >
        {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
      </button>
      {!fullscreen && (
        <Link to="/" className={styles.back}>
          Upload
        </Link>
      )}
    </div>
  )
}

function LogEntriesToolbar({
  originalName,
  total,
  loadedCount,
  searchQuery,
  searchInput,
  onSearchChange,
  onSearchClear,
  fullscreen,
  onFullscreenToggle,
}: {
  originalName: string
  total: number
  loadedCount: number
  searchQuery: string
  searchInput: string
  onSearchChange: (value: string) => void
  onSearchClear: () => void
  fullscreen: boolean
  onFullscreenToggle: () => void
}) {
  return (
    <div className={styles.toolbar}>
      <ToolbarHeader
        originalName={originalName}
        total={total}
        loadedCount={loadedCount}
        searchQuery={searchQuery}
      />
      <ToolbarActions
        searchInput={searchInput}
        onSearchChange={onSearchChange}
        onSearchClear={onSearchClear}
        fullscreen={fullscreen}
        onFullscreenToggle={onFullscreenToggle}
      />
    </div>
  )
}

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

  const entries = useMemo(
    () => data?.pages.flatMap((page) => page.entries) ?? [],
    [data],
  )


  function handleSearchClear() {
    setSearchInput('')
  }

  function handleFullscreenToggle() {
    setFullscreen(!fullscreen)
  }

  function handleLoadMore() {
    void fetchNextPage()
  }

  const firstPage = data?.pages[0]
  const total = firstPage?.total ?? 0
  const originalName = firstPage?.originalName ?? ''
  const sectionClassName = fullscreen
    ? `${styles.root} ${styles.fullscreen}`
    : styles.root
console.log('entries', entries)
  return (
    <section className={sectionClassName}>
      <LogEntriesToolbar
        originalName={originalName}
        total={total}
        loadedCount={entries.length}
        searchQuery={searchQuery}
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        onSearchClear={handleSearchClear}
        fullscreen={fullscreen}
        onFullscreenToggle={handleFullscreenToggle}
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
          onLoadMore={handleLoadMore}
        />
      )}
    </section>
  )
}
