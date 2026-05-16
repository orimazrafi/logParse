import { useMemo } from 'react'
import type { LogEntry } from '../api/types.ts'
import {
  getUploadErrorMessage,
  useLogEntriesInfiniteQuery,
} from '../lib/query.ts'
import {
  VirtualizedTable,
  type VirtualizedTableColumn,
} from './VirtualizedTable/index.ts'
import './LogEntriesTable.css'

const LOG_COLUMNS: VirtualizedTableColumn<LogEntry>[] = [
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
    cell: (entry) => entry.message,
  },
]

type Props = {
  uploadId: string
}

export function LogEntriesTable({ uploadId }: Props) {
  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
  } = useLogEntriesInfiniteQuery(uploadId)

  const entries = useMemo(
    () => data?.pages.flatMap((page) => page.entries) ?? [],
    [data],
  )

  const firstPage = data?.pages[0]
  const total = firstPage?.total ?? 0
  const originalName = firstPage?.originalName ?? ''

  return (
    <section className="log-entries">
      <div className="log-entries-header">
        <h2>Log entries</h2>
        {originalName && (
          <p className="log-entries-meta">
            {originalName} · {total.toLocaleString()} lines
            {entries.length > 0 && (
              <> · showing {entries.length.toLocaleString()} loaded</>
            )}
          </p>
        )}
      </div>

      {isLoading && <p className="log-entries-status">Loading…</p>}

      {error && (
        <p className="log-entries-error" role="alert">
          {getUploadErrorMessage(error)}
        </p>
      )}

      {!isLoading && !error && entries.length === 0 && (
        <p className="log-entries-status">No log lines found for this file.</p>
      )}

      {entries.length > 0 && (
        <>
          <VirtualizedTable
            columns={LOG_COLUMNS}
            rows={entries}
            getRowKey={(entry) => entry.id}
            gridTemplateColumns="180px 100px 1fr"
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
        </>
      )}
    </section>
  )
}
