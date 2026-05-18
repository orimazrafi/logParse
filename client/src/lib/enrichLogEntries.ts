import type { LogEntry } from '../api/types.ts'

/** What the table renders: API row + a pre-formatted time string. */
export type DisplayLogEntry = LogEntry & {
  timeFormatted: string
}

function formatLogTime(iso: string): string {
  return new Date(iso).toLocaleString()
}

function toDisplayEntry(entry: LogEntry): DisplayLogEntry {
  return {
    ...entry,
    timeFormatted: formatLogTime(entry.time),
  }
}

/** Same log line as before? (we only cache by id, so check the fields too.) */
function isUnchanged(cached: DisplayLogEntry, entry: LogEntry): boolean {
  return (
    cached.time === entry.time &&
    cached.level === entry.level &&
    cached.message === entry.message
  )
}

/** Remove map entries for rows that are no longer in the current list (e.g. new search). */
function dropRemovedRows(
  cache: Map<number, DisplayLogEntry>,
  entries: LogEntry[],
) {
  const currentIds = new Set(entries.map((entry) => entry.id))
  for (const id of cache.keys()) {
    if (!currentIds.has(id)) {
      cache.delete(id)
    }
  }
}

/** Adds formatted time for table rendering. Always creates new objects. */
export function enrichLogEntries(entries: LogEntry[]): DisplayLogEntry[] {
  return entries.map(toDisplayEntry)
}

/**
 * Adds formatted time, but reuses the same row object when nothing changed.
 *
 * Why this exists:
 * - When you scroll and load page 2, React Query returns a new array of rows.
 * - A plain `.map()` would create a new object for row 1, 2, 3… even if their
 *   data did not change.
 * - Table rows use `memo()` — they only skip re-render if props are the same
 *   object reference. New objects = every visible row re-renders.
 *
 * How it works:
 * - `cache` remembers the last DisplayLogEntry we built for each row id.
 * - For each row: if id is in cache and data matches → return that same object.
 * - Otherwise → build a new DisplayLogEntry and save it in the cache.
 *
 * `cache` is stored in useEnrichedLogEntries (useRef) so it persists across renders.
 */
export function enrichLogEntriesStable(
  entries: LogEntry[],
  cache: Map<number, DisplayLogEntry>,
): DisplayLogEntry[] {
  if (entries.length === 0) {
    cache.clear()
    return []
  }

  const displayRows: DisplayLogEntry[] = []

  for (const entry of entries) {
    const previous = cache.get(entry.id)

    if (previous && isUnchanged(previous, entry)) {
      displayRows.push(previous)
      continue
    }

    const fresh = toDisplayEntry(entry)
    cache.set(entry.id, fresh)
    displayRows.push(fresh)
  }

  dropRemovedRows(cache, entries)

  return displayRows
}
