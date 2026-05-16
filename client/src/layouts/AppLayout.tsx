/** Shell with site header; child routes render in <Outlet />. */
import { Link, Outlet } from 'react-router-dom'
import styles from './AppLayout.module.css'

/** Site shell with header brand link and nested route outlet. */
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
