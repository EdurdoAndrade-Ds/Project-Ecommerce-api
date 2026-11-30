/**
 * Tipos espelhando os DTOs reais da API (Spring Boot).
 * BigDecimal chega como number no JSON.
 */

/** ProductResponseDTO — GET /produtos */
export interface Product {
  id: number;
  nome: string;
  descricao: string | null;
  preco: number;
  estoque: number | null;
  discountPercentage: number | null;
  discountedPrice: number | null;
}

/** AuthClientDTO — POST /auth/client (username aceita usuário OU e-mail) */
export interface AuthRequest {
  username: string;
  password: string;
}

/** AuthClientResponseDTO */
export interface AuthResponse {
  token: string;
  id: number;
  username: string;
}

/** CreateClientDTO — POST /client/ (campos obrigatórios usados pelo front) */
export interface CreateClientRequest {
  name: string;
  username: string;
  email: string;
  password: string;
}

/** ProfileClientResponseDTO — GET /cliente/profile */
export interface Profile {
  name: string;
  username: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  cep: string | null;
}

/** OrderRequestDTO — POST /api/pedidos */
export interface OrderRequest {
  itens: { produtoId: number; quantidade: number }[];
}

/** OrderResponseDTO.ItemDTO */
export interface OrderItem {
  produtoId: number;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number;
  discountPrice: number;
  precoPago: number;
}

/** OrderResponseDTO — a API não expõe status nem data do pedido. */
export interface Order {
  id: number;
  clienteId: number;
  total: number;
  itens: OrderItem[];
}

/** PaymentRequestDTO — POST /api/pagamentos (price deve ser igual ao total) */
export interface PaymentRequest {
  pedidoId: number;
  price: number;
}

/** PaymentResponseDTO */
export interface Payment {
  id: number;
  pedidoId: number;
  valor: number;
  dataPagamento: string;
  clienteId: number;
}
