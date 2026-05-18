/**
 * Log line parsing — business rules for the expected log file format.
 */
import type { ParsedLogLine } from '../types/parsedLogLine.js'

export type { ParsedLogLine }

// Regular expression to match the log line format.
const LOG_LINE_PATTERN =
  /^(?<timestamp>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) \[(?<level>\w+)\] (?<message>.*)$/

function parseTimestamp(timestamp: string): Date | null {
  const time = new Date(timestamp.replace(' ', 'T'))
  return Number.isNaN(time.getTime()) ? null : time
}

export type LogLineParser = {
  parseLine(line: string): ParsedLogLine | null
}

/** Domain parser for log file lines. */
export class LogParser implements LogLineParser {
  parseLine(line: string): ParsedLogLine | null {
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
}
