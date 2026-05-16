import type { ReactNode } from 'react'

type Props = {
  message: string
  query: string
}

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
      <mark key={matchIndex} className="log-search-highlight">
        {message.slice(matchIndex, matchIndex + query.length)}
      </mark>,
    )
    cursor = matchIndex + query.length
    matchIndex = lowerMessage.indexOf(lowerQuery, cursor)
  }

  if (cursor < message.length) parts.push(message.slice(cursor))
  return parts.length > 0 ? parts : message
}
