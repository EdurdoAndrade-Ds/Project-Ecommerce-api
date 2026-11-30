import type { CartItem } from '../context/CartContext';
import type { Order, Payment, Product } from '../types/api';

/** Abaixo ou igual a este número, mostramos "Últimas unidades". Decisão de UX do front. */
export const LOW_STOCK_THRESHOLD = 5;

export type StockState = 'available' | 'low' | 'out';

export function stockState(estoque: number | null | undefined): StockState {
  const n = estoque ?? 0;
  if (n <= 0) return 'out';
  if (n <= LOW_STOCK_THRESHOLD) return 'low';
  return 'available';
}

export function hasDiscount(p: Pick<Product, 'discountPercentage' | 'discountedPrice' | 'preco'>) {
  return (p.discountPercentage ?? 0) > 0 && p.discountedPrice != null && p.discountedPrice < p.preco;
}

/** Preço efetivo = o mesmo que a API usa ao criar o pedido (discountedPrice). */
export function effectivePrice(p: Pick<Product, 'discountPercentage' | 'discountedPrice' | 'preco'>) {
  return hasDiscount(p) ? (p.discountedPrice as number) : p.preco;
}

/**
 * Status exibido do pedido. A API não expõe status:
 * - "cancelled": o pedido aparece em GET /api/pedidos/historico;
 * - "paid": o pagamento foi registrado neste navegador (resposta de POST /api/pagamentos);
 * - "pending": nenhum dos anteriores.
 */
export type OrderStatus = 'pending' | 'paid' | 'cancelled';

export function orderStatus(order: Order, cancelledIds: Set<number>, payments: Record<number, Payment>): OrderStatus {
  if (cancelledIds.has(order.id)) return 'cancelled';
  if (payments[order.id]) return 'paid';
  return 'pending';
}

export const orderItemCount = (o: Order) => o.itens.reduce((sum, i) => sum + i.quantidade, 0);

/** Problema que impede finalizar a compra com este item (null = item válido). */
export const itemProblem = (i: CartItem) =>
  i.estoque <= 0 ? 'Produto esgotado. Remova para continuar.' : i.quantidade > i.estoque ? `Só há ${i.estoque} em estoque.` : null;
