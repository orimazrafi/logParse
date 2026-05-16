/** Thrown when fetch returns non-OK; carries server message and status. */
export class ApiError extends Error {
  status: number

  /** @param message Server error text or fallback */
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** Parses response body as JSON (caller supplies expected type). */
export async function parseJson<T>(res: Response): Promise<T> {
  return res.json() as Promise<T>
}

/** Throws ApiError when HTTP status is not ok; otherwise returns parsed data. */
export async function ensureOk<T extends { error?: string }>(
  res: Response,
  data: T,
): Promise<T> {
  if (!res.ok) {
    throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status)
  }
  return data
}
