/**
 * Main log viewer: toolbar (search/fullscreen) + virtualized table content.
 */
import { useFullscreenParam } from '../../hooks/useDebouncedSearchParam.ts'
import { LogEntriesTableContent } from './LogEntriesTableContent.tsx'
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
      <LogEntriesTableContent uploadId={uploadId} />
    </section>
  )
}
