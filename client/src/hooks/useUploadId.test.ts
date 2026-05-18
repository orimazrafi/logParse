import { describe, expect, it } from 'vitest'
import { isValidUploadId } from './useUploadId.ts'

describe('isValidUploadId', () => {
  it('accepts valid UUIDs', () => {
    expect(isValidUploadId('550e8400-e29b-41d4-a716-446655440000')).toBe(
      true,
    )
  })

  it('rejects invalid values', () => {
    expect(isValidUploadId(undefined)).toBe(false)
    expect(isValidUploadId('')).toBe(false)
    expect(isValidUploadId('not-uuid')).toBe(false)
  })
})
