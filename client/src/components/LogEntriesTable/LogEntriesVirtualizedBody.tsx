import { useCallback } from 'react'
import type { LogEntry } from '../../api/types.ts'
import {
  VirtualizedTable,
  type VirtualizedTableColumn,
} from '../ui/VirtualizedTable/VirtualizedTable.tsx'
import { LOG_ENTRY_TABLE_COLUMNS } from './logEntryColumns.tsx'
import { renderLogEntryRow } from './logEntryRow.tsx'
import styles from './LogEntriesTable.module.css'

function getLogEntryKey(entry: LogEntry): number {
  return entry.id
}

type Props = {
  entries: LogEntry[]
  searchQuery: string
  fullscreen: boolean
  hasMore: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
}

/** Virtualized log table with infinite scroll and end-of-log status. */
export function LogEntriesVirtualizedBody({
  entries,
  searchQuery,
  fullscreen,
  hasMore,
  isFetchingNextPage,
  onLoadMore,
}: Props) {
  const columns: VirtualizedTableColumn[] = LOG_ENTRY_TABLE_COLUMNS

  const renderRow = useCallback(
    (entry: LogEntry) => renderLogEntryRow(entry, searchQuery),
    [searchQuery],
  )

  return (
    <div className={styles.tableWrap}>
      <VirtualizedTable
        items={entries}
        getItemKey={getLogEntryKey}
        renderRow={renderRow}
        columns={columns}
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
