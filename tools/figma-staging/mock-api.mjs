/**
 * API simulada do e-commerce. Espelha os endpoints reais lidos em
 * frontend/src/services/index.ts, com dados fictícios de fixtures/.
 * O estado (pedidos, cancelados, pagamentos) é criado novo a cada tela.
 */
import fs from 'node:fs';
import path from 'node:path';
import { FROZEN_NOW, TOOLS_DIR } from './lib.mjs';

const fx = (name) => JSON.parse(fs.readFileSync(path.join(TOOLS_DIR, 'fixtures', name), 'utf8'));
export const PRODUTOS = fx('produtos.json');
export const CLIENTE = fx('cliente.json');
const PEDIDOS = fx('pedidos.json');

const b64url = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
/** JWT fictício (sem assinatura válida). O front só lê o `exp`. */
export const fakeToken = ({ expired = false } = {}) =>
  `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({ sub: CLIENTE.sessao.username, exp: Math.floor(FROZEN_NOW / 1000) + (expired ? -86400 : 86400) })}.assinatura-ficticia`;

export const newState = () => structuredClone({
  pedidos: PEDIDOS.pedidos,
  cancelados: PEDIDOS.cancelados,
  pagamentos: PEDIDOS.pagamentos,
  proximoPedidoId: PEDIDOS.proximoPedidoId,
  proximoPagamentoId: PEDIDOS.proximoPagamentoId,
});

export function defaultRoutes(state) {
  return {
    'GET /produtos': () => ({ json: PRODUTOS }),
    'GET /produtos/:id': ({ params }) => {
      const p = PRODUTOS.find((x) => x.id === Number(params[0]));
      return p ? { json: p } : { status: 404, text: 'Produto não encontrado' };
    },
    'POST /auth/client': ({ body }) =>
      body?.password === CLIENTE.login.senha && [CLIENTE.login.username, 'ana'].includes(body?.username)
        ? { json: { token: fakeToken(), ...CLIENTE.sessao } }
        : { status: 401, text: 'Usuário ou senha incorretos' },
    'POST /client/': () => ({ status: 201, json: {} }),
    'GET /cliente/profile': () => ({ json: CLIENTE.perfil }),
    'GET /api/pedidos': () => ({ json: state.pedidos }),
    'GET /api/pedidos/historico': () => ({ json: state.pedidos.filter((p) => state.cancelados.includes(p.id)) }),
    'GET /api/pedidos/:id': ({ params }) => {
      const o = state.pedidos.find((p) => p.id === Number(params[0]));
      return o ? { json: o } : { status: 404, text: 'Pedido não encontrado' };
    },
    'POST /api/pedidos': ({ body }) => {
      const itens = body.itens.map(({ produtoId, quantidade }) => {
        const p = PRODUTOS.find((x) => x.id === produtoId);
        const unit = p.discountedPrice ?? p.preco;
        return {
          produtoId, nomeProduto: p.nome, quantidade, precoUnitario: p.preco,
          discountPrice: unit, precoPago: Math.round(unit * quantidade * 100) / 100,
        };
      });
      const order = {
        id: state.proximoPedidoId++, clienteId: CLIENTE.sessao.id,
        total: Math.round(itens.reduce((s, i) => s + i.precoPago, 0) * 100) / 100, itens,
      };
      state.pedidos.push(order);
      return { status: 201, json: order };
    },
    'DELETE /api/pedidos/:id': ({ params }) => {
      state.cancelados.push(Number(params[0]));
      return { status: 204 };
    },
    'POST /api/pagamentos': ({ body }) => {
      const pay = {
        id: state.proximoPagamentoId++, pedidoId: body.pedidoId, valor: body.price,
        dataPagamento: '2026-03-10T10:00:00-03:00', clienteId: CLIENTE.sessao.id,
      };
      state.pagamentos.push(pay);
      return { status: 201, json: pay };
    },
  };
}

export const paymentsStorage = (list = PEDIDOS.pagamentos) => ({
  [CLIENTE.sessao.id]: Object.fromEntries(list.map((p) => [p.pedidoId, p])),
});
