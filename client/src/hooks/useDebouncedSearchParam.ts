/**
 * Syncs message search and fullscreen mode with URL query params (?q=, ?fullscreen=1).
 * Search input is debounced so the address bar updates after typing pauses.
 */
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

const SEARCH_PARAM = 'q'
const DEBOUNCE_MS = 400

/**
 * Keeps search input in sync with ?q= in the URL.
 * Debounces writes so the address bar updates after typing pauses.
 */
export function useDebouncedSearchParam() {
  const [searchParams, setSearchParams] = useSearchParams()
  const searchFromUrl = searchParams.get(SEARCH_PARAM) ?? ''
  const [searchInput, setSearchInput] = useState(searchFromUrl)

  // Back/forward navigation: keep the input in sync with the URL.
  useEffect(() => {
    setSearchInput(searchFromUrl)
  }, [searchFromUrl])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim()
      if (trimmed === searchFromUrl) return

      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (trimmed) next.set(SEARCH_PARAM, trimmed)
          else next.delete(SEARCH_PARAM)
          return next
        },
        { replace: true },
      )
    }, DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [searchInput, searchFromUrl, setSearchParams])

  return {
    searchInput,
    setSearchInput,
    searchQuery: searchFromUrl,
  }
}

/** Reads/writes ?fullscreen=1 for table fill-height mode. */
export function useFullscreenParam() {
  const [searchParams, setSearchParams] = useSearchParams()
  const fullscreen = searchParams.get('fullscreen') === '1'

  /** Updates or removes the fullscreen query param. */
  function setFullscreen(next: boolean) {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        if (next) params.set('fullscreen', '1')
        else params.delete('fullscreen')
        return params
      },
      { replace: true },
    )
  }

  return { fullscreen, setFullscreen }
}
