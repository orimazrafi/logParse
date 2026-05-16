import type { LogEntry } from '../../../api/types.ts'
import { VirtualizedTable } from '../../VirtualizedTable/VirtualizedTable.tsx'
import type { VirtualizedTableColumn } from '../../VirtualizedTable/types.ts'

type Props = {
  columns: VirtualizedTableColumn<LogEntry>[]
  entries: LogEntry[]
  fullscreen: boolean
  hasMore: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
}

export function LogEntriesVirtualizedBody({
  columns,
  entries,
  fullscreen,
  hasMore,
  isFetchingNextPage,
  onLoadMore,
}: Props) {
  return (
    <div className="log-entries-table-wrap">
      <VirtualizedTable
        columns={columns}
        rows={entries}
        getRowKey={(entry) => entry.id}
        gridTemplateColumns="180px 100px 1fr"
        fillHeight={fullscreen}
        hasMore={hasMore}
        isLoadingMore={isFetchingNextPage}
        onLoadMore={onLoadMore}
      />

      {isFetchingNextPage && (
        <p className="log-entries-status log-entries-loading-more">
          Loading more…
        </p>
      )}
      {!hasMore && (
        <p className="log-entries-status log-entries-end">End of log</p>
      )}
    </div>
  )
}
