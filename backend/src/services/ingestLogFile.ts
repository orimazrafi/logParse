/**
 * Wraps ingestFile in a single Postgres transaction.
 * All log_entries batches commit together, or none do if parsing/insert fails.
 */
import { pool } from '../db/pool.js'
import { ingestFile } from './ingestPipeline.js'

/**
 * Streams filePath, inserts parsed lines into log_entries for uploadId.
 * Returns how many lines were ingested.
 */
export async function ingestLogFile(
  uploadId: string,
  filePath: string,
): Promise<number> {
  // One connection for the whole transaction (not the shared pool per query).
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // All insertLogBatch calls in ingestFile use this client → same transaction.
    const lineCount = await ingestFile(client, uploadId, filePath)

    await client.query('COMMIT')
    return lineCount
  } catch (err) {
    // Undo any partial batches so we never leave half a file in log_entries.
    await client.query('ROLLBACK')
    throw err
  } finally {
    // Always return the connection to the pool (success or failure).
    client.release()
  }
}
