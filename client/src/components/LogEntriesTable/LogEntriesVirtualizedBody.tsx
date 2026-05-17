import { useCallback } from 'react'
import {
  VirtualizedTable,
  type VirtualizedTableColumn,
} from '../ui/VirtualizedTable/VirtualizedTable.tsx'
import type { DisplayLogEntry } from './displayLogEntry.ts'
import cellStyles from './logEntryCells.module.css'
import { LogEntryRow } from './logEntryRow.tsx'
import styles from './LogEntriesTable.module.css'

const GRID_TEMPLATE_COLUMNS = '180px 100px 1fr'

const LOG_ENTRY_TABLE_COLUMNS: VirtualizedTableColumn[] = [
  { id: 'time', header: 'Time', className: cellStyles.colTime },
  { id: 'level', header: 'Level' },
  { id: 'message', header: 'Message', className: cellStyles.colMessage },
]

function getLogEntryKey(entry: DisplayLogEntry): number {
  return entry.id
}

type Props = {
  entries: DisplayLogEntry[]
  fullscreen: boolean
  hasMore: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
}

/** Virtualized log table with infinite scroll and end-of-log status. */
export function LogEntriesVirtualizedBody({
  entries,
  fullscreen,
  hasMore,
  isFetchingNextPage,
  onLoadMore,
}: Props) {
  const renderRow = useCallback(
    (entry: DisplayLogEntry) => <LogEntryRow entry={entry} />,
    [],
  )

  return (
    <div className={styles.tableWrap}>
      <VirtualizedTable
        items={entries}
        getItemKey={getLogEntryKey}
        renderRow={renderRow}
        columns={LOG_ENTRY_TABLE_COLUMNS}
        gridTemplateColumns={GRID_TEMPLATE_COLUMNS}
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
