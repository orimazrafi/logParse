import type { InfiniteData } from '@tanstack/react-query'
import { useMemo, useRef } from 'react'
import type { LogEntriesPage } from '../api/types.ts'
import {
  enrichLogEntriesStable,
  type DisplayLogEntry,
} from '../lib/enrichLogEntries.ts'

export type { DisplayLogEntry }

function flattenPages(
  data: InfiniteData<LogEntriesPage> | undefined,
) {
  return data?.pages.flatMap((page) => page.entries) ?? []
}

/**
 * Turns infinite-query pages into table rows (with formatted time).
 *
 * Keeps a ref Map between renders so enrichLogEntriesStable can reuse the same
 * row objects when you load more pages — see enrichLogEntries.ts for details.
 */
export function useEnrichedLogEntries(
  data: InfiniteData<LogEntriesPage> | undefined,
): DisplayLogEntry[] {
  const rowCacheRef = useRef(new Map<number, DisplayLogEntry>())

  return useMemo(() => {
    const apiRows = flattenPages(data)
    return enrichLogEntriesStable(apiRows, rowCacheRef.current)
  }, [data])
}
