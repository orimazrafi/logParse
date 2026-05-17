/** Routes: / upload, /uploads/:uploadId log viewer (search/fullscreen in query string). */
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout.tsx'
import { HomePage } from './pages/Home/HomePage.tsx'
import { ViewPage } from './pages/View/ViewPage.tsx'

/** Root router: / upload, /uploads/:uploadId viewer. */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/uploads/:uploadId" element={<ViewPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
