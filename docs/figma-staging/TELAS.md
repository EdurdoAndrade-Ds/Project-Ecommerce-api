# TELAS — E-Commerce Platform (Web)

Gerado por `node tools/figma-staging/capture.mjs --docs` a partir de `tools/figma-staging/screens.mjs`.
Fonte: frontend/ (React + Vite + Tailwind); docs/TESTE_USUARIO.md; docs/DECISOES_IA.md. Desktop 1440x900 e mobile 390x844 (PNG com deviceScaleFactor 2).
Os dados são fictícios (fixtures em `tools/figma-staging/fixtures/`); a API é simulada com `page.route()`.

Total: **63 telas/estados** (cada um com 1 PNG e 1 HTML). As seções 09, 10 e 11 não têm imagem própria e aparecem nas tabelas abaixo.

- **05 Catálogo e Telas principais**: 6 telas com imagem
- **06 Fluxos (auth, checkout, confirmação, pedidos)**: 12 telas com imagem
- **07 Estados e erros**: 31 telas com imagem
- **08 Mobile**: 11 telas com imagem
- **09 Protótipo**: 0 telas com imagem
- **10 Teste de usuário**: 0 telas com imagem
- **11 Antes vs. Depois**: 0 telas com imagem
- **12 Protótipos e Handoff**: 3 telas com imagem

## Telas capturadas

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 05-01 | 05 Catálogo e Telas principais | `catalogo-visitante` — Catálogo público com 8 produtos: disponível, desconto, últimas unidades e esgotado | `/` | 1440x900 | Abrir / sem sessão; GET /produtos simulado com fixtures/produtos.json |
| 05-02 | 05 Catálogo e Telas principais | `catalogo-logado-com-carrinho` — Catálogo com cliente logado ("Olá, Ana"), selo do carrinho e "N no carrinho" nos cards | `/` | 1440x900 | localStorage ecp.auth.v1 (token fictício) e ecp.cart.v1 com 2 itens |
| 05-03 | 05 Catálogo e Telas principais | `catalogo-filtros-ativos` — Filtro "Somente disponíveis" ligado, ordenado por menor preço, botão "Limpar filtros" visível | `/?disponiveis=1&ordem=menor-preco` | 1440x900 | Parâmetros de URL ?disponiveis=1&ordem=menor-preco |
| 05-04 | 05 Catálogo e Telas principais | `meus-pedidos-lista` — Lista com 3 pedidos: Aguardando pagamento (#14), Cancelado (#13) e Pago (#12) | `/pedidos` | 1440x900 | Sessão semeada; GET /api/pedidos e /api/pedidos/historico simulados; pagamento #12 em ecp.payments.v1 |
| 05-05 | 05 Catálogo e Telas principais | `detalhe-pedido-pendente` — Pedido #14 aguardando pagamento, com itens, "Cancelar pedido" e "Pagar" | `/pedidos/14` | 1440x900 | Sessão semeada; GET /api/pedidos/14 simulado |
| 05-06 | 05 Catálogo e Telas principais | `catalogo-busca-e-ordenacao` — Busca "Samsung" com ordenação "Menor preço": 2 resultados, do mais barato ao mais caro | `/` | 1440x900 | Digitar "Samsung" em "Buscar produtos" e escolher "Menor preço" em "Ordenar por" (vira ?busca=Samsung&ordem=menor-preco) |
| 06-01 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `catalogo-adicionar-item` — Depois de clicar "Adicionar": botão vira "Adicionado" (check) e o selo do carrinho mostra 1 | `/` | 1440x900 | Clique em "Adicionar iPhone 14 ao carrinho". O temporizador de 1,6 s do rótulo "Adicionado" é suspenso só nesta captura |
| 06-02 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `drawer-carrinho-com-itens` — Drawer do carrinho com 2 itens (um com desconto), subtotal e "Finalizar Compra" | `/` | 1440x900 | Clicar "Adicionar" em iPhone 14 e Dell XPS 13 e abrir o botão "Carrinho" |
| 06-03 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `modal-entrar` — Modal de acesso na aba "Entrar", campos vazios | `/` | 1440x900 | Clicar "Entrar" no cabeçalho |
| 06-04 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `modal-criar-conta-preenchido` — Modal na aba "Criar Conta" com nome, e-mail e senha preenchidos; aviso "Seus itens continuam salvos." | `/` | 1440x900 | Carrinho semeado; abrir Entrar, aba "Criar Conta" e digitar os campos (senha fictícia) |
| 06-05 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `checkout-deslogado-pede-acesso` — Checkout sem sessão: modal "Entre ou crie sua conta para finalizar a compra." abre sobre o passo 1 | `/checkout` | 1440x900 | Carrinho semeado e nenhuma sessão; o app abre o modal sozinho |
| 06-06 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `checkout-passo-1-revisar-pedido` — Passo 1 "Revise seu pedido": itens do carrinho, resumo e "Confirmar pedido" | `/checkout` | 1440x900 | Sessão e carrinho (2 itens) semeados |
| 06-07 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `checkout-passo-2-pagamento` — Passo 2 "Pagamento": "Pedido #15 criado.", valor a pagar e botão "Pagar" | `/checkout` | 1440x900 | Sessão e carrinho semeados; clicar "Confirmar pedido" (POST /api/pedidos simulado) |
| 06-08 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `confirmacao-pagamento` — Tela "Pagamento confirmado" com pill Pago, valor e itens do pedido #15 | `/checkout` | 1440x900 | Passo 1 → "Confirmar pedido" → "Pagar R$ 15.899,00" (POST /api/pagamentos simulado) |
| 06-09 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `modal-cancelar-pedido` — Modal "Cancelar pedido #14?" com "Esta ação não pode ser desfeita.", Manter pedido / Cancelar pedido | `/pedidos` | 1440x900 | Em Meus pedidos, clicar "Cancelar" no pedido #14 |
| 06-10 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `pedido-cancelado-sucesso` — Após confirmar: aviso "Pedido #14 cancelado." e pill Cancelado na lista | `/pedidos` | 1440x900 | Cancelar #14 e confirmar (DELETE /api/pedidos/14 simulado; /historico passa a incluir #14) |
| 06-11 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `detalhe-pedido-pago` — Pedido #12 pago: aviso "Pago em …", pagamento #7 e tabela de itens com preço de desconto | `/pedidos/12` | 1440x900 | Sessão e ecp.payments.v1 semeados |
| 06-12 | 06 Fluxos (auth, checkout, confirmação, pedidos) | `detalhe-pedido-cancelado` — Pedido #13 cancelado: pill "Cancelado", sem botões de ação | `/pedidos/13` | 1440x900 | Sessão semeada; GET /api/pedidos/historico simulado devolve o pedido #13 |
| 07-01 | 07 Estados e erros | `catalogo-carregando` — Skeletons dos 6 cards enquanto os produtos carregam | `/` | 1440x900 | GET /produtos nunca responde ("hang") |
| 07-02 | 07 Estados e erros | `catalogo-erro` — AlertBanner de erro "Não foi possível carregar os produtos." com "Tentar novamente" | `/` | 1440x900 | GET /produtos responde 500 |
| 07-03 | 07 Estados e erros | `catalogo-vazio` — "Nenhum produto cadastrado ainda." | `/` | 1440x900 | GET /produtos responde lista vazia |
| 07-04 | 07 Estados e erros | `catalogo-sem-resultados` — "Nenhum produto encontrado." com "Limpar filtros" | `/?busca=zzzz` | 1440x900 | Parâmetro de URL ?busca=zzzz |
| 07-05 | 07 Estados e erros | `catalogo-exige-login` — "Entre na sua conta para ver os produtos." (API que ainda exige login) | `/` | 1440x900 | GET /produtos responde 403 |
| 07-06 | 07 Estados e erros | `carrinho-vazio` — Drawer com "Seu carrinho está vazio." e "Ver produtos" | `/` | 1440x900 | Abrir o carrinho sem itens |
| 07-07 | 07 Estados e erros | `carrinho-item-esgotado` — Drawer com item sem estoque: "Produto esgotado. Remova para continuar." e "Finalizar Compra" desabilitado | `/` | 1440x900 | Carrinho semeado com o Smartwatch (estoque 0 na fixture) |
| 07-08 | 07 Estados e erros | `checkout-carrinho-vazio` — "Seu carrinho está vazio." na página de checkout | `/checkout` | 1440x900 | Abrir /checkout sem itens no carrinho |
| 07-09 | 07 Estados e erros | `checkout-falha-pagamento` — Passo 2 com erro: "O pagamento não foi concluído. Seu pedido #15 continua salvo." e botão "Tentar novamente" com borda de erro | `/checkout` | 1440x900 | POST /api/pagamentos responde 500; clicar "Pagar" |
| 07-10 | 07 Estados e erros | `checkout-sessao-expirada` — Passo 2: "Sua sessão expirou. Faça login novamente para continuar." com "Entrar novamente"; botão Pagar desabilitado | `/checkout` | 1440x900 | POST /api/pagamentos responde 401 com token salvo (o app marca a sessão como expirada) |
| 07-11 | 07 Estados e erros | `checkout-processando-pagamento` — "Processando pagamento…" com botão em carregamento ("Processando…") | `/checkout` | 1440x900 | POST /api/pagamentos nunca responde ("hang"); animações pausadas (spinner estático) |
| 07-12 | 07 Estados e erros | `checkout-sem-conexao` — "Sem conexão com a loja." — o pagamento não foi enviado | `/checkout` | 1440x900 | POST /api/pagamentos falha na rede (abort) |
| 07-13 | 07 Estados e erros | `checkout-erro-criar-pedido` — Passo 1: "Não foi possível criar o pedido." e botão "Tentar novamente" | `/checkout` | 1440x900 | POST /api/pedidos responde 500; clicar "Confirmar pedido" |
| 07-14 | 07 Estados e erros | `modal-entrar-validacao` — Erros inline nos campos: "Informe seu e-mail." e "Informe sua senha." | `/` | 1440x900 | Abrir Entrar e enviar o formulário vazio |
| 07-15 | 07 Estados e erros | `modal-entrar-credenciais-invalidas` — Alerta "E-mail ou senha incorretos." no topo do formulário | `/` | 1440x900 | POST /auth/client responde 401 para a senha digitada |
| 07-16 | 07 Estados e erros | `modal-criar-conta-email-existente` — Erro no campo e-mail: "Já existe uma conta com este e-mail. Use a aba Entrar." | `/` | 1440x900 | POST /client/ responde 400 "Cliente já existe" |
| 07-29 | 07 Estados e erros | `modal-criar-conta-validacao` — Erros inline do cadastro: "Digite um e-mail válido. Ex.: nome@email.com" e "A senha precisa ter pelo menos 8 caracteres." | `/` | 1440x900 | Criar Conta com nome "Ana", e-mail "ana" e senha "123" e enviar |
| 07-30 | 07 Estados e erros | `modal-entrar-sem-conexao` — Alerta "Não foi possível conectar à loja. Verifique sua conexão e tente novamente." no modal Entrar | `/` | 1440x900 | POST /auth/client falha na rede (page.route abort) |
| 07-31 | 07 Estados e erros | `modal-entrar-conta-desativada` — Alerta "Esta conta está desativada." no modal Entrar | `/` | 1440x900 | POST /auth/client responde 401 com texto contendo "desativado" |
| 07-17 | 07 Estados e erros | `pedidos-carregando` — Três skeletons de pedido | `/pedidos` | 1440x900 | Sessão semeada; GET /api/pedidos nunca responde |
| 07-18 | 07 Estados e erros | `pedidos-vazio` — "Você ainda não tem pedidos." com "Ver produtos" | `/pedidos` | 1440x900 | GET /api/pedidos responde lista vazia |
| 07-19 | 07 Estados e erros | `pedidos-erro` — "Não foi possível carregar seus pedidos." com "Tentar novamente" | `/pedidos` | 1440x900 | GET /api/pedidos responde 500 |
| 07-20 | 07 Estados e erros | `pedidos-exige-login` — "Entre para ver seus pedidos." com Entrar / Criar conta | `/pedidos` | 1440x900 | Abrir /pedidos sem sessão |
| 07-21 | 07 Estados e erros | `pedidos-sessao-expirada` — Aviso de sessão expirada em Meus pedidos, com "Entrar novamente" | `/pedidos` | 1440x900 | ecp.auth.v1 com token de exp vencido (o app detecta ao abrir) |
| 07-22 | 07 Estados e erros | `catalogo-sessao-expirada-global` — Aviso global de sessão expirada acima do catálogo (com botão de fechar) | `/` | 1440x900 | ecp.auth.v1 com token vencido; rota fora de /checkout e /pedidos |
| 07-23 | 07 Estados e erros | `modal-cancelar-erro` — Modal de cancelamento com "Não foi possível cancelar o pedido." | `/pedidos` | 1440x900 | DELETE /api/pedidos/14 responde 500 |
| 07-24 | 07 Estados e erros | `modal-cancelar-sessao-expirada` — Modal de cancelamento com aviso de sessão expirada ("O pedido não foi cancelado.") | `/pedidos` | 1440x900 | DELETE /api/pedidos/14 responde 401 |
| 07-25 | 07 Estados e erros | `pedido-nao-encontrado` — "Não encontramos este pedido." com "Tentar novamente" | `/pedidos/999` | 1440x900 | GET /api/pedidos/999 responde 404 |
| 07-26 | 07 Estados e erros | `pagina-nao-encontrada` — "Página não encontrada." com "Ir para o catálogo" | `/rota-inexistente` | 1440x900 | Abrir uma rota que não existe |
| 07-27 | 07 Estados e erros | `card-produto-hover` — Card do produto com hover (borda mais forte e sombra elevada) | `/` | 1440x900 | Mouse parado sobre o card do iPhone 14 |
| 07-28 | 07 Estados e erros | `botao-adicionar-foco-teclado` — Botão "Adicionar" com anel de foco de 2px (navegação por teclado) | `/` | 1440x900 | Foco por teclado no primeiro botão Adicionar |
| 08-01 | 08 Mobile | `catalogo-mobile` — Catálogo em 1 coluna, filtros recolhidos atrás do botão "Filtros" | `/` | 390x844 | Viewport 390x844 |
| 08-02 | 08 Mobile | `catalogo-filtros-abertos-mobile` — Painel de filtros expandido | `/` | 390x844 | Tocar em "Filtros" |
| 08-03 | 08 Mobile | `drawer-carrinho-mobile` — Drawer do carrinho em tela cheia com 2 itens | `/` | 390x844 | Carrinho semeado; tocar em "Carrinho" |
| 08-04 | 08 Mobile | `modal-entrar-mobile` — Modal de acesso como folha inferior (bottom sheet) | `/` | 390x844 | Tocar em "Entrar" |
| 08-05 | 08 Mobile | `checkout-passo-1-mobile` — Passo 1 em coluna única | `/checkout` | 390x844 | Sessão e carrinho semeados |
| 08-06 | 08 Mobile | `checkout-passo-2-mobile` — Passo 2 "Pagamento" em coluna única | `/checkout` | 390x844 | Clicar "Confirmar pedido" |
| 08-07 | 08 Mobile | `checkout-falha-pagamento-mobile` — Falha de pagamento no mobile | `/checkout` | 390x844 | POST /api/pagamentos responde 500 |
| 08-08 | 08 Mobile | `confirmacao-pagamento-mobile` — Pagamento confirmado no mobile | `/checkout` | 390x844 | Confirmar pedido e pagar |
| 08-09 | 08 Mobile | `meus-pedidos-mobile` — Lista de pedidos em cartões empilhados | `/pedidos` | 390x844 | Sessão e pagamento semeados |
| 08-10 | 08 Mobile | `modal-cancelar-mobile` — Modal de cancelamento como folha inferior | `/pedidos` | 390x844 | Tocar em "Cancelar" no pedido #14 |
| 08-11 | 08 Mobile | `sessao-expirada-pedidos-mobile` — Aviso de sessão expirada no mobile | `/pedidos` | 390x844 | Token vencido em ecp.auth.v1 |
| 12-01 | 12 Protótipos e Handoff | `design-system-tokens` — Seção Tokens da página /design-system (cores, tipografia, espaçamento, raios, elevação, grid) | `/design-system` | 1440x900 | Abrir /design-system; PNG recorta a seção #tokens (o HTML guarda a página inteira) |
| 12-02 | 12 Protótipos e Handoff | `design-system-componentes` — Seção Componentes: Button, InputField, ProductCard, StatusPill, AlertBanner, Stepper, QuantityStepper em todos os estados | `/design-system` | 1440x900 | Abrir /design-system; PNG recorta a seção #componentes (estados hover/foco usam data-force) |
| 12-03 | 12 Protótipos e Handoff | `design-system-padroes` — Seção Padrões de tela: carrinho vazio, confirmação de cancelamento e pagamento | `/design-system` | 1440x900 | Abrir /design-system; PNG recorta a seção #padroes |

## 09 Protótipo (ligações entre telas)

A seção 09 não tem telas próprias: ela liga as telas acima. As ligações abaixo foram lidas do código
(`Link`, `navigate`, `openCart`, `openAuth`) e também estão em `prototipo.json`.

| de | gatilho | para |
|---|---|---|
| 05-01 catalogo-visitante | Clicar "Adicionar" em um card (CatalogPage → CartContext.add) | 06-01 catalogo-adicionar-item |
| 06-01 catalogo-adicionar-item | Clicar no botão "Carrinho" do cabeçalho (UIContext.openCart) | 06-02 drawer-carrinho-com-itens |
| 05-01 catalogo-visitante | Clicar "Entrar" no cabeçalho (UIContext.openAuth) | 06-03 modal-entrar |
| 06-03 modal-entrar | Clicar na aba "Criar Conta" | 06-04 modal-criar-conta-preenchido |
| 06-03 modal-entrar | Enviar com e-mail/senha válidos (AuthContext.login) e fechar o modal | 05-02 catalogo-logado-com-carrinho |
| 06-04 modal-criar-conta-preenchido | Enviar "Criar conta" (AuthContext.register → login) e fechar o modal | 05-02 catalogo-logado-com-carrinho |
| 06-03 modal-entrar | Enviar formulário vazio | 07-14 modal-entrar-validacao |
| 06-03 modal-entrar | Enviar credenciais incorretas (401) | 07-15 modal-entrar-credenciais-invalidas |
| 06-04 modal-criar-conta-preenchido | Enviar e-mail já cadastrado (400 "Cliente já existe") | 07-16 modal-criar-conta-email-existente |
| 06-02 drawer-carrinho-com-itens | Clicar "Finalizar Compra" sem sessão (navigate /checkout; o modal abre sozinho) | 06-05 checkout-deslogado-pede-acesso |
| 06-02 drawer-carrinho-com-itens | Clicar "Finalizar Compra" com sessão (navigate /checkout) | 06-06 checkout-passo-1-revisar-pedido |
| 06-02 drawer-carrinho-com-itens | Clicar "Continuar comprando" (closeCart) | 05-02 catalogo-logado-com-carrinho |
| 05-01 catalogo-visitante | Abrir o carrinho sem itens | 07-06 carrinho-vazio |
| 06-05 checkout-deslogado-pede-acesso | Entrar com sucesso no modal (retorna ao checkout) | 06-06 checkout-passo-1-revisar-pedido |
| 06-06 checkout-passo-1-revisar-pedido | Clicar "Confirmar pedido" (POST /api/pedidos) | 06-07 checkout-passo-2-pagamento |
| 06-06 checkout-passo-1-revisar-pedido | Clicar "Confirmar pedido" e a API falha (500) | 07-13 checkout-erro-criar-pedido |
| 06-06 checkout-passo-1-revisar-pedido | Clicar "Editar carrinho" (UIContext.openCart) | 06-02 drawer-carrinho-com-itens |
| 06-07 checkout-passo-2-pagamento | Clicar "Pagar R$ …" com sucesso (POST /api/pagamentos → navigate /pedidos/:id/confirmacao) | 06-08 confirmacao-pagamento |
| 06-07 checkout-passo-2-pagamento | Clicar "Pagar" e a API responde 500 | 07-09 checkout-falha-pagamento |
| 06-07 checkout-passo-2-pagamento | Clicar "Pagar" e a API responde 401/403 | 07-10 checkout-sessao-expirada |
| 06-07 checkout-passo-2-pagamento | Clicar "Pagar" e a rede falha | 07-12 checkout-sem-conexao |
| 06-07 checkout-passo-2-pagamento | Clicar "Pagar" e a resposta demora | 07-11 checkout-processando-pagamento |
| 07-09 checkout-falha-pagamento | Clicar "Tentar novamente" e o pagamento é aceito | 06-08 confirmacao-pagamento |
| 07-10 checkout-sessao-expirada | Clicar "Entrar novamente" e entrar com sucesso | 06-07 checkout-passo-2-pagamento |
| 06-08 confirmacao-pagamento | Clicar "Ver meus pedidos" | 05-04 meus-pedidos-lista |
| 06-08 confirmacao-pagamento | Clicar "Continuar comprando" | 05-01 catalogo-visitante |
| 05-02 catalogo-logado-com-carrinho | Clicar "Meus pedidos" no cabeçalho | 05-04 meus-pedidos-lista |
| 05-04 meus-pedidos-lista | Clicar "Detalhes" no pedido #14 | 05-05 detalhe-pedido-pendente |
| 05-04 meus-pedidos-lista | Clicar "Detalhes" no pedido #12 | 06-11 detalhe-pedido-pago |
| 05-04 meus-pedidos-lista | Clicar "Cancelar" no pedido #14 | 06-09 modal-cancelar-pedido |
| 05-04 meus-pedidos-lista | Clicar "Pagar" no pedido #14 (navigate /checkout?pedido=14) | 06-07 checkout-passo-2-pagamento |
| 05-05 detalhe-pedido-pendente | Clicar "Cancelar pedido" | 06-09 modal-cancelar-pedido |
| 06-09 modal-cancelar-pedido | Clicar "Cancelar pedido" e confirmar (DELETE) | 06-10 pedido-cancelado-sucesso |
| 06-09 modal-cancelar-pedido | Confirmar e a API responde 500 | 07-23 modal-cancelar-erro |
| 06-09 modal-cancelar-pedido | Confirmar e a API responde 401/403 | 07-24 modal-cancelar-sessao-expirada |
| 06-09 modal-cancelar-pedido | Clicar "Manter pedido" ou Esc | 05-04 meus-pedidos-lista |
| 05-01 catalogo-visitante | Digitar no campo de busca / marcar filtros (parâmetros de URL) | 05-03 catalogo-filtros-ativos |
| 05-01 catalogo-visitante | Digitar "Samsung" na busca e escolher "Menor preço" (parâmetros busca e ordem) | 05-06 catalogo-busca-e-ordenacao |
| 05-03 catalogo-filtros-ativos | Busca sem resultado | 07-04 catalogo-sem-resultados |
| 05-04 meus-pedidos-lista | Clicar "Detalhes" no pedido #13 (cancelado) | 06-12 detalhe-pedido-cancelado |
| 06-04 modal-criar-conta-preenchido | Enviar cadastro com e-mail ou senha inválidos (validação no cliente) | 07-29 modal-criar-conta-validacao |
| 06-03 modal-entrar | Enviar login e a rede falha | 07-30 modal-entrar-sem-conexao |
| 06-03 modal-entrar | Enviar login de conta desativada (401 "desativado") | 07-31 modal-entrar-conta-desativada |
| 05-01 catalogo-visitante | Rodapé: "Design System" | 12-01 design-system-tokens |

## 10 Teste de usuário

A seção 10 reaproveita telas das seções 05 a 07 para cada tarefa de `docs/TESTE_USUARIO.md`.
Os resultados ainda não existem, por isso ficam como **[X]**.

| tarefa | telas de apoio | taxa de conclusão | tempo (s) | erros | clareza (1–5) |
|---|---|---|---|---|---|
| T1 — Buscar produto e montar carrinho | 05-01 catalogo-visitante; 06-01 catalogo-adicionar-item; 06-02 drawer-carrinho-com-itens | [X] | [X] | [X] | [X] |
| T2 — Ir ao checkout deslogado, autenticar e conferir itens | 06-05 checkout-deslogado-pede-acesso; 06-03 modal-entrar; 06-06 checkout-passo-1-revisar-pedido | [X] | [X] | [X] | [X] |
| T3 — Pagar e interpretar o alerta de sessão expirada | 06-07 checkout-passo-2-pagamento; 07-10 checkout-sessao-expirada; 06-08 confirmacao-pagamento | [X] | [X] | [X] | [X] |
| T4 — Consultar e cancelar pedido | 05-04 meus-pedidos-lista; 06-09 modal-cancelar-pedido; 06-10 pedido-cancelado-sucesso | [X] | [X] | [X] | [X] |

## 11 Antes vs. Depois

Não há captura "Antes": o histórico do git não tem versão anterior a um redesenho (o front nasceu no commit 697c144 e os seguintes só adicionam /design-system, ESLint e duas correções pontuais). As telas "Depois" são as das seções 05 a 08. As entradas 11-xx ficam como referência, sem imagem, e as métricas em [X].

| id | tela de referência | "Depois" | imagem do "Antes" |
|---|---|---|---|
| 11-01 | Catálogo: antes vs. depois | 05-01 catalogo-visitante | sem imagem (não existe) |
| 11-02 | Checkout passo 2: antes vs. depois | 06-07 checkout-passo-2-pagamento | sem imagem (não existe) |
| 11-03 | Meus pedidos: antes vs. depois | 05-04 meus-pedidos-lista | sem imagem (não existe) |
| 11-04 | Sessão expirada no checkout: antes vs. depois | 07-10 checkout-sessao-expirada | sem imagem (não existe) |
| 11-05 | Modal de cancelamento: antes vs. depois | 06-09 modal-cancelar-pedido | sem imagem (não existe) |

| Tarefa | Métrica | Antes | Depois | Variação |
|---|---|---|---|---|
| T1 — Buscar e montar carrinho | Taxa de conclusão (%) | [X] | [X] | [X] |
|  | Tempo médio (s) | [X] | [X] | [X] |
|  | Erros (média) | [X] | [X] | [X] |
|  | Clareza (média 1–5) | [X] | [X] | [X] |
| T2 — Checkout deslogado + autenticação | Taxa de conclusão (%) | [X] | [X] | [X] |
|  | Tempo médio (s) | [X] | [X] | [X] |
|  | Erros (média) | [X] | [X] | [X] |
|  | Clareza (média 1–5) | [X] | [X] | [X] |
| T3 — Pagamento + sessão expirada | Taxa de conclusão (%) | [X] | [X] | [X] |
|  | Tempo médio (s) | [X] | [X] | [X] |
|  | Erros (média) | [X] | [X] | [X] |
|  | Clareza (média 1–5) | [X] | [X] | [X] |
| T4 — Consultar e cancelar pedido | Taxa de conclusão (%) | [X] | [X] | [X] |
|  | Tempo médio (s) | [X] | [X] | [X] |
|  | Erros (média) | [X] | [X] | [X] |
|  | Clareza (média 1–5) | [X] | [X] | [X] |

## Itens não capturáveis

| item | motivo |
|---|---|
| Imagens de produto | O front não renderiza imagem de produto: o ProductCard e o carrinho só têm texto, pills e preço, e a API não devolve campo de imagem. O único <img> do app é o favicon.svg do cabeçalho (local). Nada foi inventado. |
| Lista aberta do "Ordenar por" | É um <select> nativo; o navegador desenha a lista fora do DOM e ela não aparece em screenshot nem no HTML. A ordenação aparece nas telas 05-03 e 05-06 pelo resultado. |
| Hover e foco nos HTMLs | Pseudo-estados de CSS não são serializáveis no HTML estático. Foram forçados por interação só em 07-27 (hover), 07-28 (foco por teclado) e em /design-system (data-force). |
| Pagamento "Pago" vindo da API | A API não expõe o status Pago: o front guarda a resposta do pagamento em ecp.payments.v1 (registro local) e mostra "Pago" a partir dela. As telas 05-04, 06-08 e 06-11 mostram exatamente isso, sem integração inventada. |
| Seção 11 — imagens do "Antes" | Não existe commit anterior a um redesenho (ver README). Entradas 11-xx ficam como referência, sem imagem; métricas [X]. |
| Seção 10 — resultados do teste de usuário | O teste não foi aplicado; docs/TESTE_USUARIO.md tem a tabela em branco. Todas as métricas ficam [X]. |
