type Props = {
  originalName: string
  total: number
  loadedCount: number
  searchQuery: string
}

export function LogEntriesHeader({
  originalName,
  total,
  loadedCount,
  searchQuery,
}: Props) {
  return (
    <div className="log-entries-header">
      <h2>Log entries</h2>
      {originalName && (
        <p className="log-entries-meta">
          {originalName} · {total.toLocaleString()}{' '}
          {searchQuery ? 'matching' : ''} lines
          {loadedCount > 0 && (
            <> · showing {loadedCount.toLocaleString()} loaded</>
          )}
        </p>
      )}
    </div>
  )
}
