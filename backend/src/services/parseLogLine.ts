/** Expected line shape: `YYYY-MM-DD HH:mm:ss [LEVEL] message` */
export type ParsedLogLine = {
  time: Date
  level: string
  message: string
}

// e.g. "2023-07-04 10:15:23 [INFO] User logged in"
const LINE_RE = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) \[(\w+)\] (.*)$/

/**
 * Parses one log line into time, level, and message.
 * Returns null for blank lines or lines that do not match LINE_RE.
 */
export function parseLogLine(line: string): ParsedLogLine | null {
  const trimmed = line.trim()
  if (!trimmed) return null

  const match = LINE_RE.exec(trimmed)
  if (!match) return null

  const [, timeStr, level, message] = match
  const time = new Date(timeStr.replace(' ', 'T'))
  if (Number.isNaN(time.getTime())) return null

  return { time, level, message }
}
