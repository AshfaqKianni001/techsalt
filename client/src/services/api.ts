import { handleLocalApiRequest, LocalApiError } from './localStore.ts';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

let accessTokenMemory: string | null = null;
let refreshInFlight: Promise<string | null> | null = null;
let latchedStaticMode = false;

export function isStaticMode(): boolean {
  if (latchedStaticMode) return true;
  if (import.meta.env.VITE_STATIC_MODE === 'true') return true;
  if (
    typeof window !== 'undefined' &&
    !API_BASE &&
    (window.location.hostname.endsWith('.github.io') ||
      window.location.protocol === 'file:')
  ) {
    return true;
  }
  return false;
}

export function setAccessToken(token: string | null) {
  accessTokenMemory = token;
}

export function getAccessToken(): string | null {
  return accessTokenMemory;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function runLocalRequest<T>(
  endpoint: string,
  options: { method?: string; body?: unknown }
): Promise<T> {
  try {
    return await handleLocalApiRequest<T>(endpoint, options);
  } catch (err) {
    if (err instanceof LocalApiError) {
      throw new ApiError(err.status, err.message);
    }
    throw err;
  }
}

export async function refreshAccessToken(): Promise<string | null> {
  if (isStaticMode()) {
    try {
      const res = await runLocalRequest<{ accessToken: string }>('/api/auth/refresh', {
        method: 'POST',
      });
      accessTokenMemory = res.accessToken || null;
      return accessTokenMemory;
    } catch {
      accessTokenMemory = null;
      return null;
    }
  }

  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      if (!res.ok) {
        accessTokenMemory = null;
        return null;
      }
      const data = await res.json();
      accessTokenMemory = data.accessToken || null;
      return accessTokenMemory;
    } catch {
      accessTokenMemory = null;
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, skipAuth = false, headers: customHeaders, ...rest } = options;

  if (isStaticMode()) {
    return runLocalRequest<T>(endpoint, { method: rest.method, body });
  }

  const makeFetch = async (token: string | null) => {
    const headers: Record<string, string> = {
      'X-Requested-With': 'XMLHttpRequest',
      ...(customHeaders as Record<string, string> | undefined),
    };

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (!skipAuth && token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return fetch(`${API_BASE}${endpoint}`, {
      ...rest,
      credentials: 'include',
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  };

  let response: Response;
  try {
    response = await makeFetch(accessTokenMemory);
  } catch (err) {
    // Fallback automatically to browser-local mode on static hosts where /api is absent
    if (endpoint === '/api/health' && !API_BASE) {
      latchedStaticMode = true;
      return runLocalRequest<T>(endpoint, { method: rest.method, body });
    }
    throw err;
  }

  if (response.status === 401 && !skipAuth && !endpoint.startsWith('/api/auth/')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      response = await makeFetch(newToken);
    }
  }

  let payload: Record<string, unknown> = {};
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  } else if (endpoint === '/api/health' && !API_BASE) {
    // Static hosts return HTML 404 or index.html for /api/health
    latchedStaticMode = true;
    return runLocalRequest<T>(endpoint, { method: rest.method, body });
  }

  if (!response.ok) {
    const message =
      typeof payload.message === 'string'
        ? payload.message
        : `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message, payload.details);
  }

  return payload as T;
}
