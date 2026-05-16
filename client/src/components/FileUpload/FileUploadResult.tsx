import type { UploadResult } from '../../api/types.ts'
import styles from './FileUpload.module.css'

type Props = {
  result: UploadResult
}

/** Human-readable file size (B / KB / MB). */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Summary after a successful upload (new or deduplicated). */
export function FileUploadResult({ result }: Props) {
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
