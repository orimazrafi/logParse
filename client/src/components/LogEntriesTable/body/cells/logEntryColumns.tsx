import type { LogEntry } from '../../../../api/types.ts'
import type { VirtualizedTableColumn } from '../../../VirtualizedTable/index.ts'
import { HighlightedMessage } from './HighlightedMessage.tsx'
import { LogEntryLevelBadge } from './LogEntryLevelBadge.tsx'

export function buildLogEntryColumns(
  searchQuery: string,
): VirtualizedTableColumn<LogEntry>[] {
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
      cell: (entry) => <LogEntryLevelBadge level={entry.level} />,
    },
    {
      id: 'message',
      header: 'Message',
      className: 'col-message',
      cell: (entry) => (
        <HighlightedMessage message={entry.message} query={searchQuery} />
      ),
    },
  ]
}
