export type LogEntryDto = {
  id: number
  time: string
  level: string
  message: string
}

export type LogEntriesResponse = {
  uploadId: string
  originalName: string
  total: number
  limit: number
  offset: number
  search?: string
  entries: LogEntryDto[]
}
