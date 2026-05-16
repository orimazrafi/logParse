export type UploadResponse = {
  id: string
  originalName: string
  storedName: string
  size: number
  mimetype: string
  lineCount: number
  /** True when file content matched a previous upload — lines come from existing DB rows */
  reused?: boolean
}
