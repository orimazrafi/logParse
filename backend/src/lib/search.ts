export const MAX_SEARCH_LENGTH = 200

/** Trims and caps search length for API and SQL. */
export function normalizeSearch(search: string | undefined): string | undefined {
  const trimmed = search?.trim()
  if (!trimmed) return undefined
  return trimmed.slice(0, MAX_SEARCH_LENGTH)
}

/** Escapes ILIKE wildcards so user input is matched literally. */
export function escapeIlikePattern(term: string): string {
  return term.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_')
}
