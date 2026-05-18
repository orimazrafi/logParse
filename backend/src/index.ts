/** Bootstrap: compose dependencies, create app, start HTTP server. */
import { createApp } from './app.js'
import { createContainer } from './container.js'
import { checkDbConnection } from './db/pool.js'
import { ensureSchema } from './db/schema.js'
import { ensureUploadDir } from './lib/fs.js'

const PORT = Number(process.env.PORT) || 3001

async function start(): Promise<void> {
  const container = createContainer()
  // This code initializes dependencies, ensures required resources exist, and starts the HTTP server.
  const app = createApp(container)
  // It also ensures the upload directory exists and the database schema is created.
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
