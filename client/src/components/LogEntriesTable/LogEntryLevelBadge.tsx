import { memo } from 'react'
import styles from './logEntryCells.module.css'

type Props = {
  level: string
}

const LEVEL_CLASS: Record<string, string> = {
  info: styles.levelInfo,
  warning: styles.levelWarning,
  error: styles.levelError,
  debug: styles.levelDebug,
}

/** Colored badge for log level (INFO, ERROR, etc.). */
export const LogEntryLevelBadge = memo(function LogEntryLevelBadge({
  level,
}: Props) {
  const levelClass = LEVEL_CLASS[level.toLowerCase()] ?? styles.levelDebug

  return (
    <span className={`${styles.levelBadge} ${levelClass}`}>{level}</span>
  )
})
