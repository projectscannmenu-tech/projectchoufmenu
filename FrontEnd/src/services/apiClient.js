const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status, errors, cause } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors ?? [];
    if (cause) this.cause = cause;
  }
}

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch (cause) {
    throw new ApiError('Unable to reach the API server.', { cause });
  }

  let payload;
  try {
    payload = await response.json();
  } catch (cause) {
    throw new ApiError('The API returned an invalid response.', {
      status: response.status,
      cause,
    });
  }

  if (!response.ok || payload?.success !== true) {
    throw new ApiError(
      typeof payload?.message === 'string' ? payload.message : 'The API request failed.',
      { status: response.status, errors: payload?.errors },
    );
  }

  return payload;
}
