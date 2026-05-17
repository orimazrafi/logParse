/** View-model for virtualized log rows (precomputed display fields). */
import type { LogEntry } from '../../api/types.ts'

export type DisplayLogEntry = LogEntry & {
  timeFormatted: string
}

function formatLogTime(iso: string): string {
  return new Date(iso).toLocaleString()
}

/** Adds formatted time for table rendering. */
export function enrichLogEntries(entries: LogEntry[]): DisplayLogEntry[] {
  return entries.map((entry) => ({
    ...entry,
    timeFormatted: formatLogTime(entry.time),
  }))
}
