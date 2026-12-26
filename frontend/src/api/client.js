export const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://127.0.0.1:3001/api'
).replace(/\/+$/, '');

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api$/, '');

export class ApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message || 'Request failed.');
    this.name = 'ApiError';
    this.status = status;
    this.code = code || 'REQUEST_FAILED';
    this.details = details || null;
  }
}

export function resolveAssetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith('/')) return `${BACKEND_ORIGIN}${path}`;
  return `${BACKEND_ORIGIN}/${path}`;
}

function buildUrl(path, params) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

export async function apiRequest(
  path,
  { method = 'GET', params, body, userId, signal } = {},
) {
  const headers = { Accept: 'application/json' };
  if (userId) {
    headers['X-User-Id'] = userId;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Could not reach the FoodRescue API. Make sure the backend is running.',
    });
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      code: payload?.error?.code || 'HTTP_ERROR',
      message: payload?.error?.message || `Request failed with status ${response.status}.`,
      details: payload?.error?.details || null,
    });
  }

  return payload;
}

// Follows pagination.hasNextPage across all pages for full lists and stats.
export async function fetchAllPages(
  path,
  { params = {}, userId, signal, limit = 100 } = {},
) {
  const items = [];
  let page = 1;

  while (true) {
    const response = await apiRequest(path, {
      params: { ...params, page, limit },
      userId,
      signal,
    });

    if (Array.isArray(response?.data)) {
      items.push(...response.data);
    }

    if (!response?.pagination?.hasNextPage) {
      break;
    }
    page += 1;
  }

  return items;
}
