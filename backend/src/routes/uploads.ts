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
  uploadNotFoundResponse,
} from '../services/logEntriesPage.js'
import {
  markUploadFailed,
  missingFileError,
  processLogUpload,
  getFilename,
} from '../services/processLogUpload.js'
import { getUploadById } from '../repositories/uploads.js'

const router = Router()

/**
 * GET /:uploadId/entries — paginated log lines for a completed upload.
 * Query: limit, offset, optional q (message search).
 */
router.get('/:uploadId/entries', async (req, res, next) => {
  try {
    const upload = await getUploadById(req.params.uploadId)
    const notFound = uploadNotFoundResponse(upload)

    if (notFound) {
      res.status(notFound.status).json({ error: notFound.error })
      return
    }

    const entriesQuery = parseEntriesQuery(req.query)
    const body = await buildLogEntriesPage(
      req.params.uploadId,
      upload!,
      entriesQuery,
    )

    res.json(body)
  } catch (err) {
    next(err)
  }
})

/**
 * POST / — multipart upload → disk → hash → ingest or reuse by content hash.
 * On failure, marks upload failed if a row was created.
 */
router.post('/', parseLogFileUpload, async (req, res, next) => {
  const fileName = req.file ? getFilename(req.file) : null

  try {
    const inputError = missingFileError(req.file, fileName, LOG_FILE_FIELD)
    if (inputError) {
      res.status(inputError.status).json({ error: inputError.error })
      return
    }

    const result = await processLogUpload(req.file!)
    res.status(result.status).json(result.body)
  } catch (err) {
    // Upload row may exist in "processing" if ingest failed mid-flight.
    if (fileName) await markUploadFailed(fileName, err)
    next(err)
  }
})

export default router
