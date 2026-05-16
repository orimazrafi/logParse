import cors from 'cors'
import express from 'express'
import uploadsRouter from './routes/uploads.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()
const PORT = process.env.PORT ?? 3001

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'logparse-backend' })
})

app.use('/api/uploads', uploadsRouter)

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`)
})
