import { useRef, useState } from 'react'
import './FileUpload.css'

type UploadResult = {
  id: string
  originalName: string
  storedName: string
  size: number
  mimetype: string
  lineCount: number
  reused?: boolean
}

type UploadState =
  | { status: 'idle' }
  | { status: 'uploading' }
  | { status: 'success'; result: UploadResult }
  | { status: 'error'; message: string }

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
  const [state, setState] = useState<UploadState>({ status: 'idle' })

  async function handleUpload() {
    if (!selectedFile) return

    setState({ status: 'uploading' })

    const formData = new FormData()
    formData.append('file', selectedFile)

    try {
      const res = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        setState({
          status: 'error',
          message: data.error ?? `Upload failed (${res.status})`,
        })
        return
      }

      const result = data as UploadResult
      setState({ status: 'success', result })
      onUploadSuccess?.(result.id)
    } catch {
      setState({ status: 'error', message: 'Network error during upload' })
    }
  }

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
            const file = e.target.files?.[0] ?? null
            setSelectedFile(file)
            setState({ status: 'idle' })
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
        disabled={!selectedFile || state.status === 'uploading'}
        onClick={handleUpload}
      >
        {state.status === 'uploading' ? 'Uploading…' : 'Upload'}
      </button>

      {state.status === 'success' && (
        <div className="file-upload-result" role="status">
          <p>
            {state.result.reused
              ? 'Same file as before — showing existing data from the database'
              : 'Uploaded successfully'}
          </p>
          <ul>
            <li>
              <strong>ID:</strong> {state.result.id}
            </li>
            <li>
              <strong>Name:</strong> {state.result.originalName}
            </li>
            <li>
              <strong>Size:</strong> {formatBytes(state.result.size)}
            </li>
            <li>
              <strong>Lines:</strong>{' '}
              {state.result.lineCount.toLocaleString()}
            </li>
          </ul>
        </div>
      )}

      {state.status === 'error' && (
        <p className="file-upload-error" role="alert">
          {state.message}
        </p>
      )}
    </section>
  )
}
