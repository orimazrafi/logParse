/** Memoized row cells — skips re-render when entry reference is unchanged (e.g. on scroll). */
import { memo } from 'react'
import type { DisplayLogEntry } from './displayLogEntry.ts'
import styles from './logEntryCells.module.css'
import { LogEntryLevelBadge } from './LogEntryLevelBadge.tsx'

type Props = {
  entry: DisplayLogEntry
}

function LogEntryRowInner({ entry }: Props) {
  return (
    <>
      <div className={styles.colTime} role="cell">
        {entry.timeFormatted}
      </div>
      <div role="cell">
        <LogEntryLevelBadge level={entry.level} />
      </div>
      <div className={styles.colMessage} role="cell">
        {entry.messageContent}
      </div>
    </>
  )
}

export const LogEntryRow = memo(LogEntryRowInner)
