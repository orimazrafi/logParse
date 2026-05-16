/**
 * SHA-256 of file bytes (streamed) for content-hash deduplication.
 * Same bytes → same hash → skip re-ingest in processLogUpload.
 */
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'

/**
 * Computes SHA-256 hex digest of a file by streaming chunks from disk.
 * Does not load the whole file into memory (important for large logs).
 */
export async function hashFile(filePath: string): Promise<string> {
  // createReadStream is event-based; wrap it in a Promise so callers can await.
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256')
    const stream = createReadStream(filePath)

    // Each chunk is fed into the hasher as it arrives from disk.
    stream.on('data', (chunk) => hash.update(chunk))

    // All bytes read — finalize digest (64-char hex string).
    stream.on('end', () => resolve(hash.digest('hex')))

    // Read failure (missing file, permissions, etc.).
    stream.on('error', reject)
  })
}
