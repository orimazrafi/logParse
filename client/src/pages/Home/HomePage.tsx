/** Landing page: upload a file, then navigate to /uploads/:id. */
import { useNavigate } from 'react-router-dom'
import { FileUpload } from '../../components/FileUpload/FileUpload.tsx'

/** Upload page; navigates to viewer on successful POST. */
export function HomePage() {
  const navigate = useNavigate()

  function handleUploadSuccess(uploadId: string) {
    navigate(`/uploads/${uploadId}`)
  }

  return <FileUpload onUploadSuccess={handleUploadSuccess} />
}
