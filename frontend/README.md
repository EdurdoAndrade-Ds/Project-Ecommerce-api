# E-Commerce Platform — Web

Front-end em React + Vite + TypeScript + Tailwind + React Router, integrado à API Spring Boot deste repositório.

## Rodando

```bash
# 1. API (na raiz do repo) — precisa de PostgreSQL
DATABASE_USERNAME=postgres DATABASE_PASSWORD=postgres ./mvnw spring-boot:run

# 2. Front
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:8080/api/v1
npm install
npm run dev                 # http://localhost:5173
```

Scripts: `npm run dev`, `npm run build` (typecheck + build), `npm run preview`, `npm run typecheck`.

## Rotas

| Rota | Tela |
|---|---|
| `/` | Catálogo (público) |
| `/checkout` | Checkout em 2 passos · `?pedido=ID` paga um pedido existente |
| `/pedidos` | Meus pedidos (autenticado) |
| `/pedidos/:id` | Detalhe do pedido |
| `/pedidos/:id/confirmacao` | Pagamento confirmado |
| `/design-system` | Tokens, componentes, estados e ferramentas de teste |

## Estrutura

```
src/
  lib/api.ts          cliente HTTP (Bearer, 401/403 → sessão expirada)
  services/           endpoints reais da API
  types/api.ts        DTOs da API
  context/            Auth, Cart (localStorage), UI (drawer/modal)
  components/ui/      Button, InputField, StatusPill, AlertBanner, Modal, Drawer, Stepper…
  components/         ProductCard, Header, CartDrawer, AuthModal, CancelOrderModal
  pages/              telas
```

Decisões de design e limitações da API: [`docs/DECISOES_IA.md`](../docs/DECISOES_IA.md). Roteiro de teste: [`docs/TESTE_USUARIO.md`](../docs/TESTE_USUARIO.md).
