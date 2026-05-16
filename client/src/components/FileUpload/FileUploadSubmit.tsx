import styles from './FileUpload.module.css'

type Props = {
  disabled: boolean
  isPending: boolean
  onSubmit: () => void
}

export function FileUploadSubmit({ disabled, isPending, onSubmit }: Props) {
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
