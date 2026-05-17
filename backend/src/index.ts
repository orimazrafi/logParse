/** Express API entry: health check, upload routes, global error handler. */
import cors from 'cors'
import express from 'express'
import logEntriesRouter from './routes/logEntries.js'
import uploadsRouter from './routes/uploads.js'
import { errorHandler } from './middleware/errorHandler.js'
import { checkDbConnection } from './db/pool.js'
import { ensureSchema } from './db/schema.js'
import { ensureUploadDir } from './lib/fs.js'

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json())

/** Returns ok when Postgres responds to SELECT 1. */
app.get('/api/health', async (_req, res, next) => {
  try {
    await checkDbConnection()
    res.json({ ok: true, service: 'logparse-backend', db: 'connected' })
  } catch (err) {
    next(err)
  }
})

app.use('/api/uploads', uploadsRouter)
app.use('/api/uploads', logEntriesRouter)

app.use(errorHandler)

/** Ensures schema, checks DB, then listens for HTTP requests. */
async function start() {
  // Apply schema.sql before accepting traffic (idempotent CREATE/ALTER).
  ensureUploadDir()
  await ensureSchema()
  await checkDbConnection()

  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`)
  })
}

start().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
