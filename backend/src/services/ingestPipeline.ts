/**
 * Stream a log file line-by-line, parse, and batch-insert into log_entries.
 * Uses a transaction-scoped PoolClient passed from ingestLogFile.
 */
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import type { PoolClient } from 'pg'
import { INGEST_BATCH_SIZE } from '../config.js'
import { insertLogBatch } from '../repositories/logEntries.js'
import { parseLogLine, type ParsedLogLine } from '../lib/parseLogLine.js'

type IngestState = {
  lineCount: number
  batch: ParsedLogLine[]
}

/** Opens a chunked readline stream over a log file (does not load whole file). */
function openLineStream(filePath: string) {
  const input = createReadStream(filePath, {
    highWaterMark: 64 * 1024,
  })

  return createInterface({ input, crlfDelay: Infinity })
}

/** Inserts one batch; returns how many rows were written (0 when empty). */
async function flushBatch(
  client: PoolClient,
  uploadId: string,
  batch: ParsedLogLine[],
): Promise<number> {
  if (batch.length === 0) return 0
  await insertLogBatch(client, uploadId, batch)
  return batch.length
}

/**
 * Parses one raw line, appends to the pending batch, and flushes when full.
 * Returns updated line count and batch (empty after a flush).
 */
async function processLine(
  line: string,
  state: IngestState,
  client: PoolClient,
  uploadId: string,
): Promise<IngestState> {
  const parsed = parseLogLine(line)
  if (!parsed) return state

  const batch = [...state.batch, parsed]
  if (batch.length < INGEST_BATCH_SIZE) {
    return { ...state, batch }
  }

  const flushed = await flushBatch(client, uploadId, batch)
  return {
    lineCount: state.lineCount + flushed,
    batch: [],
  }
}

/** Streams file lines, parses, and batch-inserts until EOF; returns total line count. */
export async function ingestFile(
  client: PoolClient,
  uploadId: string,
  filePath: string,
): Promise<number> {
  const lines = openLineStream(filePath)
  let state: IngestState = { lineCount: 0, batch: [] }

  for await (const line of lines) {
    state = await processLine(line, state, client, uploadId)
  }

  const trailing = await flushBatch(client, uploadId, state.batch)
  return state.lineCount + trailing
}
