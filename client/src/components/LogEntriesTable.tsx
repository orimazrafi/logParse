import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LogEntry } from '../api/types.ts'
import {
  useDebouncedSearchParam,
  useFullscreenParam,
} from '../hooks/useDebouncedSearchParam.ts'
import {
  getUploadErrorMessage,
  useLogEntriesInfiniteQuery,
} from '../lib/query.ts'
import {
  VirtualizedTable,
  type VirtualizedTableColumn,
} from './VirtualizedTable/index.ts'
import './LogEntriesTable.css'

function highlightMessage(message: string, query: string) {
  if (!query) return message

  const lowerMessage = message.toLowerCase()
  const lowerQuery = query.toLowerCase()
  const parts: ReactNode[] = []
  let cursor = 0
  let matchIndex = lowerMessage.indexOf(lowerQuery, cursor)

  while (matchIndex !== -1) {
    if (matchIndex > cursor) {
      parts.push(message.slice(cursor, matchIndex))
    }
    parts.push(
      <mark key={matchIndex} className="log-search-highlight">
        {message.slice(matchIndex, matchIndex + query.length)}
      </mark>,
    )
    cursor = matchIndex + query.length
    matchIndex = lowerMessage.indexOf(lowerQuery, cursor)
  }

  if (cursor < message.length) parts.push(message.slice(cursor))
  return parts.length > 0 ? parts : message
}

function buildColumns(searchQuery: string): VirtualizedTableColumn<LogEntry>[] {
  return [
    {
      id: 'time',
      header: 'Time',
      className: 'col-time',
      cell: (entry) => new Date(entry.time).toLocaleString(),
    },
    {
      id: 'level',
      header: 'Level',
      className: 'col-level',
      cell: (entry) => (
        <span className={`level-badge level-${entry.level.toLowerCase()}`}>
          {entry.level}
        </span>
      ),
    },
    {
      id: 'message',
      header: 'Message',
      className: 'col-message',
      cell: (entry) => highlightMessage(entry.message, searchQuery),
    },
  ]
}

type Props = {
  uploadId: string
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
    () => buildColumns(searchQuery),
    [searchQuery],
  )

  const entries = useMemo(
    () => data?.pages.flatMap((page) => page.entries) ?? [],
    [data],
  )

  const firstPage = data?.pages[0]
  const total = firstPage?.total ?? 0
  const originalName = firstPage?.originalName ?? ''

  function clearSearch() {
    setSearchInput('')
  }

  return (
    <section
      className={['log-entries', fullscreen && 'log-entries--fullscreen']
        .filter(Boolean)
        .join(' ')}
    >
      <div className="log-entries-toolbar">
        <div className="log-entries-header">
          <h2>Log entries</h2>
          {originalName && (
            <p className="log-entries-meta">
              {originalName} · {total.toLocaleString()}{' '}
              {searchQuery ? 'matching' : ''} lines
              {entries.length > 0 && (
                <> · showing {entries.length.toLocaleString()} loaded</>
              )}
            </p>
          )}
        </div>

        <div className="log-entries-actions">
          <label className="log-entries-search">
            <span className="visually-hidden">Search messages</span>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search message text…"
              spellCheck={false}
            />
            {searchInput && (
              <button
                type="button"
                className="log-entries-clear"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </label>

          <button
            type="button"
            className="log-entries-fullscreen"
            onClick={() => setFullscreen(!fullscreen)}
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

      {(isLoading || (isFetching && !isFetchingNextPage)) && (
        <p className="log-entries-status">Loading…</p>
      )}

      {error && (
        <p className="log-entries-error" role="alert">
          {getUploadErrorMessage(error)}
        </p>
      )}

      {!isLoading && !error && entries.length === 0 && (
        <p className="log-entries-status">
          {searchQuery
            ? `No lines matching "${searchQuery}".`
            : 'No log lines found for this file.'}
        </p>
      )}

      {entries.length > 0 && (
        <div className="log-entries-table-wrap">
          <VirtualizedTable
            columns={columns}
            rows={entries}
            getRowKey={(entry) => entry.id}
            gridTemplateColumns="180px 100px 1fr"
            fillHeight={fullscreen}
            hasMore={hasNextPage}
            isLoadingMore={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
          />

          {isFetchingNextPage && (
            <p className="log-entries-status log-entries-loading-more">
              Loading more…
            </p>
          )}
          {!hasNextPage && (
            <p className="log-entries-status log-entries-end">End of log</p>
          )}
        </div>
      )}
    </section>
  )
}
