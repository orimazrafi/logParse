/**
 * POST /api/uploads workflow: validate file, SHA-256 dedupe, ingest new files.
 * Returns HTTP status + JSON body; does not touch Express req/res.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { hashFile } from './fileHash.js'
import { ingestLogFile } from './ingestLogFile.js'
import {
  completeUpload,
  createUpload,
  failUpload,
  findDoneUploadByContentHash,
  type DoneUploadByHash,
} from '../repositories/uploads.js'
import type { UploadResponse } from '../types/upload.js'

export type UploadInputError = {
  status: 400
  error: string
}

export type UploadResult = {
  status: 200 | 201
  body: UploadResponse
}

/** Multer stores files as `{uuid}.log`; DB primary key is that uuid. */
export function uploadIdFromFile(file: Express.Multer.File): string {
  return path.parse(file.filename).name
}

export function missingFileError(
  file: Express.Multer.File | undefined,
  uploadId: string | null,
  fieldName: string,
): UploadInputError | null {
  if (!file || !uploadId) {
    return {
      status: 400,
      error: `No file provided. Use form field name "${fieldName}".`,
    }
  }

  return null
}

function toReusedResponse(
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

function toNewResponse(
  uploadId: string,
  file: Express.Multer.File,
  lineCount: number,
): UploadResponse {
  return {
    id: uploadId,
    originalName: file.originalname,
    storedName: file.filename,
    size: file.size,
    mimetype: file.mimetype,
    lineCount,
    reused: false,
  }
}

async function ingestNewUpload(
  uploadId: string,
  file: Express.Multer.File,
  contentHash: string,
): Promise<UploadResponse> {
  await createUpload({
    id: uploadId,
    originalName: file.originalname,
    storedName: file.filename,
    storagePath: file.path,
    byteSize: file.size,
    contentHash,
  })

  const lineCount = await ingestLogFile(uploadId, file.path)
  await completeUpload(uploadId, lineCount)

  return toNewResponse(uploadId, file, lineCount)
}

export async function processLogUpload(
  file: Express.Multer.File,
): Promise<UploadResult> {
  const uploadId = uploadIdFromFile(file)
  const contentHash = await hashFile(file.path)
  const existing = await findDoneUploadByContentHash(contentHash)

  if (existing) {
    // Duplicate content: drop the just-uploaded disk file, point client at existing upload.
    await fs.unlink(file.path).catch(() => {})
    return { status: 200, body: toReusedResponse(existing, file) }
  }

  const body = await ingestNewUpload(uploadId, file, contentHash)
  return { status: 201, body }
}

export async function markUploadFailed(
  uploadId: string,
  err: unknown,
): Promise<void> {
  const message = err instanceof Error ? err.message : 'Ingest failed'
  await failUpload(uploadId, message).catch(() => {})
}
