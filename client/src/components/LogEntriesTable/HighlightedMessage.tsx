/** Wraps search term matches in <mark> for the message column. */
import type { ReactNode } from 'react'
import styles from './logEntryCells.module.css'

type Props = {
  message: string
  query: string
}

/** Renders message text with <mark> around case-insensitive query matches. */
export function HighlightedMessage({ message, query }: Props) {
  if (!query) return message

  const lowerMessage = message.toLowerCase()
  const lowerQuery = query.toLowerCase()
  const parts: ReactNode[] = []
  let cursor = 0
  let matchIndex = lowerMessage.indexOf(lowerQuery, cursor)

  while (matchIndex !== -1) {
    if (matchIndex > cursor) {
      parts.push(message.slice(cursor, matchIndex))
    }
    parts.push(
      <mark key={matchIndex} className={styles.searchHighlight}>
        {message.slice(matchIndex, matchIndex + query.length)}
      </mark>,
    )
    cursor = matchIndex + query.length
    matchIndex = lowerMessage.indexOf(lowerQuery, cursor)
  }

  if (cursor < message.length) parts.push(message.slice(cursor))
  return parts.length > 0 ? parts : message
}
