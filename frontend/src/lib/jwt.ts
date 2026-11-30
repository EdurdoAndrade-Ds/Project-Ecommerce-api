/** Lê o `exp` do JWT (sem validar assinatura — isso é papel da API). */
export function getTokenExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof json.exp === 'number' ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

export const isTokenExpired = (token: string) => {
  const exp = getTokenExpiry(token);
  return exp !== null && exp <= Date.now();
};
