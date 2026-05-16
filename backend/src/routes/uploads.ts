import path from 'node:path'
import { Router } from 'express'
import { LOG_FILE_FIELD, parseLogFileUpload } from '../middleware/upload.js'
import { ingestLogFile } from '../services/ingestLogFile.js'
import {
  completeUpload,
  createUpload,
  failUpload,
} from '../repositories/uploads.js'
import type { UploadResponse } from '../types/upload.js'

const router = Router()

router.post('/', parseLogFileUpload, async (req, res, next) => {
  const uploadId = req.file
    ? path.parse(req.file.filename).name
    : null

  try {
    if (!req.file || !uploadId) {
      res.status(400).json({
        error: `No file provided. Use form field name "${LOG_FILE_FIELD}".`,
      })
      return
    }

    await createUpload({
      id: uploadId,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      storagePath: req.file.path,
      byteSize: req.file.size,
    })

    const lineCount = await ingestLogFile(uploadId, req.file.path)
    await completeUpload(uploadId, lineCount)

    const body: UploadResponse = {
      id: uploadId,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      lineCount,
    }

    res.status(201).json(body)
  } catch (err) {
    if (uploadId) {
      const message = err instanceof Error ? err.message : 'Ingest failed'
      await failUpload(uploadId, message).catch(() => {})
    }
    next(err)
  }
})

export default router
