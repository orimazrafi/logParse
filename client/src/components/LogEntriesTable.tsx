import { useVirtualizer } from '@tanstack/react-virtual'
import { useCallback, useEffect, useRef, useState } from 'react'
import './LogEntriesTable.css'

const PAGE_SIZE = 100
const ROW_ESTIMATE_PX = 48
const SCROLL_HEIGHT_PX = 520

export type LogEntry = {
  id: number
  time: string
  level: string
  message: string
}

type LogEntriesResponse = {
  uploadId: string
  originalName: string
  total: number
  limit: number
  offset: number
  entries: LogEntry[]
}

type Props = {
  uploadId: string
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString()
}

export function LogEntriesTable({ uploadId }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const [entries, setEntries] = useState<LogEntry[]>([])
  const [total, setTotal] = useState(0)
  const [originalName, setOriginalName] = useState('')
  const [loadingInitial, setLoadingInitial] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const hasMore = entries.length < total

  const fetchPage = useCallback(
    async (offset: number, append: boolean) => {
      if (append) {
        setLoadingMore(true)
      } else {
        setLoadingInitial(true)
        setEntries([])
      }
      setError(null)

      try {
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: String(offset),
        })
        const res = await fetch(
          `/api/uploads/${uploadId}/entries?${params.toString()}`,
        )
        const json = (await res.json()) as LogEntriesResponse & {
          error?: string
        }

        if (!res.ok) {
          setError(json.error ?? `Failed to load entries (${res.status})`)
          if (!append) setEntries([])
          return
        }

        setTotal(json.total)
        setOriginalName(json.originalName)
        setEntries((prev) =>
          append ? [...prev, ...json.entries] : json.entries,
        )
      } catch {
        setError('Network error while loading entries')
        if (!append) setEntries([])
      } finally {
        setLoadingInitial(false)
        setLoadingMore(false)
      }
    },
    [uploadId],
  )

  useEffect(() => {
    void fetchPage(0, false)
  }, [fetchPage])

  const loadMore = useCallback(() => {
    if (loadingInitial || loadingMore || !hasMore) return
    void fetchPage(entries.length, true)
  }, [entries.length, fetchPage, hasMore, loadingInitial, loadingMore])

  const rowVirtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_ESTIMATE_PX,
    overscan: 12,
  })

  useEffect(() => {
    const root = scrollRef.current
    const target = sentinelRef.current
    if (!root || !target || !hasMore) return

    const observer = new IntersectionObserver(
      (observed) => {
        if (observed[0]?.isIntersecting) loadMore()
      },
      { root, rootMargin: '240px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [hasMore, loadMore, entries.length])

  const virtualRows = rowVirtualizer.getVirtualItems()

  return (
    <section className="log-entries">
      <div className="log-entries-header">
        <h2>Log entries</h2>
        {originalName && (
          <p className="log-entries-meta">
            {originalName} · {total.toLocaleString()} lines
            {entries.length > 0 && (
              <> · showing {entries.length.toLocaleString()} loaded</>
            )}
          </p>
        )}
      </div>

      {loadingInitial && (
        <p className="log-entries-status">Loading…</p>
      )}

      {error && (
        <p className="log-entries-error" role="alert">
          {error}
        </p>
      )}

      {!loadingInitial && !error && entries.length === 0 && (
        <p className="log-entries-status">No log lines found for this file.</p>
      )}

      {entries.length > 0 && (
        <div className="log-entries-grid" role="table">
          <div className="log-entries-grid-header" role="row">
            <div role="columnheader">Time</div>
            <div role="columnheader">Level</div>
            <div role="columnheader">Message</div>
          </div>

          <div
            ref={scrollRef}
            className="log-entries-scroll"
            style={{ height: SCROLL_HEIGHT_PX }}
          >
            <div
              className="log-entries-scroll-inner"
              style={{ height: rowVirtualizer.getTotalSize() }}
            >
              {virtualRows.map((virtualRow) => {
                const entry = entries[virtualRow.index]
                return (
                  <div
                    key={entry.id}
                    data-index={virtualRow.index}
                    ref={rowVirtualizer.measureElement}
                    className="log-entries-grid-row"
                    role="row"
                    style={{
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                  >
                    <div className="col-time" role="cell">
                      {formatTime(entry.time)}
                    </div>
                    <div className="col-level" role="cell">
                      <span
                        className={`level-badge level-${entry.level.toLowerCase()}`}
                      >
                        {entry.level}
                      </span>
                    </div>
                    <div className="col-message" role="cell">
                      {entry.message}
                    </div>
                  </div>
                )
              })}
              <div
                ref={sentinelRef}
                className="log-entries-sentinel"
                style={{
                  transform: `translateY(${rowVirtualizer.getTotalSize()}px)`,
                }}
                aria-hidden
              />
            </div>
          </div>

          {loadingMore && (
            <p className="log-entries-status log-entries-loading-more">
              Loading more…
            </p>
          )}
          {!hasMore && entries.length > 0 && (
            <p className="log-entries-status log-entries-end">
              End of log
            </p>
          )}
        </div>
      )}
    </section>
  )
}
