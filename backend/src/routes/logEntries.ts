/**
 * Log entry API routes — paginated fetch and message search for an upload.
 * GET /:uploadId/entries — mounted under /api/uploads
 */
import { Router } from 'express'
import type { LogEntriesService } from '../services/logEntries.js'

export function createLogEntriesRouter(
  logEntriesService: LogEntriesService,
): Router {
  const router = Router()

  router.get('/:uploadId/entries', async (req, res, next) => {
    try {
      const { uploadId } = req.params
      // Check if the upload ID is valid.
      const invalidId = logEntriesService.invalidUploadIdResponse(uploadId)
      if (invalidId) {
        res.status(invalidId.status).json({ error: invalidId.error })
        return
      }
      // Get the upload record.
      const upload = await logEntriesService.getUpload(uploadId)
      // Check if the upload is ready.
      const blocked = logEntriesService.uploadReadinessResponse(upload)
      if (blocked) {
        res.status(blocked.status).json({ error: blocked.error })
        return
      }
      // Parse the query parameters.
      const query = logEntriesService.parseQuery(req.query)
      const body = await logEntriesService.buildPage(uploadId, upload!, query)

      res.json(body)
    } catch (err) {
      next(err)
    }
  })

  return router
}
