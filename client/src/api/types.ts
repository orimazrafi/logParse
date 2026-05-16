/** Shared API response shapes (mirrors backend JSON). */

export type UploadResult = {
  id: string
  originalName: string
  storedName: string
  size: number
  mimetype: string
  lineCount: number
  reused?: boolean
}

export type LogEntry = {
  id: number
  time: string
  level: string
  message: string
}

export type LogEntriesPage = {
  uploadId: string
  originalName: string
  total: number
  limit: number
  offset: number
  search?: string
  entries: LogEntry[]
}
