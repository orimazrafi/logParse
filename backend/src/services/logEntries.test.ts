import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { LogEntriesService } from './logEntries.js'
import type { UploadRecord } from '../repositories/uploads.js'

function createService(): LogEntriesService {
  return new LogEntriesService({
    uploads: {} as never,
    logEntries: {} as never,
  })
}

function doneUpload(overrides: Partial<UploadRecord> = {}): UploadRecord {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    originalName: 'app.log',
    status: 'done',
    lineCount: 10,
    errorMessage: null,
    ...overrides,
  }
}

describe('LogEntriesService', () => {
  const service = createService()

  describe('parseQuery', () => {
    it('applies defaults and caps limit', () => {
      assert.deepEqual(service.parseQuery({}), {
        limit: 100,
        offset: 0,
      })
      assert.equal(service.parseQuery({ limit: '9999' }).limit, 500)
      assert.equal(service.parseQuery({ limit: '0' }).limit, 100)
    })

    it('includes search when q is non-empty', () => {
      assert.deepEqual(service.parseQuery({ q: '  error ' }), {
        limit: 100,
        offset: 0,
        search: 'error',
      })
    })
  })

  describe('invalidUploadIdResponse', () => {
    it('returns 400 for invalid ids', () => {
      const body = service.invalidUploadIdResponse('bad-id')
      assert.equal(body?.status, 400)
    })

    it('returns null for valid ids', () => {
      assert.equal(
        service.invalidUploadIdResponse('550e8400-e29b-41d4-a716-446655440000'),
        null,
      )
    })
  })

  describe('uploadReadinessResponse', () => {
    it('returns 404 when upload is missing', () => {
      assert.equal(service.uploadReadinessResponse(null)?.status, 404)
    })

    it('returns 409 when processing', () => {
      assert.equal(
        service.uploadReadinessResponse(doneUpload({ status: 'processing' }))
          ?.status,
        409,
      )
    })

    it('returns 422 when failed', () => {
      const body = service.uploadReadinessResponse(
        doneUpload({
          status: 'failed',
          errorMessage: 'Parse error',
        }),
      )
      assert.equal(body?.status, 422)
      assert.equal(body?.error, 'Parse error')
    })

    it('returns null when done', () => {
      assert.equal(service.uploadReadinessResponse(doneUpload()), null)
    })
  })
})
