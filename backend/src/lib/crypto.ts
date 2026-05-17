/**
 * Generic cryptographic helpers (no upload/domain logic).
 */
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'

/** Streaming SHA-256 hex digest of a file on disk. */
export async function hashFile(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256')
    const stream = createReadStream(filePath)

    stream.on('data', (chunk) => hash.update(chunk))
    stream.on('end', () => resolve(hash.digest('hex')))
    stream.on('error', reject)
  })
}
