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
      const upload = await logEntriesService.getUpload(req.params.uploadId)
      const notFound = logEntriesService.uploadNotFoundResponse(upload)

      if (notFound) {
        res.status(notFound.status).json({ error: notFound.error })
        return
      }

      const query = logEntriesService.parseQuery(req.query)
      const body = await logEntriesService.buildPage(
        req.params.uploadId,
        upload!,
        query,
      )

      res.json(body)
    } catch (err) {
      next(err)
    }
  })

  return router
}
