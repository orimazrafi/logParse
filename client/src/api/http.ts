/** Thrown when fetch returns non-OK; carries server message and status. */
export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function parseJson<T>(res: Response): Promise<T> {
  return res.json() as Promise<T>
}

export async function ensureOk<T extends { error?: string }>(
  res: Response,
  data: T,
): Promise<T> {
  if (!res.ok) {
    throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status)
  }
  return data
}
