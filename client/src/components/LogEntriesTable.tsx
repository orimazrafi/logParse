import { useCallback, useEffect, useState } from 'react'
import './LogEntriesTable.css'

const PAGE_SIZE = 100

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
  const [data, setData] = useState<LogEntriesResponse | null>(null)
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchEntries = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(offset),
      })
      const res = await fetch(
        `/api/uploads/${uploadId}/entries?${params.toString()}`,
      )
      const json = await res.json()

      if (!res.ok) {
        setError(json.error ?? `Failed to load entries (${res.status})`)
        setData(null)
        return
      }

      setData(json as LogEntriesResponse)
    } catch {
      setError('Network error while loading entries')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [uploadId, offset])

  useEffect(() => {
    setOffset(0)
  }, [uploadId])

  useEffect(() => {
    void fetchEntries()
  }, [fetchEntries])

  const total = data?.total ?? 0
  const pageStart = total === 0 ? 0 : offset + 1
  const pageEnd = Math.min(offset + PAGE_SIZE, total)
  const hasPrev = offset > 0
  const hasNext = data !== null && offset + PAGE_SIZE < total

  return (
    <section className="log-entries">
      <div className="log-entries-header">
        <h2>Log entries</h2>
        {data && (
          <p className="log-entries-meta">
            {data.originalName} · {total.toLocaleString()} lines
          </p>
        )}
      </div>

      {loading && <p className="log-entries-status">Loading…</p>}

      {error && (
        <p className="log-entries-error" role="alert">
          {error}
        </p>
      )}

      {data && data.entries.length > 0 && (
        <>
          <div className="log-entries-table-wrap">
            <table className="log-entries-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Level</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {data.entries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="col-time">{formatTime(entry.time)}</td>
                    <td className="col-level">
                      <span
                        className={`level-badge level-${entry.level.toLowerCase()}`}
                      >
                        {entry.level}
                      </span>
                    </td>
                    <td className="col-message">{entry.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="log-entries-pagination">
            <button
              type="button"
              disabled={!hasPrev || loading}
              onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
            >
              Previous
            </button>
            <span>
              {pageStart.toLocaleString()}–{pageEnd.toLocaleString()} of{' '}
              {total.toLocaleString()}
            </span>
            <button
              type="button"
              disabled={!hasNext || loading}
              onClick={() => setOffset((o) => o + PAGE_SIZE)}
            >
              Next
            </button>
          </div>
        </>
      )}

      {data && data.entries.length === 0 && !loading && (
        <p className="log-entries-status">No log lines found for this file.</p>
      )}
    </section>
  )
}
