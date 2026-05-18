import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isValidUploadId } from './uploadId.js'

describe('isValidUploadId', () => {
  it('accepts lowercase UUID', () => {
    assert.equal(
      isValidUploadId('550e8400-e29b-41d4-a716-446655440000'),
      true,
    )
  })

  it('accepts uppercase UUID', () => {
    assert.equal(
      isValidUploadId('550E8400-E29B-41D4-A716-446655440000'),
      true,
    )
  })

  it('rejects invalid strings', () => {
    assert.equal(isValidUploadId(''), false)
    assert.equal(isValidUploadId('not-a-uuid'), false)
    assert.equal(isValidUploadId('550e8400-e29b-41d4-a716'), false)
  })
})
