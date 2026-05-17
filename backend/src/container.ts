/**
 * Composition root — wires repositories, services, and infrastructure dependencies.
 */
import { pool } from './db/pool.js'
import { INGEST_BATCH_SIZE } from './config.js'
import { hashFile } from './lib/crypto.js'
import { LogEntriesRepository } from './repositories/logEntries.js'
import { UploadsRepository } from './repositories/uploads.js'
import { IngestService } from './services/ingest.js'
import { LogEntriesService } from './services/logEntries.js'
import { LogParser } from './services/parser.js'
import { UploadService } from './services/upload.js'
import {
  deleteUploadedFile,
  getFilename,
} from './services/uploadFile.js'

export type AppContainer = {
  uploadsRepository: UploadsRepository
  logEntriesRepository: LogEntriesRepository
  uploadService: UploadService
  logEntriesService: LogEntriesService
  ingestService: IngestService
}

/** Creates the dependency graph for the application. */
export function createContainer(): AppContainer {
  const uploadsRepository = new UploadsRepository(pool)
  const logEntriesRepository = new LogEntriesRepository(pool)
  const parser = new LogParser()

  const ingestService = new IngestService({
    pool,
    logEntries: logEntriesRepository,
    parser,
    batchSize: INGEST_BATCH_SIZE,
  })

  const uploadService = new UploadService({
    uploads: uploadsRepository,
    ingest: ingestService,
    hashFile,
    deleteUploadedFile,
    getFilename,
  })

  const logEntriesService = new LogEntriesService({
    uploads: uploadsRepository,
    logEntries: logEntriesRepository,
  })

  return {
    uploadsRepository,
    logEntriesRepository,
    uploadService,
    logEntriesService,
    ingestService,
  }
}
