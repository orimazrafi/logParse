import type { LogEntry } from '../api/types.ts'

export type DisplayLogEntry = LogEntry & {
  timeFormatted: string
}

/** Adds formatted time for table rendering. */
export function enrichLogEntries(entries: LogEntry[]): DisplayLogEntry[] {
  return entries.map((entry) => ({
    ...entry,
    timeFormatted: new Date(entry.time).toLocaleString(),
  }))
}
