import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import type { PoolClient } from 'pg'
import { INGEST_BATCH_SIZE } from '../config.js'
import { insertLogBatch } from '../repositories/logEntries.js'
import { parseLogLine, type ParsedLogLine } from './parseLogLine.js'

function openLineStream(filePath: string) {
  const input = createReadStream(filePath, {
    // Read ~64 KB at a time from disk instead of loading the whole file
    highWaterMark: 64 * 1024,
  })

  // Split the byte stream into lines; handles \n and Windows \r\n
  return createInterface({ input, crlfDelay: Infinity })
}

// Step 1: yield one raw line at a time from the file on disk
async function* streamLines(filePath: string): AsyncGenerator<string> {
  const lines = openLineStream(filePath)
  yield* lines
}

// Step 2: parse each line; skip blanks and lines that don't match the log format
async function* parseLines(
  lines: AsyncIterable<string>,
): AsyncGenerator<ParsedLogLine> {
  for await (const line of lines) {
    const parsed = parseLogLine(line)
    if (parsed) yield parsed
  }
}

// Step 3: group items into fixed-size arrays for batch INSERT
async function* batchAsync<T>(
  items: AsyncIterable<T>,
  size: number,
): AsyncGenerator<T[]> {
  let batch: T[] = []

  for await (const item of items) {
    batch.push(item)

    if (batch.length >= size) {
      yield batch
      batch = [] // start a fresh batch for the next chunk
    }
  }

  // File may end with fewer rows than INGEST_BATCH_SIZE
  if (batch.length > 0) yield batch
}

// Step 4: write each batch to Postgres (only place with DB side effects)
async function persistBatches(
  client: PoolClient,
  uploadId: string,
  batches: AsyncIterable<ParsedLogLine[]>,
): Promise<number> {
  let lineCount = 0

  for await (const batch of batches) {
    await insertLogBatch(client, uploadId, batch)
    lineCount += batch.length
  }

  return lineCount
}

// Wires stream → parse → batch; persist() runs the pipeline inside a transaction
export function createIngestPipeline(filePath: string) {
  const parsed = parseLines(streamLines(filePath))
  const batched = batchAsync(parsed, INGEST_BATCH_SIZE)

  return {
    batches: batched, // exposed for testing or future streaming consumers
    persist: (client: PoolClient, uploadId: string) =>
      persistBatches(client, uploadId, batched),
  }
}
