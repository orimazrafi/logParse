/** uploadId from /uploads/:uploadId — for components under the validated viewer route. */
import { useParams } from 'react-router-dom'

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isValidUploadId(id: string | undefined): id is string {
  return Boolean(id && UUID_RE.test(id))
}

/** Returns the route uploadId; throws if missing or not under /uploads/:uploadId. */
export function useUploadId(): string {
  const { uploadId } = useParams<{ uploadId: string }>()
  if (!isValidUploadId(uploadId)) {
    throw new Error(
      'useUploadId must be used under /uploads/:uploadId with a valid id',
    )
  }
  return uploadId
}
