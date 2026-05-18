/**
 * Log viewer shell: toolbar + virtualized body (split for search perf).
 */
import { useFullscreenParam } from '../../hooks/useDebouncedSearchParam.ts'
import { LogEntriesBody } from './LogEntriesBody.tsx'
import { LogEntriesToolbar } from './LogEntriesToolbar.tsx'
import styles from './LogEntriesTable.module.css'

type Props = {
  uploadId: string
}

export function LogEntriesTable({ uploadId }: Props) {
  const { fullscreen } = useFullscreenParam()
  const rootClassName = fullscreen
    ? `${styles.root} ${styles.fullscreen}`
    : styles.root

  return (
    <section className={rootClassName}>
      <LogEntriesToolbar uploadId={uploadId} />
      <LogEntriesBody uploadId={uploadId} />
    </section>
  )
}
