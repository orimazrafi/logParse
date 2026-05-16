import { Link, Outlet } from 'react-router-dom'
import styles from './AppLayout.module.css'

export function AppLayout() {
  return (
    <div id="app">
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          logParse
        </Link>
      </header>
      <Outlet />
    </div>
  )
}
