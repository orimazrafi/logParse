/**
 * Express application factory — receives wired dependencies from the container.
 */
import cors from 'cors'
import express, { type Express } from 'express'
import type { AppContainer } from './container.js'
import { createLogEntriesRouter } from './routes/logEntries.js'
import { createUploadsRouter } from './routes/uploads.js'
import { errorHandler } from './middleware/errorHandler.js'
import { checkDbConnection } from './db/pool.js'

export function createApp(container: AppContainer): Express {
  const app = express()

  app.use(cors())
  app.use(express.json())

  app.get('/api/health', async (_req, res, next) => {
    try {
      await checkDbConnection()
      res.json({ ok: true, service: 'logparse-backend', db: 'connected' })
    } catch (err) {
      next(err)
    }
  })

  // POST /api/uploads and GET /api/uploads/:id/entries share the prefix; split routers by concern.
  app.use('/api/uploads', createUploadsRouter(container.uploadService))
  
  // GET /api/uploads/:id/entries is mounted under /api/uploads.
  app.use(
    '/api/uploads',
    createLogEntriesRouter(container.logEntriesService),
  )

  app.use(errorHandler)

  return app
}
