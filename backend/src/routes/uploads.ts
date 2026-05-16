/**
 * Upload API routes. Handlers stay thin; business logic lives in services/.
 * POST /  — upload + ingest (or dedupe by content hash)
 * GET /:uploadId/entries — paginated log lines, optional ?q= message search
 */
import { Router } from 'express'
import { LOG_FILE_FIELD, parseLogFileUpload } from '../middleware/upload.js'
import {
  buildLogEntriesPage,
  parseEntriesQuery,
  uploadAccessError,
} from '../services/logEntriesPage.js'
import {
  markUploadFailed,
  missingFileError,
  processLogUpload,
  uploadIdFromFile,
} from '../services/processLogUpload.js'
import { getUploadById } from '../repositories/uploads.js'

const router = Router()

/** Paginated entries for a completed upload. */
router.get('/:uploadId/entries', async (req, res, next) => {
  try {
    const upload = await getUploadById(req.params.uploadId)
    const denied = uploadAccessError(upload)

    if (denied) {
      res.status(denied.status).json({ error: denied.error })
      return
    }

    const body = await buildLogEntriesPage(
      req.params.uploadId,
      upload!,
      parseEntriesQuery(req.query),
    )

    res.json(body)
  } catch (err) {
    next(err)
  }
})

/** Multipart upload → disk → hash → ingest or reuse existing rows. */
router.post('/', parseLogFileUpload, async (req, res, next) => {
  const uploadId = req.file ? uploadIdFromFile(req.file) : null

  try {
    const inputError = missingFileError(req.file, uploadId, LOG_FILE_FIELD)
    if (inputError) {
      res.status(inputError.status).json({ error: inputError.error })
      return
    }

    const result = await processLogUpload(req.file!)
    res.status(result.status).json(result.body)
  } catch (err) {
    // Upload row may exist in "processing" if ingest failed mid-flight.
    if (uploadId) await markUploadFailed(uploadId, err)
    next(err)
  }
})

export default router
