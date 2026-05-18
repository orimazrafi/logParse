import { memo, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  useDebouncedSearchParam,
  useFullscreenParam,
} from '../../hooks/useDebouncedSearchParam.ts'
import { useLogEntriesMeta } from '../../hooks/useLogEntriesMeta.ts'
import { useSearchQueryParam } from '../../hooks/useSearchQueryParam.ts'
import styles from './LogEntriesTable.module.css'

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

/** Home link — no query subscription; stays mounted while stats update on scroll. */
const UploadHomeLink = memo(function UploadHomeLink() {
  return (
    <Link to="/" className={styles.back}>
      Upload
    </Link>
  )
})

/**
 * Title + loaded/total counts. Subscribes to the entries query, so this
 * re-renders when more pages load; siblings (search, link) do not.
 */
const LogEntriesToolbarStats = memo(function LogEntriesToolbarStats({
  searchQuery,
}: {
  searchQuery: string
}) {
  const { loadedCount, total, originalName } = useLogEntriesMeta(searchQuery)

  return (
    <ToolbarHeader
      originalName={originalName}
      total={total}
      loadedCount={loadedCount}
      searchQuery={searchQuery}
    />
  )
})

/**
 * Search, fullscreen, and upload link. Does not use the entries query, so
 * infinite scroll / fetch does not re-render the Link.
 */
const LogEntriesToolbarControls = memo(function LogEntriesToolbarControls() {
  const { searchInput, setSearchInput } = useDebouncedSearchParam()
  const { fullscreen, setFullscreen } = useFullscreenParam()

  function handleSearchClear() {
    setSearchInput('')
  }

  function handleFullscreenToggle() {
    setFullscreen(!fullscreen)
  }

  return (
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
      {!fullscreen && <UploadHomeLink />}
    </div>
  )
})

/** Toolbar shell: stats and controls are siblings so fetch only updates stats. */
export function LogEntriesToolbar() {
  const searchQuery = useSearchQueryParam()

  return (
    <div className={styles.toolbar}>
      <LogEntriesToolbarStats searchQuery={searchQuery} />
      <LogEntriesToolbarControls />
    </div>
  )
}
