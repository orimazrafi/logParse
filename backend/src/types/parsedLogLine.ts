/** Parsed log line before persistence (domain shape from the log format). */
export type ParsedLogLine = {
  time: Date
  level: string
  message: string
}
