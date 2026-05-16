/** Maps Multer and generic errors to JSON { error } responses. */
import type { ErrorRequestHandler } from 'express'
import multer from 'multer'

/**
 * Express error middleware: Multer size/type errors → 413/400;
 * other Error → 500 (503 for ECONNREFUSED).
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: 'File exceeds maximum allowed size' })
      return
    }
    res.status(400).json({ error: err.message })
    return
  }

  if (err instanceof Error) {
    const status = 'code' in err && err.code === 'ECONNREFUSED' ? 503 : 500
    res.status(status).json({ error: err.message })
    return
  }

  next(err)
}
