type Props = {
  message: string
}

export function FileUploadError({ message }: Props) {
  return (
    <p className="file-upload-error" role="alert">
      {message}
    </p>
  )
}
