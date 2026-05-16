import path from 'node:path'
import { Router } from 'express'
import { uploadMiddleware } from '../middleware/upload.js'

const router = Router()

router.post('/', uploadMiddleware.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file provided. Use form field name "file".' })
    return
  }

  res.status(201).json({
    id: path.parse(req.file.filename).name,
    originalName: req.file.originalname,
    storedName: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
  })
})

export default router
