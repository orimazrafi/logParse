/** Maps Multer and application errors to JSON { error } responses. */
import type { ErrorRequestHandler } from 'express'
import multer from 'multer'
import { HttpError } from '../errors/httpError.js'

const GENERIC_ERROR = 'Internal server error'

/**
 * Express error middleware: Multer size/type errors → 413/400;
 * HttpError → configured status; other errors → 500/503 without leaking details.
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

  if (err instanceof HttpError) {
    const message = err.expose ? err.message : GENERIC_ERROR
    res.status(err.status).json({ error: message })
    return
  }

  if (err instanceof Error) {
    const status = 'code' in err && err.code === 'ECONNREFUSED' ? 503 : 500
    if (status >= 500) {
      console.error(err)
    }
    const message =
      status === 503 ? 'Database unavailable' : GENERIC_ERROR
    res.status(status).json({ error: message })
    return
  }

  next(err)
}
