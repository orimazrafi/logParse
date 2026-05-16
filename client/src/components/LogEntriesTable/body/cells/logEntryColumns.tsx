/** Column definitions for the log entries virtual table. */
import type { LogEntry } from '../../../../api/types.ts'
import type { VirtualizedTableColumn } from '../../../VirtualizedTable/types.ts'
import { HighlightedMessage } from './HighlightedMessage.tsx'
import styles from './logEntryCells.module.css'
import { LogEntryLevelBadge } from './LogEntryLevelBadge.tsx'

/** Column definitions for time, level badge, and searchable message. */
export function buildLogEntryColumns(
  searchQuery: string,
): VirtualizedTableColumn<LogEntry>[] {
  return [
    {
      id: 'time',
      header: 'Time',
      className: styles.colTime,
      cell: (entry) => new Date(entry.time).toLocaleString(),
    },
    {
      id: 'level',
      header: 'Level',
      cell: (entry) => <LogEntryLevelBadge level={entry.level} />,
    },
    {
      id: 'message',
      header: 'Message',
      className: styles.colMessage,
      cell: (entry) => (
        <HighlightedMessage message={entry.message} query={searchQuery} />
      ),
    },
  ]
}
