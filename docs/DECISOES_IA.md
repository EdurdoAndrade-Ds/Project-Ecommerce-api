# Decisões de IA — Front-end do E-Commerce Platform

Registro do prompt usado para gerar o front-end com IA (Claude Code) e das decisões de design e engenharia tomadas durante a implementação.

## 1. Prompt original

> Crie o front-end web do E-Commerce Platform, integrado à API REST do repo Project-Ecommerce-api (Java + Spring Boot, módulos cliente, produto, order, payment e auth JWT).
>
> **STACK**
> React + Vite + TypeScript + Tailwind + React Router. Fonte Inter (tabular-nums nos preços). URL da API em variável de ambiente (VITE_API_URL). Antes de codar, leia o repo da API para usar os endpoints e DTOs reais (/auth/cliente, /api/pedidos, /api/pagamentos, produtos). Não invente funcionalidades que a API não tem.
>
> **IDENTIDADE VISUAL (clean, moderna, confiável, loja de tecnologia)**
> - Fundo #F8FAFC, superfícies #FFFFFF, bordas #E2E8F0
> - Ação principal #2563EB (hover #1D4ED8); texto #0F172A e #475569
> - Semânticas: disponível/pago #16A34A, últimas unidades/pendente #D97706, esgotado/erro/cancelado #DC2626
> - Grid base 8pt, 12 colunas, desktop 1440x900, raios 8px (botões/inputs), 12px (cards/modais), 999px (pills). Alvos de toque >= 44px, anel de foco visível de 2px.
> - Sem banners promocionais nem poluição visual. Textos curtos (WCAG 2.2 / COGA). Ex.: "Carrinho de compras", "Sua sessão expirou. Faça login novamente para continuar."
>
> **TELAS E MÓDULOS**
> 1. Catálogo (público): busca, filtros, grade com nome, descrição curta, preço, estado de estoque e botão "Adicionar".
> 2. Carrinho lateral (Drawer): itens, ajuste de quantidade, remover, subtotal, "Finalizar Compra". Persistir em localStorage; itens mantidos antes e depois do login.
> 3. Autenticação: modal com abas "Entrar" e "Criar Conta" (nome, e-mail, senha), aviso "Seus itens continuam salvos" e retorno direto ao checkout. JWT enviado como Bearer.
> 4. Checkout em Stepper de 2 passos: 1. Pedido (POST /api/pedidos) e 2. Pagamento (POST /api/pagamentos), com resumo do pedido e feedback claro.
> 5. Confirmação e Meus Pedidos (autenticado): lista com StatusPill, detalhes e modal de confirmação antes de cancelar.
>
> **ESTADOS (todos devem existir de verdade)**
> - Catálogo/Carrinho: skeleton, disponível, últimas unidades, esgotado (botão desabilitado), carrinho vazio e preenchido.
> - Formulários: vazio, focado, preenchido, erro inline de validação, carregando ao enviar.
> - Pedido/Pagamento: processando, pago, falha no pagamento, sessão expirada (401/403) com AlertBanner e botão de login que não perde o carrinho.
> - Cancelamento: modal aberto, cancelado, pedido já cancelado/concluído (ação oculta).
>
> **COMPONENTES BASE**
> Button (Primary, Secondary, Danger), InputField, ProductCard, StatusPill, AlertBanner. Cada um com estados Default, Hover, Focus, Loading, Disabled, Error e Skeleton.
>
> **ENTREGAS EXTRAS**
> - Uma página /design-system listando tokens, componentes e estados (para tirar prints para o Figma e para o PPT).
> - Arquivo docs/TESTE_USUARIO.md com 4 tarefas (T1 buscar produto e montar carrinho; T2 ir ao checkout deslogado, autenticar e conferir itens; T3 pagar e interpretar alerta de sessão expirada; T4 consultar e cancelar pedido), métricas (taxa de conclusão, tempo, erros, clareza 1 a 5) e tabela Antes vs. Depois em branco.
> - Arquivo docs/DECISOES_IA.md registrando este prompt e as decisões de design tomadas.
>
> Trabalhe em etapas, rode o app ao final de cada módulo e resuma o que foi feito no fim.

**Instrução complementar (durante a execução):** "pode continuar, e libera o GET /produtos na API".

## 2. Leitura da API: o que o código realmente oferece

Antes de codar, os controllers, DTOs, serviços e o `SecurityConfig` foram lidos e cada endpoint foi exercitado com `curl` contra a API rodando localmente com PostgreSQL.

| Necessidade do front | Endpoint real | Observação |
|---|---|---|
| Base URL | `server.servlet.context-path=/api/v1` | `VITE_API_URL=http://localhost:8080/api/v1` |
| Login | `POST /auth/client` | O prompt citava `/auth/cliente`; o caminho real é `/auth/client`. Aceita usuário **ou** e-mail no campo `username`. 401 devolve texto simples. |
| Cadastro | `POST /client/` | `CreateClientDTO` exige `name`, `username` (sem espaços), `email`, `password` (8–100). 400 devolve `{fields: {...}}` ou o texto "Cliente já existe". |
| Perfil (nome no header) | `GET /cliente/profile` | |
| Catálogo | `GET /produtos` | `ProductResponseDTO`: `nome`, `descricao`, `preco`, `estoque`, `discountPercentage`, `discountedPrice`. Sem imagens, categorias, paginação ou busca no servidor. |
| Criar pedido | `POST /api/pedidos` `{itens:[{produtoId, quantidade}]}` | O total é calculado no servidor com `discountedPrice`. Não valida nem baixa estoque. |
| Listar pedidos | `GET /api/pedidos` | `OrderResponseDTO` **não tem status nem data**. |
| Cancelados | `GET /api/pedidos/historico` | Devolve só os pedidos cancelados. |
| Detalhe | `GET /api/pedidos/{id}` | |
| Cancelar | `DELETE /api/pedidos/{id}` | 204. A API permite cancelar mesmo depois de pago. |
| Pagar | `POST /api/pagamentos` `{pedidoId, price}` | `price` precisa ser **igual** ao total. Não há método de pagamento nem endpoint para consultar pagamentos. Erros de regra viram 500 genérico. |
| Sessão | JWT HS256, 24h | Token inválido ou expirado → **401**; sem token em rota protegida → **403**. |

## 3. Decisões de produto (fidelidade à API)

1. **Catálogo público.** A API exigia login até para `GET /produtos`. A pedido do usuário, o `SecurityConfig` passou a liberar **somente leitura** (`GET /produtos` e `GET /produtos/**`). Escrita (`POST/PUT/DELETE`) continua protegida. Dois testes foram adicionados ao `SecurityConfigTest`, e a suíte completa (260 testes) passa. Se o front apontar para uma API sem essa mudança, ele mostra "Entre na sua conta para ver os produtos." em vez de quebrar.
2. **Cadastro só com nome, e-mail e senha.** A API exige `username`; o front envia o próprio e-mail como `username` (sem espaços, único). Assim o cliente só precisa lembrar do e-mail, e o login por e-mail funciona porque a API aceita usuário ou e-mail.
3. **Status do pedido derivado, não inventado.** Como o DTO não tem status:
   - **Cancelado**: o id aparece em `GET /api/pedidos/historico`;
   - **Pago**: a resposta real de `POST /api/pagamentos` (`PaymentResponseDTO`) fica registrada no `localStorage`, por cliente;
   - **Aguardando pagamento**: os demais casos (equivale ao `CRIADO` do enum `OrderStatus`).
   Limitação conhecida: um pagamento feito em outro navegador aparece como "Aguardando pagamento". A correção ideal é expor `status` no `OrderResponseDTO`.
4. **Ação de cancelar oculta** para pedidos cancelados e pagos ("concluídos"), embora a API aceite cancelar pago. Evita estado inconsistente para o cliente.
5. **Pagamento sem formulário de cartão.** A API não recebe dados de pagamento, então o passo 2 mostra só o valor e o botão "Pagar R$ X". O valor enviado é o `total` devolvido pelo servidor, nunca o subtotal calculado no front.
6. **Sem imagens de produto.** O DTO não tem imagem; o card não usa fotos falsas. A hierarquia fica com estoque → nome → descrição → preço → ação.
7. **Busca, filtros e ordenação no cliente.** A API não tem parâmetros de consulta; o front filtra a lista real (nome/descrição sem acento, somente disponíveis, com desconto, faixa de preço, ordenação). Os filtros ficam na URL (`?busca=…`) para poderem ser compartilhados.
8. **"Últimas unidades" = estoque de 1 a 5.** O limite é uma regra de UX do front (`LOW_STOCK_THRESHOLD`). A quantidade no carrinho é limitada ao estoque, e "Máximo no carrinho" desabilita o botão quando o limite é atingido.
9. **"Pagar" a partir de Meus pedidos.** Usa o mesmo endpoint real (`/checkout?pedido=ID`). Isso permite recuperar falhas de pagamento sem criar pedido duplicado.

## 4. Decisões de fluxo e estado

- **O carrinho nunca é apagado por autenticação.** Ele fica em `localStorage` (`ecp.cart.v1`), separado da sessão (`ecp.auth.v1`). Logout, login, 401 e 403 só mexem no token.
- **O carrinho é limpo apenas após pagamento confirmado**, não ao criar o pedido. Se o pagamento falhar ou a sessão expirar, nada se perde.
- **Pedido em andamento persistido** (`ecp.checkout.v1`) com a "assinatura" do carrinho. Se o cliente alterar o carrinho, o checkout volta ao passo 1. O pedido antigo continua em Meus pedidos como "Aguardando pagamento".
- **Sessão expirada global.** O cliente HTTP dispara o evento quando recebe 401/403 *com* token. O header mostra o AlertBanner em qualquer página. No checkout e em Meus pedidos, o alerta aparece no contexto da ação ("Seus itens e o pedido #12 continuam salvos."). Ao entrar de novo, o alerta some e o botão volta a "Pagar".
- **Retorno direto ao checkout.** "Finalizar Compra" sempre navega para `/checkout`; se não houver sessão, o modal de acesso abre por cima e, ao concluir, o usuário já está no checkout.
- **Token com `exp` vencido** é detectado ao abrir o app (decodificação local, sem validar assinatura) e tratado como sessão expirada.
- **Ferramenta de teste** em `/design-system#ferramentas` invalida o token para gerar um 401 **real** (apoio à T3), sem estados falsos no produto.

## 5. Decisões visuais

- **Tokens** centralizados em `tailwind.config.js` (canvas, surface, line, ink, primary, success, warning, danger) com os hexadecimais do briefing.
- **Contraste (WCAG 2.2 AA):** `#16A34A` e `#D97706` sobre branco ficam abaixo de 4,5:1 para texto pequeno. Eles continuam como cor de **ponto, borda e ícone**, e o texto das pills usa tons mais escuros da mesma família: `#15803D` (sucesso) e `#B45309` (atenção). `#DC2626` passa para texto grande; mensagens inline usam `#B91C1C`.
- **A cor nunca é o único sinal:** toda pill tem texto ("Esgotado", "Pago"…), todo erro tem ícone + frase.
- **Tipografia:** Inter variável auto-hospedada (`@fontsource-variable/inter`, sem CDN). Preços com `font-variant-numeric: tabular-nums`. Escala 32/28/20/17/15/14.
- **8pt e 12 colunas:** margens de 80px e gutter de 24px no desktop 1440; filtros em 3 colunas e grade em 9 (3 cards por linha).
- **Alvos de toque:** botões de 48px (md) e 44px (sm e ícone), stepper de quantidade de 44×44, links de navegação com `min-h-11`.
- **Foco:** `outline` de 2px `#2563EB` com 2px de afastamento em todo elemento interativo (`:focus-visible`).
- **Raios:** 8px em controles, 12px em cards e modais, 999px em pills.
- **Sem poluição:** nenhum banner promocional; o desconto aparece só como pill "−10%" e preço anterior riscado.
- **Movimento:** animações curtas (150–200ms) e `prefers-reduced-motion` respeitado.

## 6. Acessibilidade e linguagem (WCAG 2.2 / COGA)

- Modal e Drawer com `role="dialog"`, `aria-modal`, focus trap, `Esc` fecha e o foco volta ao elemento de origem. O cancelamento usa `role="alertdialog"` com foco inicial em **"Manter pedido"** (a opção segura).
- Erros de formulário inline, ligados por `aria-describedby`, `aria-invalid` e foco no primeiro campo com erro.
- AlertBanner: `role="alert"` para erro e atenção, `role="status"` para informação e sucesso. Contagem de resultados e "adicionado ao carrinho" anunciados via `aria-live`.
- "Pular para o conteúdo", `aria-current="step"` no Stepper, rótulos de botão com contexto ("Adicionar Mouse Sem Fio ao carrinho").
- Mensagens curtas, uma ideia por frase, sempre dizendo **o que aconteceu** e **o que fazer** ("O pagamento não foi concluído. Seu pedido #12 continua salvo. Tente novamente.").
- Mensagens técnicas da API (por exemplo, "Erro interno do servidor") nunca são mostradas ao cliente.

## 7. Componentes e estados

| Componente | Default | Hover | Focus | Loading | Disabled | Error | Skeleton |
|---|---|---|---|---|---|---|---|
| Button (Primary/Secondary/Danger) | ✓ | ✓ | ✓ | spinner + texto | ✓ | borda vermelha | ✓ |
| InputField | ✓ | ✓ | ✓ | spinner | ✓ | inline + ícone | ✓ |
| ProductCard | disponível | elevação | anel | botão carregando | esgotado / máximo | mensagem inline | ✓ |
| StatusPill | ✓ | não interativo | não interativo | "Processando" | neutro | danger | ✓ |
| AlertBanner | info/sucesso | botões | botões | spinner | ação desabilitada | erro | ✓ |

Os estados Hover e Focus são forçados em `/design-system` via `data-force`, apenas para gerar prints. No app, eles vêm de `:hover` e `:focus-visible`.

## 8. Verificação

Cada módulo foi rodado no navegador (Playwright, 1440×900) contra a API real:
- Catálogo público e filtros, estados de estoque, limite de quantidade, carrinho persistido após logout.
- Checkout deslogado → cadastro → passo 1 → pedido criado (201) → token invalidado → 401 → alerta + modal "Sua sessão expirou" → novo login mantém o passo 2 → falha real de pagamento (pedido cancelado, 500) → novo pedido → "Processando…" → confirmação → carrinho limpo.
- Meus pedidos: Pago / Aguardando / Cancelado, modal com foco em "Manter pedido", ação oculta após cancelar e no detalhe.
- Sem rolagem horizontal em 390px de largura.

## 9. Sugestões para a API (fora do escopo do front)

1. Expor `status` (`CRIADO/PAGO/CANCELADO`) e `dateCreate` no `OrderResponseDTO`.
2. Endpoint para consultar pagamentos do pedido (`GET /api/pagamentos?pedidoId=`).
3. Validar e baixar estoque em `POST /api/pedidos`; bloquear cancelamento de pedido pago.
4. Trocar `RuntimeException` → 500 por 400/404/409 com mensagem estruturada.
5. Devolver 401 (em vez de 403) para rota protegida sem token.
