/**
 * POST /api/uploads — validate file, SHA-256 dedupe, ingest new files.
 */
import { HttpError } from '../errors/httpError.js'
import { isUniqueViolation } from '../lib/pgErrors.js'
import type { UploadsRepository, DoneUploadByHash } from '../repositories/uploads.js'
import type { UploadResponse } from '../types/upload.js'
import type { IngestService } from './ingest.js'

export type HashFileFn = (filePath: string) => Promise<string>
export type DeleteUploadedFileFn = (filePath: string) => Promise<void>
export type GetFilenameFn = (file: Express.Multer.File) => string

export type UploadResult = {
  status: 200 | 201
  body: UploadResponse
}

export type UploadServiceDeps = {
  uploads: UploadsRepository
  ingest: IngestService
  hashFile: HashFileFn
  deleteUploadedFile: DeleteUploadedFileFn
  getFilename: GetFilenameFn
}

export class UploadService {
  constructor(private readonly deps: UploadServiceDeps) {}

  async processLogUpload(file: Express.Multer.File): Promise<UploadResult> {
    const fileName = this.deps.getFilename(file)
    // Hash the file content to check if it already exists.
    const contentHash = await this.deps.hashFile(file.path)

    const existing = await this.deps.uploads.findDoneByContentHash(contentHash)
    if (existing) {
      await this.deps.deleteUploadedFile(file.path)
      return { status: 200, body: this.toReusedResponse(existing, file) }
    }

    try {
      // Ingest the new file.
      const body = await this.ingestNewUpload(fileName, file, contentHash)
      return { status: 201, body }
    } catch (err) {
      // If the file is already being processed, throw a 409 error.
      if (!isUniqueViolation(err)) throw err
      return this.handleContentHashConflict(contentHash, file)
    }
  }

  async markUploadFailed(fileName: string, err: unknown): Promise<void> {
    const message = err instanceof Error ? err.message : 'Ingest failed'
    await this.deps.uploads.fail(fileName, message).catch(() => {})
  }

  private async handleContentHashConflict(
    contentHash: string,
    file: Express.Multer.File,
  ): Promise<UploadResult> {
      
    await this.deps.deleteUploadedFile(file.path)

    const existing = await this.deps.uploads.findDoneByContentHash(contentHash)
    if (existing) {
      return { status: 200, body: this.toReusedResponse(existing, file) }
    }

    // Check if the file is already being processed.
    const processing =
      await this.deps.uploads.findProcessingByContentHash(contentHash)
    if (processing) {
      throw new HttpError(
        409,
        'This file is already being processed. Try again shortly.',
      )
    }

    throw new HttpError(
      409,
      'Could not start upload for this file. Try again shortly.',
    )
  }

  private toReusedResponse(
    existing: DoneUploadByHash,
    file: Express.Multer.File,
  ): UploadResponse {
    return {
      id: existing.id,
      originalName: existing.originalName,
      storedName: existing.storedName,
      size: existing.byteSize,
      mimetype: file.mimetype,
      lineCount: existing.lineCount,
      reused: true,
    }
  }

  private toNewResponse(
    fileName: string,
    file: Express.Multer.File,
    lineCount: number,
  ): UploadResponse {
    return {
      id: fileName,
      originalName: file.originalname,
      storedName: file.filename,
      size: file.size,
      mimetype: file.mimetype,
      lineCount,
      reused: false,
    }
  }

  private async ingestNewUpload(
    fileName: string,
    file: Express.Multer.File,
    contentHash: string,
  ): Promise<UploadResponse> {
    await this.deps.uploads.create({
      id: fileName,
      originalName: file.originalname,
      storedName: file.filename,
      storagePath: file.path,
      byteSize: file.size,
      contentHash,
    })

    // Ingest the new file.
    const lineCount = await this.deps.ingest.ingestLogFile(fileName, file.path)
    // Complete the upload.
    await this.deps.uploads.complete(fileName, lineCount)

    return this.toNewResponse(fileName, file, lineCount)
  }
}
