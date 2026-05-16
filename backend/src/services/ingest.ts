/**
 * Stream a log file, parse lines, batch-insert into log_entries inside one transaction.
 */
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import type { PoolClient } from 'pg'
import { pool } from '../db/pool.js'
import { INGEST_BATCH_SIZE } from '../config.js'
import { insertLogBatch } from '../repositories/logEntries.js'
import { parseLogLine, type ParsedLogLine } from '../lib/parseLogLine.js'

type IngestState = {
  lineCount: number
  batch: ParsedLogLine[]
}

function openLineStream(filePath: string) {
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

async function ingestFile(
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

/**
 * Streams filePath, inserts parsed lines into log_entries for uploadId.
 * All batches commit together, or none do if parsing/insert fails.
 */
export async function ingestLogFile(
  uploadId: string,
  filePath: string,
): Promise<number> {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    const lineCount = await ingestFile(client, uploadId, filePath)
    await client.query('COMMIT')
    return lineCount
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
