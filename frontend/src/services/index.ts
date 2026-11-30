import { request } from '../lib/api';
import type {
  AuthRequest,
  AuthResponse,
  CreateClientRequest,
  Order,
  OrderRequest,
  Payment,
  PaymentRequest,
  Product,
  Profile,
} from '../types/api';

/** Endpoints reais da API (relativos a VITE_API_URL = .../api/v1). */
export const authApi = {
  login: (body: AuthRequest) => request<AuthResponse>('/auth/client', { method: 'POST', body, auth: false }),
  register: (body: CreateClientRequest) => request<unknown>('/client/', { method: 'POST', body, auth: false }),
  profile: () => request<Profile>('/cliente/profile'),
};

export const productsApi = {
  list: () => request<Product[]>('/produtos'),
  get: (id: number) => request<Product>(`/produtos/${id}`),
};

export const ordersApi = {
  create: (body: OrderRequest) => request<Order>('/api/pedidos', { method: 'POST', body }),
  list: () => request<Order[]>('/api/pedidos'),
  get: (id: number) => request<Order>(`/api/pedidos/${id}`),
  /** DELETE /api/pedidos/{id} marca o pedido como cancelado (204). */
  cancel: (id: number) => request<void>(`/api/pedidos/${id}`, { method: 'DELETE' }),
  /** GET /api/pedidos/historico devolve apenas pedidos cancelados. */
  cancelled: () => request<Order[]>('/api/pedidos/historico'),
};

export const paymentsApi = {
  pay: (body: PaymentRequest) => request<Payment>('/api/pagamentos', { method: 'POST', body }),
};
