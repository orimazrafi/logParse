import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import multer from 'multer'
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE, UPLOAD_DIR } from '../config.js'

fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR)
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const id = crypto.randomUUID()
    cb(null, `${id}${ext}`)
  },
})

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase()
  if (ext && !ALLOWED_EXTENSIONS.has(ext)) {
    cb(new Error(`File type not allowed. Allowed: ${[...ALLOWED_EXTENSIONS].join(', ')}`))
    return
  }
  cb(null, true)
}

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
})
