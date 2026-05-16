export type ParsedLogLine = {
  time: Date
  level: string
  message: string
}

const LINE_RE = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) \[(\w+)\] (.*)$/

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
