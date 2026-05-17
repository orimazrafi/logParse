/**
 * Generic filesystem helpers (no upload/domain logic).
 */
import fs from 'node:fs'
import { UPLOAD_DIR } from '../config.js'

/** Creates the upload directory if missing (called once at startup). */
export function ensureUploadDir(): void {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
}
