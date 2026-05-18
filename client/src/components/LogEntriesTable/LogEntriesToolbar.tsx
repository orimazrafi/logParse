import { type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  useDebouncedSearchParam,
  useFullscreenParam,
} from '../../hooks/useDebouncedSearchParam.ts'
import { useLogEntriesView } from '../../hooks/useLogEntriesView.ts'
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

/** Toolbar isolated from the table so search keystrokes do not re-render rows. */
export function LogEntriesToolbar({ uploadId }: Props) {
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
