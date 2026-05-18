import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ViewPage } from './ViewPage.tsx'

const UPLOAD_ID = '550e8400-e29b-41d4-a716-446655440000'

function mockEntriesFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          uploadId: UPLOAD_ID,
          originalName: 'app.log',
          total: 0,
          limit: 100,
          offset: 0,
          entries: [],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    ),
  )
}

function renderAt(path: string, withQuery = false) {
  const tree = (
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/uploads/:uploadId" element={<ViewPage />} />
      </Routes>
    </MemoryRouter>
  )

  if (!withQuery) return render(tree)

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>{tree}</QueryClientProvider>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ViewPage', () => {
  it('shows invalid link message for bad upload id', () => {
    renderAt('/uploads/not-a-uuid')
    expect(screen.getByText('Invalid upload link.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to upload' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('renders log table shell for valid upload id', async () => {
    mockEntriesFetch()
    renderAt(`/uploads/${UPLOAD_ID}`, true)

    expect(
      await screen.findByRole('heading', { name: 'Log entries' }),
    ).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search message text…')).toBeInTheDocument()
  })
})
