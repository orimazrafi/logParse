import multer from 'multer'

export function errorHandler(err, _req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: 'File exceeds maximum allowed size' })
      return
    }
    res.status(400).json({ error: err.message })
    return
  }

  if (err) {
    res.status(400).json({ error: err.message })
    return
  }

  next()
}
