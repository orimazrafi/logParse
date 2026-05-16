/** Wraps ingestFile in a single DB transaction (all batches or none). */
import { pool } from '../db/pool.js'
import { ingestFile } from './ingestPipeline.js'

/** Runs ingestFile inside BEGIN/COMMIT; rolls back on any error. */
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
