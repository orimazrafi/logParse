import { useRef, useState } from 'react'
import {
  getUploadErrorMessage,
  useUploadMutation,
} from '../lib/query.ts'
import './FileUpload.css'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

type Props = {
  onUploadSuccess?: (uploadId: string) => void
}

export function FileUpload({ onUploadSuccess }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const upload = useUploadMutation({
    onSuccess: (result) => onUploadSuccess?.(result.id),
  })

  function handleUpload() {
    if (!selectedFile) return
    upload.mutate(selectedFile)
  }

  const result = upload.isSuccess ? upload.data : null

  return (
    <section className="file-upload">
      <h1>Upload log file</h1>

      <label className="file-upload-label">
        <span className="file-upload-label-text">Choose file</span>
        <input
          ref={inputRef}
          type="file"
          name="file"
          accept=".log,.txt,text/plain"
          onChange={(e) => {
            setSelectedFile(e.target.files?.[0] ?? null)
            upload.reset()
          }}
        />
      </label>

      {selectedFile && (
        <p className="file-upload-meta">
          {selectedFile.name} ({formatBytes(selectedFile.size)})
        </p>
      )}

      <button
        type="button"
        className="file-upload-submit"
        disabled={!selectedFile || upload.isPending}
        onClick={handleUpload}
      >
        {upload.isPending ? 'Uploading…' : 'Upload'}
      </button>

      {result && (
        <div className="file-upload-result" role="status">
          <p>
            {result.reused
              ? 'Same file as before — showing existing data from the database'
              : 'Uploaded successfully'}
          </p>
          <ul>
            <li>
              <strong>ID:</strong> {result.id}
            </li>
            <li>
              <strong>Name:</strong> {result.originalName}
            </li>
            <li>
              <strong>Size:</strong> {formatBytes(result.size)}
            </li>
            <li>
              <strong>Lines:</strong> {result.lineCount.toLocaleString()}
            </li>
          </ul>
        </div>
      )}

      {upload.isError && (
        <p className="file-upload-error" role="alert">
          {getUploadErrorMessage(upload.error)}
        </p>
      )}
    </section>
  )
}
