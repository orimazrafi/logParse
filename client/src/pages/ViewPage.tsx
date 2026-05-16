/** Log viewer route; validates uploadId before mounting the table. */
import { Link, useParams } from 'react-router-dom'
import { LogEntriesTable } from '../components/LogEntriesTable/LogEntriesTable.tsx'
import styles from './ViewPage.module.css'

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function ViewPage() {
  const { uploadId } = useParams<{ uploadId: string }>()

  if (!uploadId || !UUID_RE.test(uploadId)) {
    return (
      <section className={`${styles.page} ${styles.invalid}`}>
        <p>Invalid upload link.</p>
        <Link to="/">Back to upload</Link>
      </section>
    )
  }

  return (
    <section className={styles.page}>
      <LogEntriesTable uploadId={uploadId} />
    </section>
  )
}
