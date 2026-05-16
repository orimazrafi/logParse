import styles from './FileUpload.module.css'

type Props = {
  selectedFile: File | null
  onFileChange: (file: File | null) => void
}

/** Human-readable file size (B / KB / MB). */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** File input with selected name and size preview. */
export function FilePicker({ selectedFile, onFileChange }: Props) {
  return (
    <>
      <label className={styles.label}>
        <span className={styles.labelText}>Choose file</span>
        <input
          type="file"
          name="file"
          accept=".log,.txt,text/plain"
          onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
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
