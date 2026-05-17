/**
 * Stream a log file, parse lines, batch-insert into log_entries inside one transaction.
 */
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import type { Pool, PoolClient } from 'pg'
import type { LogEntriesRepository } from '../repositories/logEntries.js'
import type { LogLineParser } from './parser.js'
import type { ParsedLogLine } from '../types/parsedLogLine.js'

type IngestState = {
  lineCount: number
  batch: ParsedLogLine[]
}

export type IngestServiceDeps = {
  pool: Pool
  logEntries: LogEntriesRepository
  parser: LogLineParser
  batchSize: number
}

export class IngestService {
  constructor(private readonly deps: IngestServiceDeps) {}

  async ingestLogFile(uploadId: string, filePath: string): Promise<number> {
    const client = await this.deps.pool.connect()

    try {
      await client.query('BEGIN')
      const lineCount = await this.ingestFile(client, uploadId, filePath)
      await client.query('COMMIT')
      return lineCount
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  }

  private openLineStream(filePath: string) {
    const input = createReadStream(filePath, {
      highWaterMark: 64 * 1024,
    })

    return createInterface({ input, crlfDelay: Infinity })
  }

  private async flushBatch(
    client: PoolClient,
    uploadId: string,
    batch: ParsedLogLine[],
  ): Promise<number> {
    if (batch.length === 0) return 0
    await this.deps.logEntries.insertBatch(client, uploadId, batch)
    return batch.length
  }

  private async processLine(
    line: string,
    state: IngestState,
    client: PoolClient,
    uploadId: string,
  ): Promise<IngestState> {
    const parsed = this.deps.parser.parseLine(line)
    if (!parsed) return state

    const batch = [...state.batch, parsed]
    if (batch.length < this.deps.batchSize) {
      return { ...state, batch }
    }

    const flushed = await this.flushBatch(client, uploadId, batch)
    return {
      lineCount: state.lineCount + flushed,
      batch: [],
    }
  }

  private async ingestFile(
    client: PoolClient,
    uploadId: string,
    filePath: string,
  ): Promise<number> {
    const lines = this.openLineStream(filePath)
    let state: IngestState = { lineCount: 0, batch: [] }

    for await (const line of lines) {
      state = await this.processLine(line, state, client, uploadId)
    }

    const trailing = await this.flushBatch(client, uploadId, state.batch)
    return state.lineCount + trailing
  }
}
