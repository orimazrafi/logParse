/**
 * POST /api/uploads — validate file, SHA-256 dedupe, ingest new files.
 */
import { hashFile } from '../lib/fileHash.js'
import { deleteUploadedFile, getFilename } from '../lib/uploadFile.js'
import { ingestLogFile } from './ingest.js'
import {
  completeUpload,
  createUpload,
  failUpload,
  findDoneUploadByContentHash,
  type DoneUploadByHash,
} from '../repositories/uploads.js'
import type { UploadResponse } from '../types/upload.js'

export type { UploadInputError } from '../lib/uploadFile.js'
export { getFilename, missingFileError } from '../lib/uploadFile.js'

export type UploadResult = {
  status: 200 | 201
  body: UploadResponse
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

async function ingestNewUpload(
  fileName: string,
  file: Express.Multer.File,
  contentHash: string,
): Promise<UploadResponse> {
  await createUpload({
    id: fileName,
    originalName: file.originalname,
    storedName: file.filename,
    storagePath: file.path,
    byteSize: file.size,
    contentHash,
  })

  const lineCount = await ingestLogFile(fileName, file.path)
  await completeUpload(fileName, lineCount)

  return toNewResponse(fileName, file, lineCount)
}

export async function processLogUpload(
  file: Express.Multer.File,
): Promise<UploadResult> {
  const fileName = getFilename(file)
  const contentHash = await hashFile(file.path)
  const isExisting = await findDoneUploadByContentHash(contentHash)

  if (isExisting) {
    await deleteUploadedFile(file.path)
    return { status: 200, body: toReusedResponse(isExisting, file) }
  }

  const body = await ingestNewUpload(fileName, file, contentHash)
  return { status: 201, body }
}

export async function markUploadFailed(
  fileName: string,
  err: unknown,
): Promise<void> {
  const message = err instanceof Error ? err.message : 'Ingest failed'
  await failUpload(fileName, message).catch(() => {})
}
