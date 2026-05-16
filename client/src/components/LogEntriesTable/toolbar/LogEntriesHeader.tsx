import styles from '../LogEntriesTable.module.css'

type Props = {
  originalName: string
  total: number
  loadedCount: number
  searchQuery: string
}

/** Title and counts (total / loaded / search). */
export function LogEntriesHeader({
  originalName,
  total,
  loadedCount,
  searchQuery,
}: Props) {
  return (
    <div className={styles.header}>
      <h2>Log entries</h2>
      {originalName && (
        <p className={styles.meta}>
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
