/** Shell with site header; child routes render in <Outlet />. */
import { memo } from 'react'
import { Link, Outlet } from 'react-router-dom'
import styles from './AppLayout.module.css'

/** Header brand link — separate from <Outlet /> so route content updates do not re-render it. */
const AppHeader = memo(function AppHeader() {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        logParse
      </Link>
    </header>
  )
})

/** Site shell with header brand link and nested route outlet. */
export function AppLayout() {
  return (
    <div id="app">
      <AppHeader />
      <Outlet />
    </div>
  )
}
