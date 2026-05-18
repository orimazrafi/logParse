import { describe, expect, it } from 'vitest'
import { uploadKeys } from './keys.ts'

describe('uploadKeys', () => {
  it('builds stable entry keys per upload and search', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000'
    expect(uploadKeys.entries(id)).toEqual([
      'uploads',
      id,
      'entries',
      '',
    ])
    expect(uploadKeys.entries(id, 'error')).toEqual([
      'uploads',
      id,
      'entries',
      'error',
    ])
  })
})
