/** Memoized row cells — skips re-render when entry reference is unchanged (e.g. on scroll). */
import { memo } from 'react'
import type { DisplayLogEntry } from './displayLogEntry.ts'
import styles from './logEntryCells.module.css'

const LEVEL_CLASS: Record<string, string> = {
  info: styles.levelInfo,
  warning: styles.levelWarning,
  error: styles.levelError,
  debug: styles.levelDebug,
}

type Props = {
  entry: DisplayLogEntry
}

function LogEntryRowInner({ entry }: Props) {
  const levelClass =
    LEVEL_CLASS[entry.level.toLowerCase()] ?? styles.levelDebug

  return (
    <>
      <div className={styles.colTime} role="cell">
        {entry.timeFormatted}
      </div>
      <div role="cell">
        <span className={`${styles.levelBadge} ${levelClass}`}>
          {entry.level}
        </span>
      </div>
      <div className={styles.colMessage} role="cell">
        {entry.messageContent}
      </div>
    </>
  )
}

export const LogEntryRow = memo(LogEntryRowInner)
