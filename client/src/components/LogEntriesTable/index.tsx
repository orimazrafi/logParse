/**
 * Log viewer shell: toolbar + virtualized body (split for search perf).
 */
import { useFullscreenParam } from '../../hooks/useDebouncedSearchParam.ts'
import { LogEntriesBody } from './LogEntriesBody.tsx'
import { LogEntriesToolbar } from './LogEntriesToolbar.tsx'
import styles from './LogEntriesTable.module.css'

export function LogEntriesTable() {
  const { fullscreen } = useFullscreenParam()
  const rootClassName = fullscreen
    ? `${styles.root} ${styles.fullscreen}`
    : styles.root

  return (
    <section className={rootClassName}>
      <LogEntriesToolbar />
      <LogEntriesBody />
    </section>
  )
}
