/**
 * Upload API routes — file upload and ingest orchestration.
 * POST / — multipart upload → disk → hash → ingest or reuse by content hash
 */
import { Router } from 'express'
import { LOG_FILE_FIELD, parseLogFileUpload } from '../middleware/upload.js'
import type { UploadService } from '../services/upload.js'
import {
  getFilename,
  missingFileError,
} from '../services/uploadFile.js'

export function createUploadsRouter(uploadService: UploadService): Router {
  const router = Router()

  router.post('/', parseLogFileUpload, async (req, res, next) => {
    // Get the file name from the uploaded file.
    const fileName = req.file ? getFilename(req.file) : null

    try {
      const inputError = missingFileError(req.file, fileName, LOG_FILE_FIELD)
      if (inputError) {
        res.status(inputError.status).json({ error: inputError.error })
        return
      }
      // Process the log file upload.
      const result = await uploadService.processLogUpload(req.file!)
      res.status(result.status).json(result.body)
    } catch (err) {
      if (fileName) await uploadService.markUploadFailed(fileName, err)
      next(err)
    }
  })

  return router
}
