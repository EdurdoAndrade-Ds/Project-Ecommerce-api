/**
 * Cliente HTTP da API REST.
 * - Base em VITE_API_URL (inclui o context-path /api/v1).
 * - Envia JWT como `Authorization: Bearer <token>`.
 * - 401/403 com token => sessão expirada (evento global, carrinho preservado).
 */
export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1').replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  body: unknown;
  fields?: Record<string, string>;

  constructor(status: number, message: string, body?: unknown, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.body = body;
    this.fields = fields;
  }
}

let tokenGetter: () => string | null = () => null;
let unauthorizedHandler: (() => void) | null = null;

export function configureApi(opts: { getToken: () => string | null; onUnauthorized: () => void }) {
  tokenGetter = opts.getToken;
  unauthorizedHandler = opts.onUnauthorized;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  /** false = não envia token e não dispara "sessão expirada" (ex.: login). */
  auth?: boolean;
}

function extractMessage(body: unknown): string | undefined {
  if (typeof body === 'string' && body.trim()) return body;
  if (body && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    for (const key of ['message', 'erro', 'error']) {
      if (typeof b[key] === 'string') return b[key] as string;
    }
  }
  return undefined;
}

export async function request<T>(path: string, { method = 'GET', body, auth = true }: RequestOptions = {}): Promise<T> {
  const token = auth ? tokenGetter() : null;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Não foi possível conectar à loja. Verifique sua conexão e tente novamente.');
  }

  const text = await res.text();
  let data: unknown = undefined;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    if ((res.status === 401 || res.status === 403) && token) unauthorizedHandler?.();
    const fields =
      data && typeof data === 'object' && 'fields' in data ? ((data as { fields: Record<string, string> }).fields) : undefined;
    throw new ApiError(res.status, extractMessage(data) ?? `Erro ${res.status}`, data, fields);
  }

  return data as T;
}

export const isAuthError = (e: unknown) => e instanceof ApiError && (e.status === 401 || e.status === 403);
export const isNetworkError = (e: unknown) => e instanceof ApiError && e.status === 0;
