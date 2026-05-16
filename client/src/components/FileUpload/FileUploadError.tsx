import styles from './FileUpload.module.css'

type Props = {
  message: string
}

export function FileUploadError({ message }: Props) {
  return (
    <p className={styles.error} role="alert">
      {message}
    </p>
  )
}
