import { getUploadErrorMessage } from '../../../lib/query.ts'
import styles from '../LogEntriesTable.module.css'

type Props = {
  isLoading: boolean
  isFetching: boolean
  isFetchingNextPage: boolean
  error: unknown
  isEmpty: boolean
  searchQuery: string
}

/** Loading, error, and empty states above the log table. */
export function LogEntriesFeedback({
  isLoading,
  isFetching,
  isFetchingNextPage,
  error,
  isEmpty,
  searchQuery,
}: Props) {
  if (isLoading || (isFetching && !isFetchingNextPage)) {
    return <p className={styles.status}>Loading…</p>
  }

  if (error) {
    return (
      <p className={styles.error} role="alert">
        {getUploadErrorMessage(error)}
      </p>
    )
  }

  if (isEmpty) {
    return (
      <p className={styles.status}>
        {searchQuery
          ? `No lines matching "${searchQuery}".`
          : 'No log lines found for this file.'}
      </p>
    )
  }

  return null
}
