/**
 * Log line parsing — business rules for the expected log file format.
 * One line must look like: YYYY-MM-DD HH:mm:ss [LEVEL] message
 * Example: 2023-07-04 10:15:23 [INFO] User logged in
 */
import type { ParsedLogLine } from '../types/parsedLogLine.js'

export type { ParsedLogLine }

const LOG_LINE_PATTERN =
  /^(?<timestamp>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) \[(?<level>\w+)\] (?<message>.*)$/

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
