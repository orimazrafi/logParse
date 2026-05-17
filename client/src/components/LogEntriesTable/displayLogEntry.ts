/** View-model for virtualized log rows (precomputed display fields). */
import type { ReactNode } from 'react'
import type { LogEntry } from '../../api/types.ts'
import { buildHighlightedMessage } from './buildHighlightedMessage.tsx'

export type DisplayLogEntry = LogEntry & {
  timeFormatted: string
  messageContent: ReactNode
}

function formatLogTime(iso: string): string {
  return new Date(iso).toLocaleString()
}

/** Adds formatted time and highlighted message content for table rendering. */
export function enrichLogEntries(
  entries: LogEntry[],
  searchQuery: string,
): DisplayLogEntry[] {
  return entries.map((entry) => ({
    ...entry,
    timeFormatted: formatLogTime(entry.time),
    messageContent: buildHighlightedMessage(entry.message, searchQuery),
  }))
}
