import { pool } from '../db/pool.js'
import { createIngestPipeline } from './ingestPipeline.js'

export async function ingestLogFile(
  uploadId: string,
  filePath: string,
): Promise<number> {
  const client = await pool.connect()
  const pipeline = createIngestPipeline(filePath)

  try {
    // All batches succeed or none are committed
    await client.query('BEGIN')
    const lineCount = await pipeline.persist(client, uploadId)
    await client.query('COMMIT')
    return lineCount
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
