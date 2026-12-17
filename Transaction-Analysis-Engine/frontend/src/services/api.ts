export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')

export const apiConfiguration = {
  configured: Boolean(apiBaseUrl),
  baseUrl: apiBaseUrl,
}

export async function apiRequest<T>(path: string, validate: (value: unknown) => T, init?: RequestInit): Promise<T> {
  if (!apiBaseUrl) {
    throw new ApiError('Backend is not configured. Set VITE_API_BASE_URL after a verified API contract is available.')
  }

  const response = await fetch(new URL(path, `${apiBaseUrl}/`), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...init?.headers,
    },
  })

  if (!response.ok) throw new ApiError(`Backend request failed (${response.status}).`, response.status)

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new ApiError('Backend response was not JSON.', response.status)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch (error) {
    throw new ApiError(`Backend returned invalid JSON: ${error instanceof Error ? error.message : 'unknown parsing error'}.`, response.status)
  }
  return validate(payload)
}
