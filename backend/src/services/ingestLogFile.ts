import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import { INGEST_BATCH_SIZE } from '../config.js'
import { pool } from '../db/pool.js'
import { insertLogBatch } from '../repositories/logEntries.js'
import { parseLogLine, type ParsedLogLine } from './parseLogLine.js'

function openLineStream(filePath: string) {
  const input = createReadStream(filePath, {
    highWaterMark: 64 * 1024,
  })

  return createInterface({ input, crlfDelay: Infinity })
}

export async function ingestLogFile(
  uploadId: string,
  filePath: string,
): Promise<number> {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const lines = openLineStream(filePath)
    let batch: ParsedLogLine[] = []
    let lineCount = 0

    for await (const line of lines) {
      const parsed = parseLogLine(line)
      if (!parsed) continue

      batch.push(parsed)

      if (batch.length >= INGEST_BATCH_SIZE) {
        await insertLogBatch(client, uploadId, batch)
        lineCount += batch.length
        batch = []
      }
    }

    if (batch.length > 0) {
      await insertLogBatch(client, uploadId, batch)
      lineCount += batch.length
    }

    await client.query('COMMIT')
    return lineCount
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
