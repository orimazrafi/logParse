/**
 * One line of log file text must look like:
 *   YYYY-MM-DD HH:mm:ss [LEVEL] rest of the message
 * Example: 2023-07-04 10:15:23 [INFO] User logged in
 */
export type ParsedLogLine = {
  time: Date
  level: string
  message: string
}

/**
 * Regex for the log line format above.
 * - timestamp: date + time before the brackets
 * - level: word inside [brackets], e.g. INFO, ERROR
 * - message: everything after the closing bracket
 */
const LOG_LINE_PATTERN =
  /^(?<timestamp>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) \[(?<level>\w+)\] (?<message>.*)$/

/** Turns "2023-07-04 10:15:23" into a Date (ISO-style local datetime). */
function parseTimestamp(timestamp: string): Date | null {
  const time = new Date(timestamp.replace(' ', 'T'))
  return Number.isNaN(time.getTime()) ? null : time
}

/**
 * Parses one log line into time, level, and message.
 * Returns null for blank lines or lines that do not match the expected format.
 */
export function parseLogLine(line: string): ParsedLogLine | null {
  const trimmed = line.trim()
  if (!trimmed) return null

  const match = LOG_LINE_PATTERN.exec(trimmed)
  if (!match?.groups) return null

  const { timestamp, level, message } = match.groups
  if (!timestamp || !level || message === undefined) return null

  const time = parseTimestamp(timestamp)
  if (!time) return null

  return { time, level, message }
}
