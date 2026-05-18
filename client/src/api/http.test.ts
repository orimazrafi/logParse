import { describe, expect, it } from 'vitest'
import { ApiError, ensureOk, parseJson } from './http.ts'

describe('ApiError', () => {
  it('stores message and status', () => {
    const err = new ApiError('Not found', 404)
    expect(err.message).toBe('Not found')
    expect(err.status).toBe(404)
    expect(err.name).toBe('ApiError')
  })
})

describe('ensureOk', () => {
  it('returns data when response is ok', async () => {
    const res = new Response(null, { status: 200 })
    const data = await ensureOk(res, { ok: true })
    expect(data).toEqual({ ok: true })
  })

  it('throws ApiError when response is not ok', async () => {
    const res = new Response(null, { status: 422 })
    await expect(
      ensureOk(res, { error: 'Processing failed' }),
    ).rejects.toMatchObject({
      message: 'Processing failed',
      status: 422,
    })
  })

  it('uses fallback message when error field is missing', async () => {
    const res = new Response(null, { status: 500 })
    await expect(ensureOk(res, {})).rejects.toThrow('Request failed (500)')
  })
})

describe('parseJson', () => {
  it('parses JSON body', async () => {
    const res = new Response(JSON.stringify({ id: '1' }), {
      headers: { 'Content-Type': 'application/json' },
    })
    await expect(parseJson<{ id: string }>(res)).resolves.toEqual({ id: '1' })
  })
})
