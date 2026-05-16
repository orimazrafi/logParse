import { Link } from 'react-router-dom'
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
    <div className="log-entries-toolbar">
      <LogEntriesHeader
        originalName={originalName}
        total={total}
        loadedCount={loadedCount}
        searchQuery={searchQuery}
      />

      <div className="log-entries-actions">
        <LogEntriesSearchInput
          value={searchInput}
          onChange={onSearchChange}
          onClear={onSearchClear}
        />

        <button
          type="button"
          className="log-entries-fullscreen"
          onClick={onFullscreenToggle}
        >
          {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        </button>

        {!fullscreen && (
          <Link to="/" className="log-entries-back">
            Upload
          </Link>
        )}
      </div>
    </div>
  )
}
