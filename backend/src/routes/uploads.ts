import fs from 'node:fs/promises'
import path from 'node:path'
import { Router } from 'express'
import { LOG_FILE_FIELD, parseLogFileUpload } from '../middleware/upload.js'
import { ingestLogFile } from '../services/ingestLogFile.js'
import { hashFile } from '../services/fileHash.js'
import {
  countByUploadId,
  findByUploadId,
} from '../repositories/logEntries.js'
import {
  completeUpload,
  createUpload,
  failUpload,
  findDoneUploadByContentHash,
  getUploadById,
} from '../repositories/uploads.js'
import type { UploadResponse } from '../types/upload.js'
import type { LogEntriesResponse } from '../types/logEntry.js'

const router = Router()

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const DEFAULT_LIMIT = 100
const MAX_LIMIT = 500

router.get('/:uploadId/entries', async (req, res, next) => {
  try {
    const { uploadId } = req.params

    if (!UUID_RE.test(uploadId)) {
      res.status(400).json({ error: 'Invalid upload id' })
      return
    }

    const upload = await getUploadById(uploadId)
    if (!upload) {
      res.status(404).json({ error: 'Upload not found' })
      return
    }

    if (upload.status !== 'done') {
      res.status(409).json({
        error: `Upload is not ready (status: ${upload.status})`,
      })
      return
    }

    const limit = Math.min(
      MAX_LIMIT,
      Math.max(1, Number(req.query.limit) || DEFAULT_LIMIT),
    )
    const offset = Math.max(0, Number(req.query.offset) || 0)
    const search =
      typeof req.query.q === 'string' ? req.query.q.trim() : undefined

    const [entries, total] = await Promise.all([
      findByUploadId(uploadId, limit, offset, search),
      countByUploadId(uploadId, search),
    ])

    const body: LogEntriesResponse = {
      uploadId,
      originalName: upload.originalName,
      total,
      limit,
      offset,
      ...(search ? { search } : {}),
      entries,
    }

    res.json(body)
  } catch (err) {
    next(err)
  }
})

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

    const contentHash = await hashFile(req.file.path)
    const existing = await findDoneUploadByContentHash(contentHash)

    if (existing) {
      await fs.unlink(req.file.path).catch(() => {})

      const body: UploadResponse = {
        id: existing.id,
        originalName: existing.originalName,
        storedName: existing.storedName,
        size: existing.byteSize,
        mimetype: req.file.mimetype,
        lineCount: existing.lineCount,
        reused: true,
      }

      res.status(200).json(body)
      return
    }

    await createUpload({
      id: uploadId,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      storagePath: req.file.path,
      byteSize: req.file.size,
      contentHash,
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
      reused: false,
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
