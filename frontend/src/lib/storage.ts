/** Leitura/escrita segura no localStorage (modo privado ou cota cheia não quebram o app). */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignora */
  }
}

export const STORAGE_KEYS = {
  cart: 'ecp.cart.v1',
  auth: 'ecp.auth.v1',
  checkout: 'ecp.checkout.v1',
  payments: 'ecp.payments.v1',
} as const;
