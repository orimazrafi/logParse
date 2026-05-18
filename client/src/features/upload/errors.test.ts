import { describe, expect, it } from 'vitest'
import { ApiError } from '../../api/http.ts'
import { getUploadErrorMessage } from './errors.ts'

describe('getUploadErrorMessage', () => {
  it('returns ApiError message', () => {
    expect(getUploadErrorMessage(new ApiError('Bad request', 400))).toBe(
      'Bad request',
    )
  })

  it('returns Error message', () => {
    expect(getUploadErrorMessage(new Error('boom'))).toBe('boom')
  })

  it('returns network fallback for unknown values', () => {
    expect(getUploadErrorMessage('oops')).toBe('Network error')
  })
})
