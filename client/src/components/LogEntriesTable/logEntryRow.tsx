/** Domain-specific row renderer for the log entries virtual table. */
import type { LogEntry } from '../../api/types.ts'
import { HighlightedMessage } from './HighlightedMessage.tsx'
import styles from './logEntryCells.module.css'
import { LogEntryLevelBadge } from './LogEntryLevelBadge.tsx'

function formatLogEntryTime(entry: LogEntry): string {
  return new Date(entry.time).toLocaleString()
}

/** Renders one log entry as three grid cells (time, level, message). */
export function renderLogEntryRow(entry: LogEntry, searchQuery: string) {
  return (
    <>
      <div className={styles.colTime} role="cell">
        {formatLogEntryTime(entry)}
      </div>
      <div role="cell">
        <LogEntryLevelBadge level={entry.level} />
      </div>
      <div className={styles.colMessage} role="cell">
        <HighlightedMessage message={entry.message} query={searchQuery} />
      </div>
    </>
  )
}
