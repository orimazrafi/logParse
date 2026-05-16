import styles from './FileUpload.module.css'

type Props = {
  message: string
}

/** Displays upload failure message from the API or network. */
export function FileUploadError({ message }: Props) {
  return (
    <p className={styles.error} role="alert">
      {message}
    </p>
  )
}
