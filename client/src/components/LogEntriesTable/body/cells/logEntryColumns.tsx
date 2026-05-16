/** Column definitions for the log entries virtual table. */
import type { LogEntry } from '../../../../api/types.ts'
import type { VirtualizedTableColumn } from '../../../VirtualizedTable/types.ts'
import { HighlightedMessage } from './HighlightedMessage.tsx'
import styles from './logEntryCells.module.css'
import { LogEntryLevelBadge } from './LogEntryLevelBadge.tsx'

function formatLogEntryTime(entry: LogEntry): string {
  return new Date(entry.time).toLocaleString()
}

function renderLogEntryLevel(entry: LogEntry) {
  return <LogEntryLevelBadge level={entry.level} />
}

/** Column definitions for time, level badge, and searchable message. */
export function buildLogEntryColumns(
  searchQuery: string,
): VirtualizedTableColumn<LogEntry>[] {
  function renderLogEntryMessage(entry: LogEntry) {
    return (
      <HighlightedMessage message={entry.message} query={searchQuery} />
    )
  }

  return [
    {
      id: 'time',
      header: 'Time',
      className: styles.colTime,
      cell: formatLogEntryTime,
    },
    {
      id: 'level',
      header: 'Level',
      cell: renderLogEntryLevel,
    },
    {
      id: 'message',
      header: 'Message',
      className: styles.colMessage,
      cell: renderLogEntryMessage,
    },
  ]
}
