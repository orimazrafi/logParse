import { useState } from 'react'
import { FileUpload } from './components/FileUpload'
import { LogEntriesTable } from './components/LogEntriesTable'
import './App.css'

function App() {
  const [viewUploadId, setViewUploadId] = useState<string | null>(null)

  return (
    <main id="app">
      <FileUpload onUploadSuccess={(id) => setViewUploadId(id)} />
      {viewUploadId && <LogEntriesTable uploadId={viewUploadId} />}
    </main>
  )
}

export default App
