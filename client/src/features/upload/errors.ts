import { ApiError } from '../../api/http.ts'

/** Normalizes unknown errors (ApiError, Error, network) to a display string. */
export function getUploadErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Network error'
}
