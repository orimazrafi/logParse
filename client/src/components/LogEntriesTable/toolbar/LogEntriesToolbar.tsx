import { Link } from 'react-router-dom'
import styles from '../LogEntriesTable.module.css'
import { LogEntriesHeader } from './LogEntriesHeader.tsx'
import { LogEntriesSearchInput } from './LogEntriesSearchInput.tsx'

type Props = {
  originalName: string
  total: number
  loadedCount: number
  searchQuery: string
  searchInput: string
  onSearchChange: (value: string) => void
  onSearchClear: () => void
  fullscreen: boolean
  onFullscreenToggle: () => void
}

/** Header, search input, fullscreen toggle, and back link. */
export function LogEntriesToolbar({
  originalName,
  total,
  loadedCount,
  searchQuery,
  searchInput,
  onSearchChange,
  onSearchClear,
  fullscreen,
  onFullscreenToggle,
}: Props) {
  return (
    <div className={styles.toolbar}>
      <LogEntriesHeader
        originalName={originalName}
        total={total}
        loadedCount={loadedCount}
        searchQuery={searchQuery}
      />

      <div className={styles.actions}>
        <LogEntriesSearchInput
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
    </div>
  )
}
