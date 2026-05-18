/** Upload form: pick file, POST to API, show result or error. */
import { useState, type ChangeEvent } from 'react'
import { getUploadErrorMessage } from '../../features/upload/errors.ts'
import { useUploadMutation } from '../../features/upload/queries.ts'
import type { UploadResult } from '../../api/types.ts'
import styles from './FileUpload.module.css'

type Props = {
  onUploadSuccess?: (uploadId: string) => void
}

// function to display file sizes in a human-readable format for users.
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function FilePicker({
  selectedFile,
  onFileChange,
}: {
  selectedFile: File | null
  onFileChange: (file: File | null) => void
}) {
  function handleFileInputChange(event: ChangeEvent<HTMLInputElement>) {
    onFileChange(event.target.files?.[0] ?? null)
  }

  return (
    <>
      <label className={styles.label}>
        <span className={styles.labelText}>Choose file</span>
        <input
          type="file"
          name="file"
          accept=".log,.txt,text/plain"
          onChange={handleFileInputChange}
        />
      </label>
      {selectedFile && (
        <p className={styles.meta}>
          {selectedFile.name} ({formatBytes(selectedFile.size)})
        </p>
      )}
    </>
  )
}

function UploadButton({
  disabled,
  isPending,
  onSubmit,
}: {
  disabled: boolean
  isPending: boolean
  onSubmit: () => void
}) {
  return (
    <button
      type="button"
      className={styles.submit}
      disabled={disabled}
      onClick={onSubmit}
    >
      {isPending ? 'Uploading…' : 'Upload'}
    </button>
  )
}

function UploadResult({ result }: { result: UploadResult }) {
  return (
    <div className={styles.result} role="status">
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
  )
}

function UploadError({ message }: { message: string }) {
  return (
    <p className={styles.error} role="alert">
      {message}
    </p>
  )
}

export function FileUpload({ onUploadSuccess }: Props) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  function handleUploadMutationSuccess(result: UploadResult) {
    onUploadSuccess?.(result.id)
  }

  const upload = useUploadMutation({
    onSuccess: handleUploadMutationSuccess,
  })

  function handleFileChange(file: File | null) {
    setSelectedFile(file)
    upload.reset()
  }

  function handleUpload() {
    if (!selectedFile) return
    upload.mutate(selectedFile)
  }

  const result = upload.isSuccess ? upload.data : null

  return (
    <section className={styles.root}>
      <h1>Upload log file</h1>
      <FilePicker selectedFile={selectedFile} onFileChange={handleFileChange} />
      <UploadButton
        disabled={!selectedFile || upload.isPending}
        isPending={upload.isPending}
        onSubmit={handleUpload}
      />
      {result && <UploadResult result={result} />}
      {upload.isError && (
        <UploadError message={getUploadErrorMessage(upload.error)} />
      )}
    </section>
  )
}
