/**
 * Toolbar isolated from the virtualized table so search keystrokes
 * do not re-render the table body until the debounced URL updates.
 */
import { type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  useDebouncedSearchParam,
  useFullscreenParam,
} from '../../hooks/useDebouncedSearchParam.ts'
import { useLogEntriesInfiniteQuery } from '../../lib/query.ts'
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

export function LogEntriesToolbar({ uploadId }: Props) {
  const { searchInput, setSearchInput, searchQuery } = useDebouncedSearchParam()
  const { fullscreen, setFullscreen } = useFullscreenParam()

  const { data } = useLogEntriesInfiniteQuery(uploadId, searchQuery)

  const rawEntries = data?.pages.flatMap((page) => page.entries) ?? []
  const firstPage = data?.pages[0]
  const total = firstPage?.total ?? 0
  const originalName = firstPage?.originalName ?? ''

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
        loadedCount={rawEntries.length}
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
