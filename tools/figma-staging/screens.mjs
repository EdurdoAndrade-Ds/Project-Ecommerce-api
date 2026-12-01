/**
 * Fonte única das telas. TELAS.md e manifest.json são gerados a partir daqui
 * (node tools/figma-staging/capture.mjs --docs). Para adicionar uma tela,
 * acrescente um objeto em SCREENS (ver README.md).
 *
 * Campos: id, secao, nome, viewport, rota, estado, forcar, notas,
 *   storage  -> localStorage semeado antes do app carregar
 *   api      -> sobrescreve rotas da API simulada ('hang' | 'abort' | {status,json|text})
 *   run      -> interação feita no navegador antes da foto
 *   fullPage -> true (padrão) fotografa a página inteira; false só a janela (overlays)
 *   element  -> seletor CSS: fotografa só esse elemento
 */
import { CLIENTE, PRODUTOS, fakeToken, paymentsStorage } from './mock-api.mjs';

export const SECOES = {
  '05': '05 Catálogo e Telas principais',
  '06': '06 Fluxos (auth, checkout, confirmação, pedidos)',
  '07': '07 Estados e erros',
  '08': '08 Mobile',
  '09': '09 Protótipo',
  '10': '10 Teste de usuário',
  '11': '11 Antes vs. Depois',
  '12': '12 Protótipos e Handoff',
};

/* ------------------------------ Dados semeados --------------------------- */
const AUTH = { 'ecp.auth.v1': { token: fakeToken(), ...CLIENTE.sessao, name: CLIENTE.perfil.name } };
const AUTH_EXPIRADA = { 'ecp.auth.v1': { token: fakeToken({ expired: true }), ...CLIENTE.sessao, name: CLIENTE.perfil.name } };
const PAGAMENTOS = { 'ecp.payments.v1': paymentsStorage() };

const produto = (id) => PRODUTOS.find((p) => p.id === id);
const cartItem = (id, quantidade) => {
  const p = produto(id);
  const preco = p.discountedPrice ?? p.preco;
  return { produtoId: p.id, nome: p.nome, descricao: p.descricao, preco, precoOriginal: p.preco, estoque: p.estoque ?? 0, quantidade };
};
const CARRINHO = { 'ecp.cart.v1': [cartItem(1, 1), cartItem(4, 1)] }; // iPhone 14 + Dell XPS 13 (com desconto)
const CARRINHO_ESGOTADO = { 'ecp.cart.v1': [cartItem(1, 1), cartItem(8, 1)] }; // Smartwatch está sem estoque

/* ------------------------------ Helpers de UI ---------------------------- */
const catalogoPronto = (page) => page.getByText(/produtos? encontrados?/).waitFor();
const abrirCarrinho = async (page) => {
  await page.getByRole('button', { name: /^Carrinho de compras/ }).click();
  await page.getByRole('dialog', { name: 'Carrinho de compras' }).waitFor();
};
const confirmarPedido = async (page) => {
  await page.getByRole('button', { name: 'Confirmar pedido' }).click();
  await page.getByText('Pedido #15 criado.').waitFor();
};
const pagar = (page) => page.getByRole('button', { name: /^Pagar R\$/ }).click();
const abrirEntrar = async (page) => {
  await page.getByRole('button', { name: 'Entrar', exact: true }).first().click();
  await page.getByRole('dialog').waitFor();
};
/** Tab antes do foco: ativa :focus-visible como se fosse teclado. */
const focarPorTeclado = async (page, locator) => {
  await page.keyboard.press('Shift');
  await locator.focus();
};
const cancelarPedido14 = async (page) => {
  await page.getByRole('button', { name: 'Cancelar pedido 14' }).click();
  await page.getByRole('alertdialog').waitFor();
};
const confirmarCancelamento = (page) => page.getByRole('alertdialog').getByRole('button', { name: 'Cancelar pedido', exact: true }).click();
const semTimerAdicionado = `(() => { const st = window.setTimeout; window.setTimeout = (f, d, ...a) => (d === 1600 ? 0 : st(f, d, ...a)); })();`;

const D = 'desktop';
const M = 'mobile';

export const SCREENS = [
  /* ============================ 05 — Telas principais ===================== */
  {
    id: '05-01', secao: '05', nome: 'catalogo-visitante', viewport: D, rota: '/',
    estado: 'Catálogo público com 8 produtos: disponível, desconto, últimas unidades e esgotado',
    forcar: 'Abrir / sem sessão; GET /produtos simulado com fixtures/produtos.json',
    run: catalogoPronto,
  },
  {
    id: '05-02', secao: '05', nome: 'catalogo-logado-com-carrinho', viewport: D, rota: '/',
    estado: 'Catálogo com cliente logado ("Olá, Ana"), selo do carrinho e "N no carrinho" nos cards',
    forcar: 'localStorage ecp.auth.v1 (token fictício) e ecp.cart.v1 com 2 itens',
    storage: { ...AUTH, ...CARRINHO },
    run: async (page) => {
      await catalogoPronto(page);
      await page.getByText('Olá,').waitFor();
    },
  },
  {
    id: '05-03', secao: '05', nome: 'catalogo-filtros-ativos', viewport: D, rota: '/?disponiveis=1&ordem=menor-preco',
    estado: 'Filtro "Somente disponíveis" ligado, ordenado por menor preço, botão "Limpar filtros" visível',
    forcar: 'Parâmetros de URL ?disponiveis=1&ordem=menor-preco',
    run: catalogoPronto,
  },
  {
    id: '05-04', secao: '05', nome: 'meus-pedidos-lista', viewport: D, rota: '/pedidos',
    estado: 'Lista com 3 pedidos: Aguardando pagamento (#14), Cancelado (#13) e Pago (#12)',
    forcar: 'Sessão semeada; GET /api/pedidos e /api/pedidos/historico simulados; pagamento #12 em ecp.payments.v1',
    storage: { ...AUTH, ...PAGAMENTOS },
    run: (page) => page.getByRole('heading', { name: 'Pedido #14' }).waitFor(),
  },
  {
    id: '05-05', secao: '05', nome: 'detalhe-pedido-pendente', viewport: D, rota: '/pedidos/14',
    estado: 'Pedido #14 aguardando pagamento, com itens, "Cancelar pedido" e "Pagar"',
    forcar: 'Sessão semeada; GET /api/pedidos/14 simulado',
    storage: { ...AUTH, ...PAGAMENTOS },
    run: (page) => page.getByText('Este pedido aguarda pagamento.').waitFor(),
  },

  {
    id: '05-06', secao: '05', nome: 'catalogo-busca-e-ordenacao', viewport: D, rota: '/',
    estado: 'Busca "Samsung" com ordenação "Menor preço": 2 resultados, do mais barato ao mais caro',
    forcar: 'Digitar "Samsung" em "Buscar produtos" e escolher "Menor preço" em "Ordenar por" (vira ?busca=Samsung&ordem=menor-preco)',
    run: async (page) => {
      await catalogoPronto(page);
      await page.getByLabel('Buscar produtos').fill('Samsung');
      await page.getByLabel('Ordenar por').selectOption('menor-preco');
      await page.getByText('2 produtos encontrados').waitFor();
    },
  },

  /* ============================ 06 — Fluxos =============================== */
  {
    id: '06-01', secao: '06', nome: 'catalogo-adicionar-item', viewport: D, rota: '/',
    estado: 'Depois de clicar "Adicionar": botão vira "Adicionado" (check) e o selo do carrinho mostra 1',
    forcar: 'Clique em "Adicionar iPhone 14 ao carrinho". O temporizador de 1,6 s do rótulo "Adicionado" é suspenso só nesta captura',
    fullPage: false, extraInit: semTimerAdicionado,
    run: async (page) => {
      await catalogoPronto(page);
      await page.getByRole('button', { name: 'Adicionar iPhone 14 ao carrinho' }).click();
      await page.getByText('Adicionado', { exact: true }).waitFor();
    },
  },
  {
    id: '06-02', secao: '06', nome: 'drawer-carrinho-com-itens', viewport: D, rota: '/',
    estado: 'Drawer do carrinho com 2 itens (um com desconto), subtotal e "Finalizar Compra"',
    forcar: 'Clicar "Adicionar" em iPhone 14 e Dell XPS 13 e abrir o botão "Carrinho"',
    fullPage: false, extraInit: semTimerAdicionado,
    run: async (page) => {
      await catalogoPronto(page);
      await page.getByRole('button', { name: 'Adicionar iPhone 14 ao carrinho' }).click();
      await page.getByRole('button', { name: 'Adicionar Dell XPS 13 ao carrinho' }).click();
      await abrirCarrinho(page);
      await page.getByText('R$ 15.899,00').first().waitFor();
    },
  },
  {
    id: '06-03', secao: '06', nome: 'modal-entrar', viewport: D, rota: '/',
    estado: 'Modal de acesso na aba "Entrar", campos vazios',
    forcar: 'Clicar "Entrar" no cabeçalho',
    fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirEntrar(page);
    },
  },
  {
    id: '06-04', secao: '06', nome: 'modal-criar-conta-preenchido', viewport: D, rota: '/',
    estado: 'Modal na aba "Criar Conta" com nome, e-mail e senha preenchidos; aviso "Seus itens continuam salvos."',
    forcar: 'Carrinho semeado; abrir Entrar, aba "Criar Conta" e digitar os campos (senha fictícia)',
    storage: CARRINHO, fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirEntrar(page);
      await page.getByRole('tab', { name: 'Criar Conta' }).click();
      await page.getByLabel('Nome').fill('Ana');
      await page.getByLabel('E-mail').fill('ana@teste.com');
      await page.getByLabel('Senha', { exact: true }).fill('senha1234');
    },
  },
  {
    id: '06-05', secao: '06', nome: 'checkout-deslogado-pede-acesso', viewport: D, rota: '/checkout',
    estado: 'Checkout sem sessão: modal "Entre ou crie sua conta para finalizar a compra." abre sobre o passo 1',
    forcar: 'Carrinho semeado e nenhuma sessão; o app abre o modal sozinho',
    storage: CARRINHO, fullPage: false,
    run: (page) => page.getByText('Entre ou crie sua conta para finalizar a compra.').waitFor(),
  },
  {
    id: '06-06', secao: '06', nome: 'checkout-passo-1-revisar-pedido', viewport: D, rota: '/checkout',
    estado: 'Passo 1 "Revise seu pedido": itens do carrinho, resumo e "Confirmar pedido"',
    forcar: 'Sessão e carrinho (2 itens) semeados',
    storage: { ...AUTH, ...CARRINHO },
    run: (page) => page.getByRole('button', { name: 'Confirmar pedido' }).waitFor(),
  },
  {
    id: '06-07', secao: '06', nome: 'checkout-passo-2-pagamento', viewport: D, rota: '/checkout',
    estado: 'Passo 2 "Pagamento": "Pedido #15 criado.", valor a pagar e botão "Pagar"',
    forcar: 'Sessão e carrinho semeados; clicar "Confirmar pedido" (POST /api/pedidos simulado)',
    storage: { ...AUTH, ...CARRINHO },
    run: confirmarPedido,
  },
  {
    id: '06-08', secao: '06', nome: 'confirmacao-pagamento', viewport: D, rota: '/checkout',
    estado: 'Tela "Pagamento confirmado" com pill Pago, valor e itens do pedido #15',
    forcar: 'Passo 1 → "Confirmar pedido" → "Pagar R$ 15.899,00" (POST /api/pagamentos simulado)',
    storage: { ...AUTH, ...CARRINHO },
    run: async (page) => {
      await confirmarPedido(page);
      await pagar(page);
      await page.getByRole('heading', { name: 'Pagamento confirmado' }).waitFor();
      await page.getByRole('cell', { name: 'iPhone 14' }).waitFor();
    },
  },
  {
    id: '06-09', secao: '06', nome: 'modal-cancelar-pedido', viewport: D, rota: '/pedidos',
    estado: 'Modal "Cancelar pedido #14?" com "Esta ação não pode ser desfeita.", Manter pedido / Cancelar pedido',
    forcar: 'Em Meus pedidos, clicar "Cancelar" no pedido #14',
    storage: { ...AUTH, ...PAGAMENTOS }, fullPage: false,
    run: async (page) => {
      await page.getByRole('heading', { name: 'Pedido #14' }).waitFor();
      await cancelarPedido14(page);
    },
  },
  {
    id: '06-10', secao: '06', nome: 'pedido-cancelado-sucesso', viewport: D, rota: '/pedidos',
    estado: 'Após confirmar: aviso "Pedido #14 cancelado." e pill Cancelado na lista',
    forcar: 'Cancelar #14 e confirmar (DELETE /api/pedidos/14 simulado; /historico passa a incluir #14)',
    storage: { ...AUTH, ...PAGAMENTOS },
    run: async (page) => {
      await page.getByRole('heading', { name: 'Pedido #14' }).waitFor();
      await cancelarPedido14(page);
      await confirmarCancelamento(page);
      await page.getByText('Pedido #14 cancelado.').waitFor();
    },
  },
  {
    id: '06-11', secao: '06', nome: 'detalhe-pedido-pago', viewport: D, rota: '/pedidos/12',
    estado: 'Pedido #12 pago: aviso "Pago em …", pagamento #7 e tabela de itens com preço de desconto',
    forcar: 'Sessão e ecp.payments.v1 semeados',
    storage: { ...AUTH, ...PAGAMENTOS },
    run: (page) => page.getByText(/^Pago em/).first().waitFor(),
  },
  {
    id: '06-12', secao: '06', nome: 'detalhe-pedido-cancelado', viewport: D, rota: '/pedidos/13',
    estado: 'Pedido #13 cancelado: pill "Cancelado", sem botões de ação',
    forcar: 'Sessão semeada; GET /api/pedidos/historico simulado devolve o pedido #13',
    storage: { ...AUTH, ...PAGAMENTOS },
    run: (page) => page.getByText('Cancelado', { exact: true }).first().waitFor(),
  },

  /* ============================ 07 — Estados e erros ====================== */
  {
    id: '07-01', secao: '07', nome: 'catalogo-carregando', viewport: D, rota: '/',
    estado: 'Skeletons dos 6 cards enquanto os produtos carregam', forcar: 'GET /produtos nunca responde ("hang")',
    api: { 'GET /produtos': 'hang' },
    run: (page) => page.getByText('Carregando produtos…').waitFor(),
  },
  {
    id: '07-02', secao: '07', nome: 'catalogo-erro', viewport: D, rota: '/',
    estado: 'AlertBanner de erro "Não foi possível carregar os produtos." com "Tentar novamente"',
    forcar: 'GET /produtos responde 500',
    api: { 'GET /produtos': { status: 500, json: { message: 'Erro interno do servidor' } } },
    run: (page) => page.getByText('Não foi possível carregar os produtos.').waitFor(),
  },
  {
    id: '07-03', secao: '07', nome: 'catalogo-vazio', viewport: D, rota: '/',
    estado: '"Nenhum produto cadastrado ainda."', forcar: 'GET /produtos responde lista vazia',
    api: { 'GET /produtos': { json: [] } },
    run: (page) => page.getByText('Nenhum produto cadastrado ainda.').waitFor(),
  },
  {
    id: '07-04', secao: '07', nome: 'catalogo-sem-resultados', viewport: D, rota: '/?busca=zzzz',
    estado: '"Nenhum produto encontrado." com "Limpar filtros"', forcar: 'Parâmetro de URL ?busca=zzzz',
    run: (page) => page.getByText('Nenhum produto encontrado.').waitFor(),
  },
  {
    id: '07-05', secao: '07', nome: 'catalogo-exige-login', viewport: D, rota: '/',
    estado: '"Entre na sua conta para ver os produtos." (API que ainda exige login)',
    forcar: 'GET /produtos responde 403',
    api: { 'GET /produtos': { status: 403, text: '' } },
    run: (page) => page.getByText('Entre na sua conta para ver os produtos.').waitFor(),
  },
  {
    id: '07-06', secao: '07', nome: 'carrinho-vazio', viewport: D, rota: '/',
    estado: 'Drawer com "Seu carrinho está vazio." e "Ver produtos"', forcar: 'Abrir o carrinho sem itens',
    fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirCarrinho(page);
      await page.getByText('Seu carrinho está vazio.').waitFor();
    },
  },
  {
    id: '07-07', secao: '07', nome: 'carrinho-item-esgotado', viewport: D, rota: '/',
    estado: 'Drawer com item sem estoque: "Produto esgotado. Remova para continuar." e "Finalizar Compra" desabilitado',
    forcar: 'Carrinho semeado com o Smartwatch (estoque 0 na fixture)',
    storage: CARRINHO_ESGOTADO, fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirCarrinho(page);
      await page.getByText('Produto esgotado. Remova para continuar.').waitFor();
    },
  },
  {
    id: '07-08', secao: '07', nome: 'checkout-carrinho-vazio', viewport: D, rota: '/checkout',
    estado: '"Seu carrinho está vazio." na página de checkout', forcar: 'Abrir /checkout sem itens no carrinho',
    run: (page) => page.getByRole('heading', { name: 'Seu carrinho está vazio.' }).waitFor(),
  },
  {
    id: '07-09', secao: '07', nome: 'checkout-falha-pagamento', viewport: D, rota: '/checkout',
    estado: 'Passo 2 com erro: "O pagamento não foi concluído. Seu pedido #15 continua salvo." e botão "Tentar novamente" com borda de erro',
    forcar: 'POST /api/pagamentos responde 500; clicar "Pagar"',
    storage: { ...AUTH, ...CARRINHO },
    api: { 'POST /api/pagamentos': { status: 500, json: { message: 'Erro interno do servidor' } } },
    run: async (page) => {
      await confirmarPedido(page);
      await pagar(page);
      await page.getByText('O pagamento não foi concluído.').waitFor();
    },
  },
  {
    id: '07-10', secao: '07', nome: 'checkout-sessao-expirada', viewport: D, rota: '/checkout',
    estado: 'Passo 2: "Sua sessão expirou. Faça login novamente para continuar." com "Entrar novamente"; botão Pagar desabilitado',
    notas: 'O app abre sozinho o modal de login após o 401; a captura fecha o modal (Esc) para mostrar o alerta.',
    forcar: 'POST /api/pagamentos responde 401 com token salvo (o app marca a sessão como expirada)',
    storage: { ...AUTH, ...CARRINHO },
    api: { 'POST /api/pagamentos': { status: 401, text: '' } },
    run: async (page) => {
      await confirmarPedido(page);
      await pagar(page);
      await page.getByRole('dialog').waitFor();
      await page.keyboard.press('Escape'); // o app abre o modal de login sozinho; fechamos para mostrar o alerta
      await page.getByRole('dialog').waitFor({ state: 'detached' });
      await page.getByText('Sua sessão expirou. Faça login novamente para continuar.').first().waitFor();
    },
  },
  {
    id: '07-11', secao: '07', nome: 'checkout-processando-pagamento', viewport: D, rota: '/checkout',
    estado: '"Processando pagamento…" com botão em carregamento ("Processando…")',
    forcar: 'POST /api/pagamentos nunca responde ("hang"); animações pausadas (spinner estático)',
    storage: { ...AUTH, ...CARRINHO },
    api: { 'POST /api/pagamentos': 'hang' },
    run: async (page) => {
      await confirmarPedido(page);
      await pagar(page);
      await page.getByText('Processando pagamento…').waitFor();
    },
  },
  {
    id: '07-12', secao: '07', nome: 'checkout-sem-conexao', viewport: D, rota: '/checkout',
    estado: '"Sem conexão com a loja." — o pagamento não foi enviado',
    forcar: 'POST /api/pagamentos falha na rede (abort)',
    storage: { ...AUTH, ...CARRINHO },
    api: { 'POST /api/pagamentos': 'abort' },
    run: async (page) => {
      await confirmarPedido(page);
      await pagar(page);
      await page.getByText('Sem conexão com a loja.').waitFor();
    },
  },
  {
    id: '07-13', secao: '07', nome: 'checkout-erro-criar-pedido', viewport: D, rota: '/checkout',
    estado: 'Passo 1: "Não foi possível criar o pedido." e botão "Tentar novamente"',
    forcar: 'POST /api/pedidos responde 500; clicar "Confirmar pedido"',
    storage: { ...AUTH, ...CARRINHO },
    api: { 'POST /api/pedidos': { status: 500, json: { message: 'Erro interno do servidor' } } },
    run: async (page) => {
      await page.getByRole('button', { name: 'Confirmar pedido' }).click();
      await page.getByText('Não foi possível criar o pedido.').waitFor();
    },
  },
  {
    id: '07-14', secao: '07', nome: 'modal-entrar-validacao', viewport: D, rota: '/',
    estado: 'Erros inline nos campos: "Informe seu e-mail." e "Informe sua senha."',
    forcar: 'Abrir Entrar e enviar o formulário vazio',
    fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirEntrar(page);
      await page.getByRole('dialog').getByRole('button', { name: 'Entrar', exact: true }).click();
      await page.getByText('Informe seu e-mail.').waitFor();
    },
  },
  {
    id: '07-15', secao: '07', nome: 'modal-entrar-credenciais-invalidas', viewport: D, rota: '/',
    estado: 'Alerta "E-mail ou senha incorretos." no topo do formulário',
    forcar: 'POST /auth/client responde 401 para a senha digitada',
    fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirEntrar(page);
      await page.getByLabel('E-mail').fill('ana@teste.com');
      await page.getByLabel('Senha', { exact: true }).fill('senha-errada');
      await page.getByRole('dialog').getByRole('button', { name: 'Entrar', exact: true }).click();
      await page.getByText('E-mail ou senha incorretos.').waitFor();
    },
  },
  {
    id: '07-16', secao: '07', nome: 'modal-criar-conta-email-existente', viewport: D, rota: '/',
    estado: 'Erro no campo e-mail: "Já existe uma conta com este e-mail. Use a aba Entrar."',
    forcar: 'POST /client/ responde 400 "Cliente já existe"',
    api: { 'POST /client/': { status: 400, text: 'Cliente já existe' } }, fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirEntrar(page);
      await page.getByRole('tab', { name: 'Criar Conta' }).click();
      await page.getByLabel('Nome').fill('Ana');
      await page.getByLabel('E-mail').fill('ana@teste.com');
      await page.getByLabel('Senha', { exact: true }).fill('senha1234');
      await page.getByRole('dialog').getByRole('button', { name: 'Criar conta', exact: true }).click();
      await page.getByText('Já existe uma conta com este e-mail. Use a aba Entrar.').waitFor();
    },
  },
  {
    id: '07-29', secao: '07', nome: 'modal-criar-conta-validacao', viewport: D, rota: '/',
    estado: 'Erros inline do cadastro: "Digite um e-mail válido. Ex.: nome@email.com" e "A senha precisa ter pelo menos 8 caracteres."',
    forcar: 'Criar Conta com nome "Ana", e-mail "ana" e senha "123" e enviar',
    fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirEntrar(page);
      await page.getByRole('tab', { name: 'Criar Conta' }).click();
      await page.getByLabel('Nome').fill('Ana');
      await page.getByLabel('E-mail').fill('ana');
      await page.getByLabel('Senha', { exact: true }).fill('123');
      await page.getByRole('dialog').getByRole('button', { name: 'Criar conta', exact: true }).click();
      await page.getByText('A senha precisa ter pelo menos 8 caracteres.').waitFor();
    },
  },
  {
    id: '07-30', secao: '07', nome: 'modal-entrar-sem-conexao', viewport: D, rota: '/',
    estado: 'Alerta "Não foi possível conectar à loja. Verifique sua conexão e tente novamente." no modal Entrar',
    forcar: 'POST /auth/client falha na rede (page.route abort)',
    api: { 'POST /auth/client': 'abort' }, fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirEntrar(page);
      await page.getByLabel('E-mail').fill('ana@teste.com');
      await page.getByLabel('Senha', { exact: true }).fill('senha1234');
      await page.getByRole('dialog').getByRole('button', { name: 'Entrar', exact: true }).click();
      await page.getByText(/Não foi possível conectar à loja/).first().waitFor();
    },
  },
  {
    id: '07-31', secao: '07', nome: 'modal-entrar-conta-desativada', viewport: D, rota: '/',
    estado: 'Alerta "Esta conta está desativada." no modal Entrar',
    forcar: 'POST /auth/client responde 401 com texto contendo "desativado"',
    api: { 'POST /auth/client': { status: 401, text: 'Usuário desativado' } }, fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirEntrar(page);
      await page.getByLabel('E-mail').fill('ana@teste.com');
      await page.getByLabel('Senha', { exact: true }).fill('senha1234');
      await page.getByRole('dialog').getByRole('button', { name: 'Entrar', exact: true }).click();
      await page.getByText('Esta conta está desativada.').waitFor();
    },
  },
  {
    id: '07-17', secao: '07', nome: 'pedidos-carregando', viewport: D, rota: '/pedidos',
    estado: 'Três skeletons de pedido', forcar: 'Sessão semeada; GET /api/pedidos nunca responde',
    storage: AUTH, api: { 'GET /api/pedidos': 'hang' },
    run: (page) => page.getByLabel('Carregando pedidos').waitFor(),
  },
  {
    id: '07-18', secao: '07', nome: 'pedidos-vazio', viewport: D, rota: '/pedidos',
    estado: '"Você ainda não tem pedidos." com "Ver produtos"', forcar: 'GET /api/pedidos responde lista vazia',
    storage: AUTH, api: { 'GET /api/pedidos': { json: [] }, 'GET /api/pedidos/historico': { json: [] } },
    run: (page) => page.getByText('Você ainda não tem pedidos.').waitFor(),
  },
  {
    id: '07-19', secao: '07', nome: 'pedidos-erro', viewport: D, rota: '/pedidos',
    estado: '"Não foi possível carregar seus pedidos." com "Tentar novamente"', forcar: 'GET /api/pedidos responde 500',
    storage: AUTH, api: { 'GET /api/pedidos': { status: 500, json: { message: 'Erro interno do servidor' } } },
    run: (page) => page.getByText('Não foi possível carregar seus pedidos.').waitFor(),
  },
  {
    id: '07-20', secao: '07', nome: 'pedidos-exige-login', viewport: D, rota: '/pedidos',
    estado: '"Entre para ver seus pedidos." com Entrar / Criar conta', forcar: 'Abrir /pedidos sem sessão',
    run: (page) => page.getByText('Entre para ver seus pedidos.').waitFor(),
  },
  {
    id: '07-21', secao: '07', nome: 'pedidos-sessao-expirada', viewport: D, rota: '/pedidos',
    estado: 'Aviso de sessão expirada em Meus pedidos, com "Entrar novamente"',
    forcar: 'ecp.auth.v1 com token de exp vencido (o app detecta ao abrir)',
    storage: AUTH_EXPIRADA,
    run: (page) => page.getByText('Sua sessão expirou. Faça login novamente para continuar.').first().waitFor(),
  },
  {
    id: '07-22', secao: '07', nome: 'catalogo-sessao-expirada-global', viewport: D, rota: '/',
    estado: 'Aviso global de sessão expirada acima do catálogo (com botão de fechar)',
    forcar: 'ecp.auth.v1 com token vencido; rota fora de /checkout e /pedidos',
    storage: { ...AUTH_EXPIRADA, ...CARRINHO },
    run: async (page) => {
      await catalogoPronto(page);
      await page.getByText('Sua sessão expirou. Faça login novamente para continuar.').first().waitFor();
    },
  },
  {
    id: '07-23', secao: '07', nome: 'modal-cancelar-erro', viewport: D, rota: '/pedidos',
    estado: 'Modal de cancelamento com "Não foi possível cancelar o pedido."',
    forcar: 'DELETE /api/pedidos/14 responde 500',
    storage: { ...AUTH, ...PAGAMENTOS }, fullPage: false,
    api: { 'DELETE /api/pedidos/:id': { status: 500, json: { message: 'Erro interno do servidor' } } },
    run: async (page) => {
      await page.getByRole('heading', { name: 'Pedido #14' }).waitFor();
      await cancelarPedido14(page);
      await confirmarCancelamento(page);
      await page.getByText('Não foi possível cancelar o pedido.').waitFor();
    },
  },
  {
    id: '07-24', secao: '07', nome: 'modal-cancelar-sessao-expirada', viewport: D, rota: '/pedidos',
    estado: 'Modal de cancelamento com aviso de sessão expirada ("O pedido não foi cancelado.")',
    forcar: 'DELETE /api/pedidos/14 responde 401',
    storage: { ...AUTH, ...PAGAMENTOS }, fullPage: false,
    api: { 'DELETE /api/pedidos/:id': { status: 401, text: '' } },
    run: async (page) => {
      await page.getByRole('heading', { name: 'Pedido #14' }).waitFor();
      await cancelarPedido14(page);
      await confirmarCancelamento(page);
      await page.getByText('O pedido não foi cancelado.').waitFor();
    },
  },
  {
    id: '07-25', secao: '07', nome: 'pedido-nao-encontrado', viewport: D, rota: '/pedidos/999',
    estado: '"Não encontramos este pedido." com "Tentar novamente"', forcar: 'GET /api/pedidos/999 responde 404',
    storage: AUTH,
    run: (page) => page.getByText('Não encontramos este pedido.').waitFor(),
  },
  {
    id: '07-26', secao: '07', nome: 'pagina-nao-encontrada', viewport: D, rota: '/rota-inexistente',
    estado: '"Página não encontrada." com "Ir para o catálogo"', forcar: 'Abrir uma rota que não existe',
    run: (page) => page.getByText('Página não encontrada.').waitFor(),
  },
  {
    id: '07-27', secao: '07', nome: 'card-produto-hover', viewport: D, rota: '/',
    estado: 'Card do produto com hover (borda mais forte e sombra elevada)', forcar: 'Mouse parado sobre o card do iPhone 14',
    fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await page.getByRole('article').first().hover();
    },
  },
  {
    id: '07-28', secao: '07', nome: 'botao-adicionar-foco-teclado', viewport: D, rota: '/',
    estado: 'Botão "Adicionar" com anel de foco de 2px (navegação por teclado)', forcar: 'Foco por teclado no primeiro botão Adicionar',
    fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await focarPorTeclado(page, page.getByRole('button', { name: 'Adicionar iPhone 14 ao carrinho' }));
    },
  },

  /* ============================ 08 — Mobile (390x844) ===================== */
  {
    id: '08-01', secao: '08', nome: 'catalogo-mobile', viewport: M, rota: '/',
    estado: 'Catálogo em 1 coluna, filtros recolhidos atrás do botão "Filtros"', forcar: 'Viewport 390x844',
    run: catalogoPronto,
  },
  {
    id: '08-02', secao: '08', nome: 'catalogo-filtros-abertos-mobile', viewport: M, rota: '/',
    estado: 'Painel de filtros expandido', forcar: 'Tocar em "Filtros"',
    run: async (page) => {
      await catalogoPronto(page);
      await page.getByRole('button', { name: /^Filtros/ }).click();
      await page.getByText('Somente disponíveis').waitFor();
    },
  },
  {
    id: '08-03', secao: '08', nome: 'drawer-carrinho-mobile', viewport: M, rota: '/',
    estado: 'Drawer do carrinho em tela cheia com 2 itens', forcar: 'Carrinho semeado; tocar em "Carrinho"',
    storage: CARRINHO, fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirCarrinho(page);
    },
  },
  {
    id: '08-04', secao: '08', nome: 'modal-entrar-mobile', viewport: M, rota: '/',
    estado: 'Modal de acesso como folha inferior (bottom sheet)', forcar: 'Tocar em "Entrar"',
    fullPage: false,
    run: async (page) => {
      await catalogoPronto(page);
      await abrirEntrar(page);
    },
  },
  {
    id: '08-05', secao: '08', nome: 'checkout-passo-1-mobile', viewport: M, rota: '/checkout',
    estado: 'Passo 1 em coluna única', forcar: 'Sessão e carrinho semeados',
    storage: { ...AUTH, ...CARRINHO },
    run: (page) => page.getByRole('button', { name: 'Confirmar pedido' }).waitFor(),
  },
  {
    id: '08-06', secao: '08', nome: 'checkout-passo-2-mobile', viewport: M, rota: '/checkout',
    estado: 'Passo 2 "Pagamento" em coluna única', forcar: 'Clicar "Confirmar pedido"',
    storage: { ...AUTH, ...CARRINHO },
    run: confirmarPedido,
  },
  {
    id: '08-07', secao: '08', nome: 'checkout-falha-pagamento-mobile', viewport: M, rota: '/checkout',
    estado: 'Falha de pagamento no mobile', forcar: 'POST /api/pagamentos responde 500',
    storage: { ...AUTH, ...CARRINHO },
    api: { 'POST /api/pagamentos': { status: 500, json: { message: 'Erro interno do servidor' } } },
    run: async (page) => {
      await confirmarPedido(page);
      await pagar(page);
      await page.getByText('O pagamento não foi concluído.').waitFor();
    },
  },
  {
    id: '08-08', secao: '08', nome: 'confirmacao-pagamento-mobile', viewport: M, rota: '/checkout',
    estado: 'Pagamento confirmado no mobile', forcar: 'Confirmar pedido e pagar',
    storage: { ...AUTH, ...CARRINHO },
    run: async (page) => {
      await confirmarPedido(page);
      await pagar(page);
      await page.getByRole('heading', { name: 'Pagamento confirmado' }).waitFor();
      await page.getByRole('cell', { name: 'iPhone 14' }).waitFor();
    },
  },
  {
    id: '08-09', secao: '08', nome: 'meus-pedidos-mobile', viewport: M, rota: '/pedidos',
    estado: 'Lista de pedidos em cartões empilhados', forcar: 'Sessão e pagamento semeados',
    storage: { ...AUTH, ...PAGAMENTOS },
    run: (page) => page.getByRole('heading', { name: 'Pedido #14' }).waitFor(),
  },
  {
    id: '08-10', secao: '08', nome: 'modal-cancelar-mobile', viewport: M, rota: '/pedidos',
    estado: 'Modal de cancelamento como folha inferior', forcar: 'Tocar em "Cancelar" no pedido #14',
    storage: { ...AUTH, ...PAGAMENTOS }, fullPage: false,
    run: async (page) => {
      await page.getByRole('heading', { name: 'Pedido #14' }).waitFor();
      await cancelarPedido14(page);
    },
  },
  {
    id: '08-11', secao: '08', nome: 'sessao-expirada-pedidos-mobile', viewport: M, rota: '/pedidos',
    estado: 'Aviso de sessão expirada no mobile', forcar: 'Token vencido em ecp.auth.v1',
    storage: AUTH_EXPIRADA,
    run: (page) => page.getByText('Sua sessão expirou. Faça login novamente para continuar.').first().waitFor(),
  },

  /* ============================ 12 — Handoff (Design System) ============== */
  {
    id: '12-01', secao: '12', nome: 'design-system-tokens', viewport: D, rota: '/design-system',
    estado: 'Seção Tokens da página /design-system (cores, tipografia, espaçamento, raios, elevação, grid)',
    forcar: 'Abrir /design-system; PNG recorta a seção #tokens (o HTML guarda a página inteira)',
    element: '#tokens', run: (page) => page.locator('#tokens').waitFor(),
  },
  {
    id: '12-02', secao: '12', nome: 'design-system-componentes', viewport: D, rota: '/design-system',
    estado: 'Seção Componentes: Button, InputField, ProductCard, StatusPill, AlertBanner, Stepper, QuantityStepper em todos os estados',
    forcar: 'Abrir /design-system; PNG recorta a seção #componentes (estados hover/foco usam data-force)',
    element: '#componentes', run: (page) => page.locator('#componentes').waitFor(),
  },
  {
    id: '12-03', secao: '12', nome: 'design-system-padroes', viewport: D, rota: '/design-system',
    estado: 'Seção Padrões de tela: carrinho vazio, confirmação de cancelamento e pagamento',
    forcar: 'Abrir /design-system; PNG recorta a seção #padroes',
    element: '#padroes', run: (page) => page.locator('#padroes').waitFor(),
  },
];

/* --------------------------------- Protótipo (seção 09) ------------------ */
/** Ligações reais entre telas, lidas do código (Link, navigate, openAuth, openCart). */
export const LIGACOES = [
  { de: '05-01', gatilho: 'Clicar "Adicionar" em um card (CatalogPage → CartContext.add)', para: '06-01' },
  { de: '06-01', gatilho: 'Clicar no botão "Carrinho" do cabeçalho (UIContext.openCart)', para: '06-02' },
  { de: '05-01', gatilho: 'Clicar "Entrar" no cabeçalho (UIContext.openAuth)', para: '06-03' },
  { de: '06-03', gatilho: 'Clicar na aba "Criar Conta"', para: '06-04' },
  { de: '06-03', gatilho: 'Enviar com e-mail/senha válidos (AuthContext.login) e fechar o modal', para: '05-02' },
  { de: '06-04', gatilho: 'Enviar "Criar conta" (AuthContext.register → login) e fechar o modal', para: '05-02' },
  { de: '06-03', gatilho: 'Enviar formulário vazio', para: '07-14' },
  { de: '06-03', gatilho: 'Enviar credenciais incorretas (401)', para: '07-15' },
  { de: '06-04', gatilho: 'Enviar e-mail já cadastrado (400 "Cliente já existe")', para: '07-16' },
  { de: '06-02', gatilho: 'Clicar "Finalizar Compra" sem sessão (navigate /checkout; o modal abre sozinho)', para: '06-05' },
  { de: '06-02', gatilho: 'Clicar "Finalizar Compra" com sessão (navigate /checkout)', para: '06-06' },
  { de: '06-02', gatilho: 'Clicar "Continuar comprando" (closeCart)', para: '05-02' },
  { de: '05-01', gatilho: 'Abrir o carrinho sem itens', para: '07-06' },
  { de: '06-05', gatilho: 'Entrar com sucesso no modal (retorna ao checkout)', para: '06-06' },
  { de: '06-06', gatilho: 'Clicar "Confirmar pedido" (POST /api/pedidos)', para: '06-07' },
  { de: '06-06', gatilho: 'Clicar "Confirmar pedido" e a API falha (500)', para: '07-13' },
  { de: '06-06', gatilho: 'Clicar "Editar carrinho" (UIContext.openCart)', para: '06-02' },
  { de: '06-07', gatilho: 'Clicar "Pagar R$ …" com sucesso (POST /api/pagamentos → navigate /pedidos/:id/confirmacao)', para: '06-08' },
  { de: '06-07', gatilho: 'Clicar "Pagar" e a API responde 500', para: '07-09' },
  { de: '06-07', gatilho: 'Clicar "Pagar" e a API responde 401/403', para: '07-10' },
  { de: '06-07', gatilho: 'Clicar "Pagar" e a rede falha', para: '07-12' },
  { de: '06-07', gatilho: 'Clicar "Pagar" e a resposta demora', para: '07-11' },
  { de: '07-09', gatilho: 'Clicar "Tentar novamente" e o pagamento é aceito', para: '06-08' },
  { de: '07-10', gatilho: 'Clicar "Entrar novamente" e entrar com sucesso', para: '06-07' },
  { de: '06-08', gatilho: 'Clicar "Ver meus pedidos"', para: '05-04' },
  { de: '06-08', gatilho: 'Clicar "Continuar comprando"', para: '05-01' },
  { de: '05-02', gatilho: 'Clicar "Meus pedidos" no cabeçalho', para: '05-04' },
  { de: '05-04', gatilho: 'Clicar "Detalhes" no pedido #14', para: '05-05' },
  { de: '05-04', gatilho: 'Clicar "Detalhes" no pedido #12', para: '06-11' },
  { de: '05-04', gatilho: 'Clicar "Cancelar" no pedido #14', para: '06-09' },
  { de: '05-04', gatilho: 'Clicar "Pagar" no pedido #14 (navigate /checkout?pedido=14)', para: '06-07' },
  { de: '05-05', gatilho: 'Clicar "Cancelar pedido"', para: '06-09' },
  { de: '06-09', gatilho: 'Clicar "Cancelar pedido" e confirmar (DELETE)', para: '06-10' },
  { de: '06-09', gatilho: 'Confirmar e a API responde 500', para: '07-23' },
  { de: '06-09', gatilho: 'Confirmar e a API responde 401/403', para: '07-24' },
  { de: '06-09', gatilho: 'Clicar "Manter pedido" ou Esc', para: '05-04' },
  { de: '05-01', gatilho: 'Digitar no campo de busca / marcar filtros (parâmetros de URL)', para: '05-03' },
  { de: '05-01', gatilho: 'Digitar "Samsung" na busca e escolher "Menor preço" (parâmetros busca e ordem)', para: '05-06' },
  { de: '05-03', gatilho: 'Busca sem resultado', para: '07-04' },
  { de: '05-04', gatilho: 'Clicar "Detalhes" no pedido #13 (cancelado)', para: '06-12' },
  { de: '06-04', gatilho: 'Enviar cadastro com e-mail ou senha inválidos (validação no cliente)', para: '07-29' },
  { de: '06-03', gatilho: 'Enviar login e a rede falha', para: '07-30' },
  { de: '06-03', gatilho: 'Enviar login de conta desativada (401 "desativado")', para: '07-31' },
  { de: '05-01', gatilho: 'Rodapé: "Design System"', para: '12-01' },
];

/* --------------------------------- Teste de usuário (seção 10) ----------- */
/** Telas de apoio a cada tarefa de docs/TESTE_USUARIO.md. Resultados ainda não existem: [X]. */
export const TESTE_USUARIO = [
  { tarefa: 'T1 — Buscar produto e montar carrinho', telas: ['05-01', '06-01', '06-02'], taxaConclusao: '[X]', tempo: '[X]', erros: '[X]', clareza: '[X]' },
  { tarefa: 'T2 — Ir ao checkout deslogado, autenticar e conferir itens', telas: ['06-05', '06-03', '06-06'], taxaConclusao: '[X]', tempo: '[X]', erros: '[X]', clareza: '[X]' },
  { tarefa: 'T3 — Pagar e interpretar o alerta de sessão expirada', telas: ['06-07', '07-10', '06-08'], taxaConclusao: '[X]', tempo: '[X]', erros: '[X]', clareza: '[X]' },
  { tarefa: 'T4 — Consultar e cancelar pedido', telas: ['05-04', '06-09', '06-10'], taxaConclusao: '[X]', tempo: '[X]', erros: '[X]', clareza: '[X]' },
];

/* --------------------------------- Seção 11: Antes vs. Depois ------------ */
/**
 * O histórico do git não tem versão do front anterior a um redesenho: o front nasceu em 697c144 e
 * os commits seguintes só adicionam /design-system, ESLint e correções pontuais (header no mobile e
 * botão do checkout). Por isso a seção 11 fica como referência, sem imagem do "Antes".
 */
export const ANTES_DEPOIS = [
  { id: '11-01', nome: 'catalogo-antes-depois', viewport: 'desktop', rota: '/', depois: '05-01', estado: 'Catálogo: antes vs. depois' },
  { id: '11-02', nome: 'checkout-pagamento-antes-depois', viewport: 'desktop', rota: '/checkout', depois: '06-07', estado: 'Checkout passo 2: antes vs. depois' },
  { id: '11-03', nome: 'meus-pedidos-antes-depois', viewport: 'desktop', rota: '/pedidos', depois: '05-04', estado: 'Meus pedidos: antes vs. depois' },
  { id: '11-04', nome: 'sessao-expirada-antes-depois', viewport: 'desktop', rota: '/checkout', depois: '07-10', estado: 'Sessão expirada no checkout: antes vs. depois' },
  { id: '11-05', nome: 'cancelar-pedido-antes-depois', viewport: 'desktop', rota: '/pedidos', depois: '06-09', estado: 'Modal de cancelamento: antes vs. depois' },
];

/* --------------------------------- Itens não capturáveis ----------------- */
export const NAO_CAPTURAVEIS = [
  { item: 'Imagens de produto', motivo: 'O front não renderiza imagem de produto: o ProductCard e o carrinho só têm texto, pills e preço, e a API não devolve campo de imagem. O único <img> do app é o favicon.svg do cabeçalho (local). Nada foi inventado.' },
  { item: 'Lista aberta do "Ordenar por"', motivo: 'É um <select> nativo; o navegador desenha a lista fora do DOM e ela não aparece em screenshot nem no HTML. A ordenação aparece nas telas 05-03 e 05-06 pelo resultado.' },
  { item: 'Hover e foco nos HTMLs', motivo: 'Pseudo-estados de CSS não são serializáveis no HTML estático. Foram forçados por interação só em 07-27 (hover), 07-28 (foco por teclado) e em /design-system (data-force).' },
  { item: 'Pagamento "Pago" vindo da API', motivo: 'A API não expõe o status Pago: o front guarda a resposta do pagamento em ecp.payments.v1 (registro local) e mostra "Pago" a partir dela. As telas 05-04, 06-08 e 06-11 mostram exatamente isso, sem integração inventada.' },
  { item: 'Seção 11 — imagens do "Antes"', motivo: 'Não existe commit anterior a um redesenho (ver README). Entradas 11-xx ficam como referência, sem imagem; métricas [X].' },
  { item: 'Seção 10 — resultados do teste de usuário', motivo: 'O teste não foi aplicado; docs/TESTE_USUARIO.md tem a tabela em branco. Todas as métricas ficam [X].' },
];

/* --------------------------------- Metadados do projeto ------------------ */
export const PROJETO = {
  titulo: 'E-Commerce Platform (Web)',
  fonte: 'frontend/ (React + Vite + Tailwind); docs/TESTE_USUARIO.md; docs/DECISOES_IA.md',
  antesDepois: {
    situacao:
      'Não há captura "Antes": o histórico do git não tem versão anterior a um redesenho (o front nasceu no commit 697c144 e os seguintes só adicionam /design-system, ESLint e duas correções pontuais). ' +
      'As telas "Depois" são as das seções 05 a 08. As entradas 11-xx ficam como referência, sem imagem, e as métricas em [X].',
    tabela: [
      ['T1 — Buscar e montar carrinho'],
      ['T2 — Checkout deslogado + autenticação'],
      ['T3 — Pagamento + sessão expirada'],
      ['T4 — Consultar e cancelar pedido'],
    ].flatMap(([t]) =>
      ['Taxa de conclusão (%)', 'Tempo médio (s)', 'Erros (média)', 'Clareza (média 1–5)'].map((m, i) => [i === 0 ? t : '', m, '[X]', '[X]', '[X]']),
    ),
  },
};
