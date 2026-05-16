/** Upload form: picks a file, POSTs to API, navigates on success via callback. */
import { useState } from 'react'
import {
  getUploadErrorMessage,
  useUploadMutation,
} from '../../lib/query.ts'
import { FilePicker } from './FilePicker.tsx'
import { FileUploadError } from './FileUploadError.tsx'
import { FileUploadResult } from './FileUploadResult.tsx'
import { FileUploadSubmit } from './FileUploadSubmit.tsx'
import styles from './FileUpload.module.css'

type Props = {
  onUploadSuccess?: (uploadId: string) => void
}

export function FileUpload({ onUploadSuccess }: Props) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const upload = useUploadMutation({
    onSuccess: (result) => onUploadSuccess?.(result.id),
  })

  /** Resets mutation state when user picks a different file. */
  function handleFileChange(file: File | null) {
    setSelectedFile(file)
    upload.reset()
  }

  /** Triggers POST /api/uploads for the selected file. */
  function handleUpload() {
    if (!selectedFile) return
    upload.mutate(selectedFile)
  }

  const result = upload.isSuccess ? upload.data : null

  return (
    <section className={styles.root}>
      <h1>Upload log file</h1>

      <FilePicker selectedFile={selectedFile} onFileChange={handleFileChange} />

      <FileUploadSubmit
        disabled={!selectedFile || upload.isPending}
        isPending={upload.isPending}
        onSubmit={handleUpload}
      />

      {result && <FileUploadResult result={result} />}

      {upload.isError && (
        <FileUploadError message={getUploadErrorMessage(upload.error)} />
      )}
    </section>
  )
}
