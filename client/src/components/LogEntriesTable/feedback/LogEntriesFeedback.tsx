import { getUploadErrorMessage } from '../../../lib/query.ts'

type Props = {
  isLoading: boolean
  isFetching: boolean
  isFetchingNextPage: boolean
  error: unknown
  isEmpty: boolean
  searchQuery: string
}

export function LogEntriesFeedback({
  isLoading,
  isFetching,
  isFetchingNextPage,
  error,
  isEmpty,
  searchQuery,
}: Props) {
  if (isLoading || (isFetching && !isFetchingNextPage)) {
    return <p className="log-entries-status">Loading…</p>
  }

  if (error) {
    return (
      <p className="log-entries-error" role="alert">
        {getUploadErrorMessage(error)}
      </p>
    )
  }

  if (isEmpty) {
    return (
      <p className="log-entries-status">
        {searchQuery
          ? `No lines matching "${searchQuery}".`
          : 'No log lines found for this file.'}
      </p>
    )
  }

  return null
}
