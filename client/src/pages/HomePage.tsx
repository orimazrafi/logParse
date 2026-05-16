/** Landing page: upload a file, then navigate to /uploads/:id. */
import { useNavigate } from 'react-router-dom'
import { FileUpload } from '../components/FileUpload/FileUpload.tsx'

export function HomePage() {
  const navigate = useNavigate()

  return (
    <FileUpload
      onUploadSuccess={(uploadId) => navigate(`/uploads/${uploadId}`)}
    />
  )
}
