import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './http.ts'
import { fetchLogEntriesPage, LOG_ENTRIES_PAGE_SIZE } from './uploads.ts'

describe('fetchLogEntriesPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('requests paginated entries with search query', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          uploadId: '550e8400-e29b-41d4-a716-446655440000',
          originalName: 'app.log',
          total: 1,
          limit: LOG_ENTRIES_PAGE_SIZE,
          offset: 0,
          entries: [],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const uploadId = '550e8400-e29b-41d4-a716-446655440000'
    await fetchLogEntriesPage(uploadId, 100, 'error')

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url] = fetchMock.mock.calls[0] as [string]
    expect(url).toContain(`/api/uploads/${uploadId}/entries?`)
    expect(url).toContain(`limit=${LOG_ENTRIES_PAGE_SIZE}`)
    expect(url).toContain('offset=100')
    expect(url).toContain('q=error')
  })

  it('forwards AbortSignal to fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          uploadId: '550e8400-e29b-41d4-a716-446655440000',
          originalName: 'app.log',
          total: 0,
          limit: LOG_ENTRIES_PAGE_SIZE,
          offset: 0,
          entries: [],
        }),
        { status: 200 },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const controller = new AbortController()
    await fetchLogEntriesPage(
      '550e8400-e29b-41d4-a716-446655440000',
      0,
      undefined,
      controller.signal,
    )

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(init.signal).toBe(controller.signal)
  })

  it('throws ApiError on failed response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: 'Upload not found' }), {
          status: 404,
        }),
      ),
    )

    await expect(
      fetchLogEntriesPage('550e8400-e29b-41d4-a716-446655440000', 0),
    ).rejects.toBeInstanceOf(ApiError)
  })
})
