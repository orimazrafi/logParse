/**
 * Multer disk storage: writes to UPLOAD_DIR as `{uuid}{ext}`.
 * Only `.log` / `.txt`; size limit from config.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import multer, { type FileFilterCallback } from 'multer'
import type { Request } from 'express'
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE, UPLOAD_DIR } from '../config.js'

fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
  /** Writes uploaded files under UPLOAD_DIR. */
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR)
  },
  /** Names file `{uuid}{ext}`; stem becomes uploads.id. */
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const id = crypto.randomUUID() // becomes uploads.id and log_entries.upload_id
    cb(null, `${id}${ext}`)
  },
})

/** Rejects uploads whose extension is not in ALLOWED_EXTENSIONS. */
function fileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
) {
  const ext = path.extname(file.originalname).toLowerCase()
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    cb(
      new Error(
        `File type not allowed. Allowed: ${[...ALLOWED_EXTENSIONS].join(', ')}`,
      ),
    )
    return
  }
  cb(null, true)
}

export const LOG_FILE_FIELD = 'file'

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
})

export const parseLogFileUpload = upload.single(LOG_FILE_FIELD)
