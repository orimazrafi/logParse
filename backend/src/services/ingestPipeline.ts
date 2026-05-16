/**
 * Stream a log file line-by-line, parse, and batch-insert into log_entries.
 * Uses a transaction-scoped PoolClient passed from ingestLogFile.
 */
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import type { PoolClient } from 'pg'
import { INGEST_BATCH_SIZE } from '../config.js'
import { insertLogBatch } from '../repositories/logEntries.js'
import { parseLogLine, type ParsedLogLine } from './parseLogLine.js'

/** Opens a chunked readline stream over a log file (does not load whole file). */
function openLineStream(filePath: string) {
  // Read in chunks — never load the whole file into memory.
  const input = createReadStream(filePath, {
    highWaterMark: 64 * 1024,
  })

  return createInterface({ input, crlfDelay: Infinity })
}

async function flushBatch(
  client: PoolClient,
  uploadId: string,
  batch: ParsedLogLine[],
): Promise<number> {
  if (batch.length === 0) return 0
  await insertLogBatch(client, uploadId, batch)
  return batch.length
}

/** Streams file lines, parses, and batch-inserts until EOF; returns total line count. */
export async function ingestFile(
  client: PoolClient,
  uploadId: string,
  filePath: string,
): Promise<number> {
  const lines = openLineStream(filePath)
  let lineCount = 0
  let batch: ParsedLogLine[] = []

  for await (const line of lines) {
    const parsed = parseLogLine(line)
    if (!parsed) continue

    batch.push(parsed)

    if (batch.length >= INGEST_BATCH_SIZE) {
      lineCount += await flushBatch(client, uploadId, batch)
      batch = []
    }
  }

  lineCount += await flushBatch(client, uploadId, batch)
  return lineCount
}
