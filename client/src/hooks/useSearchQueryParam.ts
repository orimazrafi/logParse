/** Read-only ?q= search term from the URL (no local input state). */
import { useSearchParams } from 'react-router-dom'

const SEARCH_PARAM = 'q'

export function useSearchQueryParam(): string {
  const [searchParams] = useSearchParams()
  return searchParams.get(SEARCH_PARAM) ?? ''
}
