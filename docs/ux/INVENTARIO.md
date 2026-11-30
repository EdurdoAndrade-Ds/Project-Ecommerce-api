# Inventário de UX — E-Commerce Platform (Web)

Fonte da verdade: código em `frontend/src` (PR #25 + correções deste PR). Use este documento para montar o Figma.
Prints de referência: [`docs/ux/prints/`](./prints) — regerar com `npm run dev` e `npm run prints` em `frontend/`.

> Convenções: `{x}` = valor dinâmico · "…" é reticência real (U+2026) · `sr-only` = texto só para leitor de tela.

---

## 1. Rotas, telas e componentes

| Rota | Tela | Arquivo | Componentes usados | Prints |
|---|---|---|---|---|
| *(todas)* | Layout (header, rodapé, drawer, modal) | `components/Layout.tsx` | Header, SessionExpiredAlert (global), CartDrawer, AuthModal | todos |
| `/` | Catálogo (público) | `pages/CatalogPage.tsx` | InputField (busca, preço), select nativo `.field-input`, Checkbox local, Button, ProductCard, ProductCardSkeleton, AlertBanner | 01, 02, 03, 01-mobile |
| *(overlay)* | Carrinho lateral | `components/CartDrawer.tsx` | Drawer, CartLine, QuantityStepper, Button, Skeleton (subtotal) | 04, 05, 04/05-mobile |
| *(overlay)* | Entrar / Criar Conta | `components/AuthModal.tsx` | Modal, abas (tablist), AlertBanner, InputField, Button | 06, 07, 07b, 08, 09, 20b |
| `/checkout` | Finalizar compra (Stepper 2 passos) | `pages/CheckoutPage.tsx` | Stepper, CartLine (compacto), Button, AlertBanner, SessionExpiredAlert, Skeleton | 10, 11, 12, 13, 20, 10/11-mobile |
| `/checkout?pedido={id}` | Pagar pedido existente | `pages/CheckoutPage.tsx` | idem (abre direto no passo 2) | — |
| `/pedidos/{id}/confirmacao` | Pagamento confirmado | `pages/ConfirmationPage.tsx` | StatusPill, OrderItemsTable, Skeleton, links `.btn` | 14 |
| `/pedidos` | Meus pedidos | `pages/OrdersPage.tsx` | OrderStatusPill, Button, AlertBanner, LoginRequired, OrderRowSkeleton, CancelOrderModal | 15, 18, 20c |
| `/pedidos/{id}` | Detalhe do pedido | `pages/OrderDetailPage.tsx` | OrderStatusPill, StatusPillSkeleton, OrderItemsTable, AlertBanner, Button, CancelOrderModal | 16, 17, 19 |
| *(overlay)* | Confirmar cancelamento | `components/CancelOrderModal.tsx` | Modal (`alertdialog`), Button (Secondary + Danger), AlertBanner | 17 |
| `/design-system` | Design System | `pages/DesignSystemPage.tsx` | todos os componentes em estados forçados | — |
| `*` | Página não encontrada | `pages/NotFoundPage.tsx` | link `.btn` | — |

---

## 2. Componentes

### Button — `components/ui/Button.tsx` (estilos em `src/index.css`, `.btn*`)
| Prop | Valores |
|---|---|
| `variant` | `primary` · `secondary` · `danger` · `ghost` |
| `size` | `md` (h 48px, px 20) · `sm` (h 44px, px 16, 14px) · `icon` (44×44) |
| `loading` + `loadingText` | troca o ícone por spinner 16px e o texto por `loadingText`; `disabled` + `aria-busy` |
| `error` | borda + ring 1px `danger` |
| `leftIcon` | ícone lucide 18px, gap 8px |
| `fullWidth` | `w-full` |
| `forceState` | `hover` · `focus` (só para /design-system) |

| Variante | Default | Hover | Disabled |
|---|---|---|---|
| Primary | bg `#2563EB`, texto `#FFF`, borda `#2563EB` | bg/borda `#1D4ED8` | bg `#F1F5F9`, texto `#94A3B8`, borda `#E2E8F0` |
| Secondary | bg `#FFF`, texto `#0F172A`, borda `#CBD5E1` | bg `#F8FAFC`, borda `#64748B` | idem |
| Danger | bg `#DC2626`, texto `#FFF` | bg `#B91C1C` | idem |
| Ghost | transparente, texto `#475569` | bg `#F1F5F9`, texto `#0F172A` | idem |

Comum: raio 8px, fonte 15px/600, foco = outline 2px `#2563EB` offset 2px. Loading mantém a cor da variante com opacidade 80%. Skeleton: `ButtonSkeleton` (bloco 48px).

### InputField — `components/ui/InputField.tsx` (`.field-input`)
Props: `label` (obrigatório), `hint`, `error`, `loading`, `leftIcon`, `hideLabel`, `forceState`, `type="password"` (botão mostrar/ocultar 40×40) + atributos nativos.
| Estado | Visual |
|---|---|
| Default | h 48px, raio 8px, borda `#CBD5E1`, bg `#FFF`, texto 15px, placeholder `#64748B`, padding 16px (44px com ícone) |
| Hover | borda `#64748B` |
| Focus | borda `#2563EB` + outline 2px `#2563EB` (offset 0) |
| Preenchido | texto `#0F172A` |
| Error | borda `#DC2626`; mensagem 14px `#B91C1C` com ícone `AlertCircle` 16px; `aria-invalid` + `aria-describedby` |
| Loading | spinner 16px à direita, `aria-busy` |
| Disabled | bg `#F1F5F9`, borda `#E2E8F0`, texto `#94A3B8` |
| Skeleton | `InputFieldSkeleton`: rótulo 16px + campo 48px |
Rótulo: 14px/500 `#0F172A`, margem inferior 8px. Dica: 14px `#475569`, margem superior 8px.

### ProductCard — `components/ProductCard.tsx`
Props: `product`, `quantityInCart`, `onAdd`, `errorMessage`, `loading`, `forceState`.
Estrutura: card (raio 12px, borda `#E2E8F0`, padding 24px) → pills (StockPill + desconto `−{n}%`) → nome 17px/600 → descrição 14px `#475569` (máx. 2 linhas) → preço anterior riscado 14px `#64748B` → preço 24px/600 tabular → "{n} no carrinho" → botão full-width.
| Estado | Gatilho | Botão |
|---|---|---|
| Disponível | estoque > 5 | Primary "Adicionar" (+) |
| Últimas unidades | estoque 1–5 | Primary "Adicionar" + pill âmbar |
| Esgotado | estoque 0 | Disabled "Esgotado", preço em `#64748B` |
| Máximo no carrinho | qtd no carrinho ≥ estoque | Disabled "Máximo no carrinho" |
| Adicionado (1,6s) | após clique | Secondary "Adicionado" com check verde |
| Hover | mouse | borda `#CBD5E1` + sombra `raised` |
| Error | `errorMessage` | borda do card `danger/50`, mensagem inline, botão com borda de erro |
| Skeleton | `ProductCardSkeleton` | blocos de pill, título, 2 linhas, preço, botão |

### StatusPill — `components/ui/StatusPill.tsx`
Props: `tone` (`success` · `warning` · `danger` · `info` · `neutral`), `loading`, `children`. h 28px, raio 999px, padding 0 12px, texto 13px/500, ponto 8px. Não interativo (sem hover/focus).
| Tom | Fundo | Borda | Texto | Ponto |
|---|---|---|---|---|
| success | `#F0FDF4` | `#16A34A` 30% | `#15803D` | `#16A34A` |
| warning | `#FFFBEB` | `#D97706` 30% | `#B45309` | `#D97706` |
| danger | `#FEF2F2` | `#DC2626` 30% | `#B91C1C` | `#DC2626` |
| info | `#EFF6FF` | `#2563EB` 30% | `#1D4ED8` | `#2563EB` |
| neutral | `#F1F5F9` | `#CBD5E1` | `#475569` | `#64748B` |
Mapeamentos: `StockPill` (Disponível / Última unidade / Últimas {n} unidades / Esgotado) e `OrderStatusPill` (Pago / Aguardando pagamento / Cancelado). Skeleton: `StatusPillSkeleton` (28×96px).

### AlertBanner — `components/ui/AlertBanner.tsx`
Props: `tone` (`info` · `success` · `warning` · `error`), `title`, `children` (corpo), `actions`, `onDismiss`, `loading`.
Raio 12px, padding 16px, gap 12px, ícone 20px, título 16px/600 `#0F172A`, corpo 14px `#475569`, ações com margem 12px, botão fechar 44×44. Animação de entrada 180ms.
| Tom | Fundo | Borda | Ícone | Role |
|---|---|---|---|---|
| info | `#EFF6FF` | `#2563EB` 30% | Info `#2563EB` | status |
| success | `#F0FDF4` | `#16A34A` 30% | CheckCircle2 `#16A34A` | status |
| warning | `#FFFBEB` | `#D97706` 40% | AlertTriangle `#D97706` | alert |
| error | `#FEF2F2` | `#DC2626` 30% | XCircle `#DC2626` | alert |
`loading` troca o ícone por spinner 20px azul. Skeleton: `AlertBannerSkeleton`.

### Componentes de apoio
| Componente | Arquivo | Props / variantes |
|---|---|---|
| Modal | `ui/Modal.tsx` | `title`, `description`, `footer`, `size` (`sm` 448px · `md` 512px), `role` (`dialog` · `alertdialog`). Raio 12px, sombra `overlay`, overlay `#0F172A` 40%. No mobile vira folha inferior. |
| Drawer | `ui/Drawer.tsx` | `title`, `footer`. Largura máx. 440px, à direita, cabeçalho 64px, animação slide 200ms. |
| Stepper | `ui/Stepper.tsx` | `steps`, `current`. Círculo 32px: concluído `#16A34A` + check; atual `#2563EB`; futuro borda `#CBD5E1`. Conector 1px × 40/64px. |
| QuantityStepper | `ui/QuantityStepper.tsx` | `value`, `max`, `onChange`, `label`. h 44px, botões 44×44, valor 15px/600 tabular. "+" desabilita no máximo. |
| Skeleton | `ui/Skeleton.tsx` | bloco `#E2E8F0` 70% com shimmer 1,4s |
| Spinner | `ui/Spinner.tsx` | SVG 16px (padrão) |
| CartLine | `CartDrawer.tsx` | `item`, `compact` (sem stepper/remover, usado no checkout) |
| OrderItemsTable | `pages/OrderDetailPage.tsx` | `order` — colunas Produto · Qtd. · Preço unit. (oculta < 640px) · Total |
| SessionExpiredAlert | `SessionAlerts.tsx` | `context` (corpo), `onDismiss` — AlertBanner warning + "Entrar novamente" |
| LoginRequired | `SessionAlerts.tsx` | `message` — info + Entrar/Criar conta; vira SessionExpiredAlert se a sessão expirou |
| CancelOrderModal | `CancelOrderModal.tsx` | `order`, `onClose`, `onCancelled` |
| Header | `Header.tsx` | sticky, h 64px, bg branco 95% + blur, borda inferior |

---

## 3. Tokens realmente usados

Definidos em `frontend/tailwind.config.js`; componentes em `frontend/src/index.css`.

### Cores
| Token | Valor | Uso |
|---|---|---|
| `canvas` | `#F8FAFC` | fundo da página |
| `surface` | `#FFFFFF` | cards, modais, header, inputs |
| `line` | `#E2E8F0` | bordas de cards e divisórias |
| `line-strong` | `#CBD5E1` | bordas de input e botão secundário |
| `ink` | `#0F172A` | texto principal |
| `ink-muted` | `#475569` | texto secundário |
| `ink-subtle` | `#64748B` | placeholder, preço riscado, preço esgotado, ícones |
| `primary` | `#2563EB` | ação, foco, link ativo |
| `primary-hover` | `#1D4ED8` | hover do primário; texto da pill info |
| `primary-soft` | `#EFF6FF` | fundo de alerta/pill info |
| `success` / `success-text` / `success-soft` | `#16A34A` / `#15803D` / `#F0FDF4` | disponível, pago |
| `warning` / `warning-text` / `warning-soft` | `#D97706` / `#B45309` / `#FFFBEB` | últimas unidades, pendente, sessão expirada |
| `danger` / `danger-hover` = `danger-text` / `danger-soft` | `#DC2626` / `#B91C1C` / `#FEF2F2` | esgotado, erro, cancelado |
| slate do Tailwind | `#F1F5F9` (100), `#E2E8F0` (200), `#94A3B8` (400) | hover ghost, disabled, skeleton |

**Contraste (WCAG 2.2 AA, medido):** texto de status usa os tons `-text` — `#15803D` em `#F0FDF4` 4,79:1 · `#B45309` em `#FFFBEB` 4,84:1 · `#B91C1C` em `#FEF2F2` 5,91:1 · `#1D4ED8` em `#EFF6FF` 6,16:1 · `#475569` em `#F8FAFC` 7,24:1 · `#64748B` em `#FFFFFF` 4,76:1 · branco em `#2563EB` 5,17:1. Os tons base `#16A34A` (3,30:1) e `#D97706` (3,19:1) só aparecem em pontos, bordas e ícones (mínimo 3:1).

### Tipografia — Inter Variable (`@fontsource-variable/inter`), `font-feature-settings: 'cv11','ss01'`
| Estilo | Tamanho / peso | Onde |
|---|---|---|
| Display | 32px / 600, tracking −0,025em | H1 de página (≥ 640px) |
| Título 1 | 28px / 600 | H1 no mobile, confirmação |
| Preço destaque | 24px / 600, tabular-nums | card, valor a pagar |
| Título 2 | 20px / 600 | título de modal, total |
| Título 3 | 18px / 600 | cabeçalhos de card (Resumo, Pedido #) |
| Nome de produto | 17px / 600 | ProductCard, marca |
| Corpo / botão | 15px / 400–600 | texto, inputs, botões md |
| Apoio | 14px / 400–500 | descrições, rótulos, botões sm |
| Pill | 13px / 500 | StatusPill |
| Legenda | 12px / 600 caixa alta | rótulos do /design-system, badge do carrinho |
Preços: classe `.price` → `font-variant-numeric: tabular-nums`.

### Espaçamento (grade 8pt, escala Tailwind)
Valores usados: 4 · 6 · 8 · 12 · 16 · 24 · 32 · 48 · 64px. Paddings de card 24px; gaps de grade 24px; seções 32–48px.
Container: `max-width 1440px`, margens laterais 16px (< 640) · 32px (≥ 640) · 80px (≥ 1280). Grade 12 colunas: filtros 3 col + produtos 9 col (3 cards).
Alturas: header 64 · botão 48/44 · input 48 · pill 28 · stepper 32 · alvo mínimo de toque 44px.

### Raios, sombras, foco, movimento
| Token | Valor |
|---|---|
| `rounded-control` | 8px (botões, inputs) — abas internas 6px |
| `rounded-card` | 12px (cards, modais, alertas) |
| `rounded-pill` | 999px |
| `shadow-card` | `0 1px 2px rgba(15,23,42,.04)` |
| `shadow-raised` | `0 8px 24px rgba(15,23,42,.08)` (hover de card) |
| `shadow-overlay` | `0 24px 48px rgba(15,23,42,.16)` (modal, drawer) |
| Foco | outline 2px `#2563EB`, offset 2px (inputs: offset 0) |
| Movimento | fade 150ms, pop-in 180ms, slide 200ms, shimmer 1,4s; desligado com `prefers-reduced-motion` |

---

## 4. Textos de interface por tela (copy exata)

### Global (Layout / Header / rodapé)
- Link de pular: "Pular para o conteúdo"
- Marca: "E-Commerce Platform" (a partir de 1024px; abaixo, só o ícone) · aria: "E-Commerce Platform, página inicial"
- Navegação: "Catálogo" (oculto < 640px) · "Meus pedidos" (logado)
- Logado: "Olá, **{primeiro nome}**" (≥ 1024px) · botão "Sair" (só ícone < 640px)
- Deslogado: botão "Entrar"
- Carrinho: "Carrinho" + badge `{n}` (99+) · aria: "Carrinho de compras, {n} item|itens"
- Rodapé: "© {ano} E-Commerce Platform" · "Design System"
- Sessão expirada (global): **"Sua sessão expirou. Faça login novamente para continuar."** / "Seus itens continuam salvos." / [Entrar novamente] / fechar aviso

### Catálogo `/`
- H1 "Produtos" · subtítulo "Tecnologia com estoque e preço atualizados."
- Filtros: "Filtros" (mobile: botão "Filtros ({n})") · "Disponibilidade" → "Somente disponíveis" · "Ofertas" → "Com desconto" · "Preço (R$)" → "Mínimo" (placeholder "0") / "Máximo" (placeholder "Sem limite") · [Limpar filtros]
- Busca: rótulo "Buscar produtos" · placeholder "Buscar por nome ou descrição"
- Ordenação: "Ordenar por" → "Disponíveis primeiro" · "Menor preço" · "Maior preço" · "Nome (A–Z)"
- Contagem: "{n} produto encontrado" / "{n} produtos encontrados" · carregando: "Carregando produtos…"
- Card: pills "Disponível" · "Última unidade" · "Últimas {n} unidades" · "Esgotado" · "−{n}%"; "{n} no carrinho"; botões "Adicionar" · "Adicionado" · "Esgotado" · "Máximo no carrinho" · loading "Adicionando…"; aria "Adicionar {produto} ao carrinho"; sr-only "Preço anterior:" / "Preço atual:"
- Anúncio (sr-only): "{produto} adicionado ao carrinho."
- Vazio de busca: "Nenhum produto encontrado." / "Tente outro termo ou remova filtros." / [Limpar filtros]
- Catálogo vazio: "Nenhum produto cadastrado ainda."
- Erro: "Não foi possível carregar os produtos." / "Tente novamente em instantes." (ou mensagem de conexão) / [Tentar novamente]
- Fallback se a API exigir login: "Entre na sua conta para ver os produtos." / "Seus itens no carrinho continuam salvos." / [Entrar] [Criar conta]

### Carrinho lateral
- Título "Carrinho de compras" · fechar (aria "Fechar carrinho")
- Vazio: "Seu carrinho está vazio." / "Adicione produtos do catálogo." / [Ver produtos]
- Item: "{produto}" · "{preço} cada" + preço original riscado · total da linha · [−] [n] [+] · [Remover]; aria "Quantidade de {produto}", "Diminuir quantidade" / "Remover item" (no 1), "Aumentar quantidade" / "Quantidade máxima em estoque"
- Problemas: "Produto esgotado. Remova para continuar." · "Só há {n} em estoque."
- Rodapé: "Subtotal ({n} item|itens)" · "{valor}" · "O total final é confirmado ao criar o pedido." · [Finalizar Compra] · [Continuar comprando]

### Entrar / Criar Conta (modal)
- Título: "Entrar" | "Criar conta" · abas "Entrar" | "Criar Conta"
- Descrição por contexto: checkout → "Entre ou crie sua conta para finalizar a compra." · sessão expirada → "Sua sessão expirou. Faça login novamente para continuar."
- Aviso (com itens no carrinho): **"Seus itens continuam salvos."** + (checkout/expirada) "Depois de entrar, você continua a compra de onde parou."
- Entrar: "E-mail" (dica "Também aceita seu nome de usuário.") · "Senha" · [Entrar] → "Entrando…" · "Ainda não tem conta? **Criar conta**"
- Criar conta: "Nome" · "E-mail" · "Senha" (dica "Mínimo de 8 caracteres.") · [Criar conta] → "Criando conta…" · "Já tem conta? **Entrar**"
- Senha: aria "Mostrar senha" / "Ocultar senha"
- Erros inline: "Informe seu e-mail." · "Informe sua senha." · "Informe seu nome." · "Digite um e-mail válido. Ex.: nome@email.com" · "Crie uma senha." · "A senha precisa ter pelo menos 8 caracteres." · "A senha pode ter no máximo 100 caracteres." · "A senha precisa ter entre 8 e 100 caracteres." · "Já existe uma conta com este e-mail. Use a aba Entrar."
- Erros de formulário: "E-mail ou senha incorretos." · "Esta conta está desativada." · "Não foi possível entrar. Tente novamente." · "Não foi possível criar a conta. Tente novamente." · "Não foi possível conectar à loja. Verifique sua conexão e tente novamente."

### Checkout `/checkout`
- Voltar: "Continuar comprando" · H1 "Finalizar compra" · Stepper "Pedido" → "Pagamento" (sr-only "(concluída)" / "(etapa atual)")
- Carrinho vazio: "Seu carrinho está vazio." / "Adicione produtos para finalizar a compra." / [Ver produtos]
- Passo 1: "1. Revise seu pedido" · [Editar carrinho] · linhas compactas
  - Deslogado: "Entre para finalizar a compra." / "Seus itens continuam salvos." / [Entrar] [Criar conta]
  - [Confirmar pedido] → "Criando pedido…" · após erro: [Tentar novamente]
  - Erros: "Sem conexão com a loja." / "Verifique sua internet e tente novamente. Seus itens continuam salvos." · "Não foi possível criar o pedido." / "Confira os itens e tente novamente. Seus itens continuam salvos." · "Ajuste o carrinho para continuar." / "Há itens sem estoque suficiente."
- Passo 2: "Pedido #{id} criado." / "Falta só o pagamento. O pedido fica salvo em Meus pedidos." · "2. Pagamento" · "Confirme o pagamento do valor total do pedido." · "Valor a pagar" {valor}
  - [🔒 Pagar {valor}] → "Processando…" · após falha: [Tentar novamente] · (pedido aberto de Meus pedidos) [Voltar ao carrinho]
  - Processando: "Processando pagamento…" / "Não feche esta página."
  - Falha: "O pagamento não foi concluído." / "Seu pedido #{id} continua salvo. Tente novamente."
  - Sem conexão: "Sem conexão com a loja." / "O pagamento não foi enviado. Verifique sua internet e tente novamente."
  - Sessão expirada: "Sua sessão expirou. Faça login novamente para continuar." / "Seus itens e o pedido #{id} continuam salvos." / [Entrar novamente]
- Resumo: "Resumo" · "Pedido #{id}" · "{n}× {produto}" {valor} · "Subtotal" | "Total" "({n} itens)" · "O total é confirmado ao criar o pedido." | "Total confirmado pela loja."

### Confirmação `/pedidos/{id}/confirmacao`
- H1 "Pagamento confirmado" · "Pedido #{id} pago em {dd/mm/aaaa, hh:mm}." · pill "Pago"
- "Pagamento" #{id} · "Valor pago" {valor} · "Itens" (tabela) · fallback "Os itens aparecem em Meus pedidos."
- [Ver meus pedidos] [Continuar comprando]
- Deslogado: "Entre para ver a confirmação do pedido."

### Meus pedidos `/pedidos`
- H1 "Meus pedidos" · "Acompanhe, pague ou cancele seus pedidos."
- Linha: "Pedido #{id}" + pill · "{n} item|itens · {produto 1}, {produto 2} e mais {n}" · "Pago em {data}" · {total} · [Detalhes] · (aguardando) [Pagar] [Cancelar]
- Após cancelar: "Pedido #{id} cancelado." (fechável)
- Vazio: "Você ainda não tem pedidos." / [Ver produtos]
- Erro: "Não foi possível carregar seus pedidos." / [Tentar novamente]
- Deslogado: "Entre para ver seus pedidos." / [Entrar] [Criar conta]

### Detalhe `/pedidos/{id}`
- Voltar "Meus pedidos" · H1 "Pedido #{id}" + pill
- Pago: "Pago em {data}." / "Pagamento #{id} · {valor}" · Aguardando: "Este pedido aguarda pagamento."
- Tabela: "Produto" · "Qtd." · "Preço unit." · "Total" · rodapé "Total"
- Aguardando: [Cancelar pedido] [Pagar {valor}] · Cancelado/Pago: sem ações
- Após cancelar: "Pedido #{id} cancelado."
- Erro: "Não encontramos este pedido." / "Confira o número ou volte para Meus pedidos." / [Tentar novamente] · deslogado: "Entre para ver este pedido."

### Modal de cancelamento
- Título "Cancelar pedido #{id}?" · "Esta ação não pode ser desfeita." · "Itens" {n} · "Total" {valor}
- [Manter pedido] (foco inicial) · [Cancelar pedido] (Danger) → "Cancelando…"
- Erro: "Não foi possível cancelar o pedido." / "Tente novamente em instantes." · sessão: "Sua sessão expirou…" / "O pedido não foi cancelado."

### 404
- "Página não encontrada." / "O endereço pode estar incorreto." / [Ir para o catálogo]

---

## 5. Mapa de navegação

```mermaid
flowchart LR
  CAT["/ Catálogo"] -- "Adicionar" --> CAT
  CAT -- "Carrinho (header)" --> CART(["Carrinho lateral"])
  CART -- "Ver produtos / Continuar comprando / Esc" --> CAT
  CART -- "Finalizar Compra" --> CHK["/checkout"]
  CHK -- "deslogado: modal abre sozinho" --> AUTH(["Entrar / Criar Conta"])
  AUTH -- "sucesso: fecha, permanece na tela" --> CHK
  CHK -- "Editar carrinho" --> CART
  CHK -- "Confirmar pedido (POST /api/pedidos)" --> CHK2["/checkout · passo 2"]
  CHK2 -- "Pagar (POST /api/pagamentos) 201" --> CONF["/pedidos/:id/confirmacao"]
  CHK2 -- "500 → falha, Tentar novamente" --> CHK2
  CHK2 -- "401/403 → Entrar novamente" --> AUTH
  CONF -- "Ver meus pedidos" --> ORD["/pedidos"]
  CONF -- "Continuar comprando" --> CAT
  ORD -- "Detalhes" --> DET["/pedidos/:id"]
  ORD -- "Pagar" --> CHKP["/checkout?pedido=:id (passo 2)"]
  ORD -- "Cancelar" --> CAN(["Modal cancelar"])
  DET -- "Pagar {valor}" --> CHKP
  DET -- "Cancelar pedido" --> CAN
  CAN -- "Manter pedido / Esc" --> ORD
  CAN -- "Cancelar pedido (DELETE) → status Cancelado" --> ORD
  DET -- "Meus pedidos" --> ORD
```

| Origem | Ação | Destino |
|---|---|---|
| Header | Logo / "Catálogo" | `/` |
| Header | "Meus pedidos" | `/pedidos` |
| Header | "Entrar" | modal Entrar (fica na tela atual) |
| Header | "Sair" | logout; fica na tela atual (carrinho mantido) |
| Header | "Carrinho" | abre o drawer |
| Rodapé | "Design System" | `/design-system` |
| Catálogo | "Adicionar" | permanece; badge e contagem atualizam |
| Drawer | "Finalizar Compra" | fecha o drawer → `/checkout` |
| Checkout (deslogado) | ao entrar na rota | modal abre (motivo: checkout) |
| Checkout | "Continuar comprando" | `/` |
| Checkout passo 1 | "Confirmar pedido" | passo 2 (mesma rota) |
| Checkout passo 2 | "Pagar" com sucesso | `/pedidos/{id}/confirmacao` (replace; carrinho limpo) |
| Checkout passo 2 | "Voltar ao carrinho" (pedido de Meus pedidos) | passo 1 |
| Confirmação | "Ver meus pedidos" / "Continuar comprando" | `/pedidos` / `/` |
| Confirmação sem pagamento registrado | — | redireciona para `/pedidos/{id}` |
| Meus pedidos | "Detalhes" / "Pagar" / "Cancelar" | `/pedidos/{id}` / `/checkout?pedido={id}` / modal |
| Detalhe | "Meus pedidos" | `/pedidos` |
| Qualquer tela | 401/403 com token | alerta de sessão expirada → "Entrar novamente" abre o modal |

---

## 6. Endpoints por tela

Base: `VITE_API_URL` (ex.: `http://localhost:8080/api/v1`). Autenticação: `Authorization: Bearer {token}`.

| Tela / ação | Método e rota | Auth | Resposta usada |
|---|---|---|---|
| Catálogo (carregar) | `GET /produtos` | pública* | `ProductResponseDTO[]` |
| Carrinho (ao abrir: confere preço/estoque) | `GET /produtos` | pública* | `ProductResponseDTO[]` |
| Entrar | `POST /auth/client` `{username, password}` | — | `{token, id, username}` · 401 texto |
| Criar conta | `POST /client/` `{name, username(=email), email, password}` → em seguida `POST /auth/client` | — | 200 · 400 `{fields}` ou "Cliente já existe" |
| Header (nome) | `GET /cliente/profile` | Bearer | `{name, …}` |
| Checkout passo 1 | `POST /api/pedidos` `{itens:[{produtoId, quantidade}]}` | Bearer | `OrderResponseDTO` (201) |
| Checkout `?pedido=` | `GET /api/pedidos/{id}` | Bearer | `OrderResponseDTO` |
| Checkout passo 2 | `POST /api/pagamentos` `{pedidoId, price=total}` | Bearer | `PaymentResponseDTO` (201) · 500 = falha |
| Confirmação | `GET /api/pedidos/{id}` (+ pagamento salvo localmente) | Bearer | `OrderResponseDTO` |
| Meus pedidos | `GET /api/pedidos` + `GET /api/pedidos/historico` | Bearer | lista + cancelados |
| Detalhe | `GET /api/pedidos/{id}` + `GET /api/pedidos/historico` | Bearer | pedido + cancelados |
| Cancelar | `DELETE /api/pedidos/{id}` | Bearer | 204 |
| Design System | — (ferramenta altera só o token local) | — | — |

\* Público a partir do commit que libera `GET /produtos` (PR #25). Sem ele, o catálogo mostra o aviso "Entre na sua conta para ver os produtos."

**Persistência local (`localStorage`):** `ecp.cart.v1` (carrinho), `ecp.auth.v1` (sessão), `ecp.checkout.v1` (pedido em andamento), `ecp.payments.v1` (respostas de pagamento por cliente — usadas para o status "Pago", que a API não expõe).
