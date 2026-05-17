/** Pure highlight builder for log message cells (no React hooks). */
import type { ReactNode } from 'react'
import styles from './logEntryCells.module.css'

const MAX_SCAN_LENGTH = 2_000
const MAX_MATCHES = 20

export function buildHighlightedMessage(
  message: string,
  query: string,
): ReactNode {
  const trimmed = query.trim()
  if (!trimmed) return message

  const scanLength = Math.min(message.length, MAX_SCAN_LENGTH)
  const slice = message.slice(0, scanLength)
  const lowerMessage = slice.toLowerCase()
  const lowerQuery = trimmed.toLowerCase()

  const parts: ReactNode[] = []
  let cursor = 0
  let matchCount = 0
  let matchIndex = lowerMessage.indexOf(lowerQuery, cursor)

  while (matchIndex !== -1 && matchCount < MAX_MATCHES) {
    if (matchIndex > cursor) {
      parts.push(slice.slice(cursor, matchIndex))
    }
    parts.push(
      <mark key={matchIndex} className={styles.searchHighlight}>
        {slice.slice(matchIndex, matchIndex + trimmed.length)}
      </mark>,
    )
    cursor = matchIndex + trimmed.length
    matchCount += 1
    matchIndex = lowerMessage.indexOf(lowerQuery, cursor)
  }

  if (cursor < slice.length) {
    parts.push(slice.slice(cursor))
  }
  if (scanLength < message.length) {
    parts.push('…')
  }

  return parts.length > 0 ? parts : message
}
