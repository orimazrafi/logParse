/**
 * Upload workflow helpers — multer file naming, validation, disk cleanup.
 */
import fs from 'node:fs/promises'
import path from 'node:path'

/** Upload id stored in DB: multer filename without extension (e.g. uuid from `uuid.log`). */
export function getFilename(file: Express.Multer.File): string {
  return path.parse(file.filename).name
}

export type UploadInputError = {
  status: 400
  error: string
}

/** Returns a 400 payload when the multipart file field is missing; otherwise null. */
export function missingFileError(
  file: Express.Multer.File | undefined,
  fileName: string | null,
  fieldName: string,
): UploadInputError | null {
  if (!file || !fileName) {
    return {
      status: 400,
      error: `No file provided. Use form field name "${fieldName}".`,
    }
  }

  return null
}

/** Deletes an uploaded file from disk; ignores errors if already gone. */
export async function deleteUploadedFile(filePath: string): Promise<void> {
  await fs.unlink(filePath).catch(() => {})
}
