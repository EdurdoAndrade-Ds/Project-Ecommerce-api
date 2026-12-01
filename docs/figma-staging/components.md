# Componentes reutilizáveis — E-Commerce Platform (Web)

Lidos de `frontend/src/`. Props e variantes abaixo são as reais do código; nada foi acrescentado.
Para importar no Figma: um componente por linha, com as variantes (propriedades) listadas.
Estados visuais de cada um estão em `/design-system` (telas 12-01 a 12-03).

## Base (`frontend/src/components/ui/`)

### Button — `ui/Button.tsx` (+ classes `.btn*` em `src/index.css`)
| Prop | Valores |
|---|---|
| `variant` | `primary` (padrão) · `secondary` · `danger` · `ghost` |
| `size` | `md` (h-48, padrão) · `sm` (h-44) · `icon` (44x44) |
| `loading` / `loadingText` | spinner + texto alternativo; `aria-busy` |
| `error` | borda vermelha (`data-error`) |
| `leftIcon`, `fullWidth`, `disabled` | — |
| `forceState` | `hover` · `focus` (só para /design-system) |

Estados: default, hover, focus (anel 2px `#2563EB`), loading, disabled, error. Também `ButtonSkeleton`.

### InputField — `ui/InputField.tsx` (+ `.field-input`)
Props: `label` (obrigatório), `hint`, `error` (ativa `aria-invalid`, ícone + texto), `loading`, `leftIcon`, `hideLabel`, `forceState` (`hover`/`focus`), mais todos os atributos de `<input>`.
`type="password"` ganha botão mostrar/ocultar senha. Estados: default, hover, focus, erro, loading, disabled. `InputFieldSkeleton`.

### StatusPill — `ui/StatusPill.tsx`
- `StatusPill`: `tone` = `success` · `warning` · `danger` · `info` · `neutral`; `loading`; sempre ponto colorido + texto.
- `StockPill` (`state`: `available` "Disponível" · `low` "Última unidade"/"Últimas N unidades" · `out` "Esgotado").
- `OrderStatusPill` (`status`: `paid` "Pago" · `cancelled` "Cancelado" · `pending` "Aguardando pagamento").
- `StatusPillSkeleton`.

### AlertBanner — `ui/AlertBanner.tsx`
Props: `tone` = `info` · `success` · `warning` · `error`; `title`; `children`; `actions` (botões); `onDismiss` (botão fechar); `loading` (spinner). Erro e atenção usam `role="alert"`; os demais `role="status"`. `AlertBannerSkeleton`.

### Modal — `ui/Modal.tsx`
Props: `open`, `onClose`, `title`, `description`, `footer`, `size` = `sm` · `md`, `role` = `dialog` · `alertdialog`. No mobile vira folha inferior (cantos superiores arredondados). Foco preso, Esc fecha (`hooks/useDialog.ts`).

### Drawer — `ui/Drawer.tsx`
Props: `open`, `onClose`, `title`, `footer`. Painel à direita (máx. 440px; tela cheia no mobile).

### Stepper — `ui/Stepper.tsx`
Props: `steps: {label}[]`, `current` (1-based). Estados por etapa: concluída (check verde), atual (azul, `aria-current="step"`), futura.

### QuantityStepper — `ui/QuantityStepper.tsx`
Props: `value`, `max`, `onChange`, `label`. Botões 44x44; "−" no 1 vira remover; "+" desabilita em `max`.

### Skeleton / Spinner — `ui/Skeleton.tsx`, `ui/Spinner.tsx`
`Skeleton({className})` (shimmer); `Spinner({className})` (padrão 16px).

## Compostos (`frontend/src/components/`)

| Componente | Arquivo | Props / variantes reais |
|---|---|---|
| **ProductCard** | `ProductCard.tsx` | `product`, `quantityInCart`, `onAdd`, `errorMessage`, `loading`, `forceState` (`hover`/`focus`). Estoque: disponível (>5), últimas unidades (1–5), esgotado (0, botão "Esgotado" desabilitado), "Máximo no carrinho"; pill de desconto `−N%` com preço anterior riscado; rótulo "Adicionado" por 1,6 s. `ProductCardSkeleton` |
| **Header (Navbar)** | `Header.tsx` | Sem props. Logo, "Catálogo", "Meus pedidos" (logado), "Olá, {nome}" + "Sair" (logado) ou "Entrar" (visitante), botão "Carrinho" com selo de quantidade (`99+`). Sticky |
| **Item de carrinho (CartLine)** | `CartDrawer.tsx` | `item`, `compact` (sem quantidade/remover, usado no checkout). Mostra preço cada, preço original riscado e problema de estoque (`itemProblem`, em `lib/domain.ts`): "Produto esgotado. Remova para continuar." / "Só há N em estoque." |
| **CartDrawer** | `CartDrawer.tsx` | Sem props (usa UIContext/CartContext). Vazio / com itens / com problema (Finalizar desabilitado) / sincronizando preço (skeleton do subtotal) |
| **AuthModal** | `AuthModal.tsx` | Sem props (UIContext). Abas "Entrar" / "Criar Conta"; `reason` = `default` · `checkout` · `expired` muda a descrição; erros inline por campo e alerta de formulário |
| **CancelOrderModal** | `CancelOrderModal.tsx` | `order`, `onClose`, `onCancelled`. `alertdialog`; foco inicial em "Manter pedido"; erro `generic` ou `auth` |
| **SessionExpiredAlert / LoginRequired** | `SessionAlerts.tsx` | `SessionExpiredAlert({context?, onDismiss?})`; `LoginRequired({message})` (alterna entre "entre" e "sessão expirada") |
| **Layout** | `Layout.tsx` | "Pular para o conteúdo", Header, aviso global de sessão expirada, rodapé, CartDrawer, AuthModal |
| **OrderItemsTable** | `pages/OrderDetailPage.tsx` | `order`. Tabela Produto / Qtd. / Preço unit. (oculto no mobile) / Total |
| **OrderRowSkeleton** | `pages/OrdersPage.tsx` | — |
| **Card** | — (classes) | Não existe componente `Card`: o "card" é a classe de superfície (`bg-surface`, borda `line`, raio 12px, padding 24px, sombra `card`) repetida em `ProductCard`, resumo do checkout e linhas de pedido. No Figma, crie um componente base com esses tokens |
| **Logo** | `Header.tsx` | Sem props. Ícone `public/favicon.svg` (local) + "E-Commerce Platform" (a partir de 1024px) |
| **Checkbox (filtros)** | `pages/CatalogPage.tsx` | `label`, `checked`, `onChange` (local à página) |

## Tokens usados
Ver `tokens.json` (cores, tipografia, raios, sombras, contraste de cada par de texto).
