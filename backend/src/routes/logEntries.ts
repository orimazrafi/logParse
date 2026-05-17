/**
 * Log entry API routes — paginated fetch and message search for an upload.
 * GET /:uploadId/entries — mounted under /api/uploads
 */
import { Router } from 'express'
import {
  buildLogEntriesPage,
  parseLogEntriesQuery,
  uploadNotFoundResponse,
} from '../services/logEntries.js'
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

    const query = parseLogEntriesQuery(req.query)
    const body = await buildLogEntriesPage(
      req.params.uploadId,
      upload!,
      query,
    )

    res.json(body)
  } catch (err) {
    next(err)
  }
})

export default router
