import { Link, Outlet } from 'react-router-dom'
import './AppLayout.css'

export function AppLayout() {
  return (
    <div id="app">
      <header className="app-header">
        <Link to="/" className="app-brand">
          logParse
        </Link>
      </header>
      <Outlet />
    </div>
  )
}
