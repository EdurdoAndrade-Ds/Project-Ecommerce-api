import type { Payment } from '../types/api';
import { readJSON, STORAGE_KEYS, writeJSON } from './storage';

/**
 * Registro local dos pagamentos confirmados (PaymentResponseDTO).
 * A API não possui endpoint para consultar pagamentos, então guardamos
 * a resposta do POST /api/pagamentos por cliente.
 */
type Store = Record<string, Record<number, Payment>>;

export function getPayments(clienteId: number | undefined): Record<number, Payment> {
  if (clienteId == null) return {};
  return readJSON<Store>(STORAGE_KEYS.payments, {})[clienteId] ?? {};
}

export function savePayment(p: Payment) {
  const store = readJSON<Store>(STORAGE_KEYS.payments, {});
  store[p.clienteId] = { ...(store[p.clienteId] ?? {}), [p.pedidoId]: p };
  writeJSON(STORAGE_KEYS.payments, store);
}
