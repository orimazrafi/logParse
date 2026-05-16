import type { LogEntry } from '../../../api/types.ts'
import { VirtualizedTable } from '../../VirtualizedTable/VirtualizedTable.tsx'
import type { VirtualizedTableColumn } from '../../VirtualizedTable/types.ts'
import styles from '../LogEntriesTable.module.css'

function getLogEntryKey(entry: LogEntry): number {
  return entry.id
}

type Props = {
  columns: VirtualizedTableColumn<LogEntry>[]
  entries: LogEntry[]
  fullscreen: boolean
  hasMore: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
}

/** Virtualized log table with infinite scroll and end-of-log status. */
export function LogEntriesVirtualizedBody({
  columns,
  entries,
  fullscreen,
  hasMore,
  isFetchingNextPage,
  onLoadMore,
}: Props) {
  return (
    <div className={styles.tableWrap}>
      <VirtualizedTable
        columns={columns}
        rows={entries}
        getRowKey={getLogEntryKey}
        gridTemplateColumns="180px 100px 1fr"
        fillHeight={fullscreen}
        hasMore={hasMore}
        isLoadingMore={isFetchingNextPage}
        onLoadMore={onLoadMore}
      />

      {isFetchingNextPage && (
        <p className={`${styles.status} ${styles.loadingMore}`}>
          Loading more…
        </p>
      )}
      {!hasMore && (
        <p className={`${styles.status} ${styles.end}`}>End of log</p>
      )}
    </div>
  )
}
