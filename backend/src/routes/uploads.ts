/**
 * Upload API routes — file upload and ingest orchestration.
 * POST / — multipart upload → disk → hash → ingest or reuse by content hash
 */
import { Router } from 'express'
import { LOG_FILE_FIELD, parseLogFileUpload } from '../middleware/upload.js'
import {
  markUploadFailed,
  missingFileError,
  processLogUpload,
  getFilename,
} from '../services/upload.js'

const router = Router()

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
    if (fileName) await markUploadFailed(fileName, err)
    next(err)
  }
})

export default router
