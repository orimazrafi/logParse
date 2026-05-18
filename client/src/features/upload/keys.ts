/** React Query cache keys for upload-related data. */
export const uploadKeys = {
  all: ['uploads'] as const,
  entries: (uploadId: string, search = '') =>
    [...uploadKeys.all, uploadId, 'entries', search] as const,
}
