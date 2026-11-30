/**
 * Gera os prints de UX em docs/ux/prints/ a partir do app real (Vite em execução).
 *
 * A API é mockada com page.route usando o formato exato dos DTOs do back-end
 * (ProductResponseDTO, OrderResponseDTO, PaymentResponseDTO, AuthClientResponseDTO).
 * Estados difíceis de reproduzir (skeleton, loading, falha de pagamento, 401) são
 * forçados por atraso ou código de status na resposta mockada. O back-end não é alterado.
 *
 * Uso:  npm run dev  (em outro terminal)  →  node scripts/ux-prints.cjs
 * Variáveis: APP_URL (padrão http://localhost:5173), API_URL (padrão http://localhost:8080/api/v1)
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const APP = process.env.APP_URL || 'http://localhost:5173';
const API = (process.env.API_URL || 'http://localhost:8080/api/v1').replace(/\/$/, '');
const OUT = path.resolve(__dirname, '../../docs/ux/prints');
fs.mkdirSync(OUT, { recursive: true });

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const report = [];

/* ---------------- Dados (formato real dos DTOs) ---------------- */
const PRODUCTS = [
  [1, 'Notebook Pro 14', 'Intel Core i7, 16 GB RAM, SSD 512 GB, tela 14" Full HD.', 6499.9, 12, 0],
  [2, 'Mouse Sem Fio', 'Sensor óptico 1600 DPI, bateria de longa duração.', 129.9, 40, 10],
  [3, 'Teclado Mecânico', 'Switches marrons, layout ABNT2, retroiluminado.', 399.0, 3, 0],
  [4, 'Monitor 27" 4K', 'Painel IPS, 60 Hz, HDR10, ajuste de altura.', 2199.0, 0, 0],
  [5, 'Headset USB', 'Microfone com cancelamento de ruído, som estéreo.', 349.9, 8, 0],
  [6, 'SSD NVMe 1 TB', 'Leitura até 3500 MB/s, interface PCIe 3.0.', 479.0, 2, 0],
  [7, 'Webcam Full HD', '1080p a 30 fps, foco automático, microfone duplo.', 259.9, 15, 0],
  [8, 'Hub USB-C 7 em 1', 'HDMI 4K, 3 USB-A, leitor SD, carga 100 W.', 219.0, 0, 0],
].map(([id, nome, descricao, preco, estoque, pct]) => ({
  id,
  nome,
  descricao,
  preco,
  estoque,
  discountPercentage: pct,
  discountedPrice: Math.round(preco * (1 - pct / 100) * 100) / 100,
}));

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ iss: 'ecommerce', sub: '1', roles: ['CLIENTE'], exp: Math.floor(Date.now() / 1000) + 86400 })}.assinatura`;

const round = (n) => Math.round(n * 100) / 100;
function makeOrder(id, itens) {
  const lines = itens.map(([produtoId, quantidade]) => {
    const p = PRODUCTS.find((x) => x.id === produtoId);
    return {
      produtoId,
      nomeProduto: p.nome,
      quantidade,
      precoUnitario: p.preco,
      discountPrice: p.discountedPrice,
      precoPago: round(p.discountedPrice * quantidade),
    };
  });
  return { id, clienteId: 1, total: round(lines.reduce((s, l) => s + l.precoPago, 0)), itens: lines };
}

/* ---------------- Mock da API ---------------- */
function createMock() {
  const state = {
    orders: [makeOrder(1, [[7, 1]]), makeOrder(2, [[5, 1], [2, 2]])],
    cancelled: new Set([1]),
    nextOrder: 3,
    nextPayment: 1,
    productsDelay: 0,
    authDelay: 0,
    payMode: 'ok', // ok | slow | fail | unauth
    ordersUnauth: false,
  };

  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Requested-With',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  };
  const json = (route, status, body) =>
    route.fulfill({ status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const text = (route, status, body) => route.fulfill({ status, headers: { ...cors, 'Content-Type': 'text/plain' }, body });
  const empty = (route, status) => route.fulfill({ status, headers: cors, body: '' });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function handler(route) {
    const req = route.request();
    const method = req.method();
    const url = new URL(req.url());
    const p = url.pathname.replace(/^\/api\/v1/, '');
    const authed = (req.headers().authorization || '') === `Bearer ${TOKEN}`;

    if (method === 'OPTIONS') return empty(route, 204);

    // Público
    if (method === 'GET' && p === '/produtos') {
      if (state.productsDelay) await wait(state.productsDelay);
      return json(route, 200, PRODUCTS);
    }
    if (method === 'POST' && p === '/auth/client') {
      if (state.authDelay) await wait(state.authDelay);
      const body = req.postDataJSON();
      if (body.password !== 'senha1234') return text(route, 401, 'Usuario/senha incorreto');
      return json(route, 200, { token: TOKEN, id: 1, username: body.username });
    }
    if (method === 'POST' && p === '/client/') return json(route, 200, { id: 1 });

    // Protegido (sem token = 403; token inválido = 401, como na API real)
    if (!authed) return empty(route, req.headers().authorization ? 401 : 403);
    if (p === '/cliente/profile') return json(route, 200, { name: 'Ana Souza', username: 'ana@teste.com', email: 'ana@teste.com' });

    if (p.startsWith('/api/pedidos') && state.ordersUnauth) return empty(route, 401);
    if (method === 'GET' && p === '/api/pedidos') return json(route, 200, state.orders);
    if (method === 'GET' && p === '/api/pedidos/historico')
      return json(route, 200, state.orders.filter((o) => state.cancelled.has(o.id)));
    let m = p.match(/^\/api\/pedidos\/(\d+)$/);
    if (m) {
      const order = state.orders.find((o) => o.id === Number(m[1]));
      if (!order) return json(route, 500, { status: 'INTERNAL_SERVER_ERROR', message: 'Erro interno do servidor' });
      if (method === 'GET') return json(route, 200, order);
      if (method === 'DELETE') {
        state.cancelled.add(order.id);
        return empty(route, 204);
      }
    }
    if (method === 'POST' && p === '/api/pedidos') {
      const body = req.postDataJSON();
      const order = makeOrder(state.nextOrder++, body.itens.map((i) => [i.produtoId, i.quantidade]));
      state.orders.push(order);
      return json(route, 201, order);
    }
    if (method === 'POST' && p === '/api/pagamentos') {
      const body = req.postDataJSON();
      if (state.payMode === 'slow') await wait(8000);
      if (state.payMode === 'fail') return json(route, 500, { status: 'INTERNAL_SERVER_ERROR', message: 'Erro interno do servidor' });
      if (state.payMode === 'unauth') return empty(route, 401);
      return json(route, 201, {
        id: state.nextPayment++,
        pedidoId: body.pedidoId,
        valor: body.price,
        dataPagamento: '2026-11-30T14:32:10.000',
        clienteId: 1,
      });
    }
    return empty(route, 404);
  }
  return { state, handler };
}

/* ---------------- Utilitários ---------------- */
async function newPage(browser, viewport, mock) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => report.push(`ERRO JS: ${e.message}`));
  await page.route((u) => u.href.startsWith(API), mock.handler);
  return page;
}

async function shot(page, name, { fullPage = false } = {}) {
  await page.waitForTimeout(350); // animações de entrada (≤ 200ms)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  if (overflow) report.push(`ROLAGEM HORIZONTAL: ${name}`);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
  report.push(`ok  ${name}.png`);
}

async function login(page, email = 'ana@teste.com', password = 'senha1234') {
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha', { exact: true }).fill(password);
  await page.locator('form button[type=submit]').click();
  await page.getByRole('dialog').waitFor({ state: 'detached' });
}

async function seedSession(page) {
  await page.evaluate((token) => {
    localStorage.setItem('ecp.auth.v1', JSON.stringify({ token, id: 1, username: 'ana@teste.com', name: 'Ana Souza' }));
  }, TOKEN);
}

async function addToCart(page, names) {
  for (const n of names) await page.getByRole('button', { name: `Adicionar ${n} ao carrinho` }).click();
}

const openCart = (page) => page.getByRole('button', { name: /Carrinho de compras/ }).click();

/* ---------------- Roteiro ---------------- */
(async () => {
  const browser = await chromium.launch();

  for (const [vp, suffix] of [
    [DESKTOP, ''],
    [MOBILE, '-mobile'],
  ]) {
    const mobile = suffix !== '';
    const mock = createMock();
    const page = await newPage(browser, vp, mock);

    // 02 — skeleton (resposta de produtos atrasada)
    mock.state.productsDelay = 4000;
    await page.goto(APP);
    await page.locator('[aria-busy="true"]').first().waitFor();
    if (!mobile) await shot(page, '02-catalogo-skeleton');
    mock.state.productsDelay = 0;

    // 01 — catálogo disponível (público, sem login)
    await page.reload();
    await page.locator('article').first().waitFor();
    await shot(page, `01-catalogo-disponivel${suffix}`);

    // 03 — esgotado e últimas unidades
    if (!mobile) {
      // Rola até a última linha (esgotados) mantendo a linha com "Últimas 2 unidades" visível.
      await page.locator('article', { hasText: 'Monitor' }).evaluate((el) => el.scrollIntoView({ block: 'end' }));
      await page.evaluate(() => window.scrollBy(0, 32));
      await shot(page, '03-catalogo-esgotado-ultimas-unidades');
      await page.evaluate(() => window.scrollTo(0, 0));
    }

    // 04 — carrinho vazio
    await openCart(page);
    await shot(page, `04-carrinho-vazio${suffix}`);
    await page.keyboard.press('Escape');

    // 05 — carrinho cheio
    await addToCart(page, ['Teclado Mecânico', 'Teclado Mecânico', 'Mouse Sem Fio', 'SSD NVMe 1 TB']);
    await openCart(page);
    await page.getByRole('dialog').getByText('Subtotal').waitFor();
    await page.waitForTimeout(400); // sincronização de preço/estoque (skeleton do subtotal)
    await shot(page, `05-carrinho-cheio${suffix}`);
    await page.keyboard.press('Escape');

    if (!mobile) {
      // 06 — login vazio (foco no e-mail, aviso de carrinho preservado)
      await page.waitForTimeout(1700); // feedback "Adicionado" volta para "Adicionar"
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.getByRole('button', { name: 'Entrar', exact: true }).first().click();
      await shot(page, '06-login-vazio');

      // 07 — erros inline (envio vazio) e erro de credencial
      await page.locator('form button[type=submit]').click();
      await shot(page, '07-login-erro');
      await page.getByLabel('E-mail').fill('ana@teste.com');
      await page.getByLabel('Senha', { exact: true }).fill('senhaerrada');
      await page.locator('form button[type=submit]').click();
      await page.getByText('E-mail ou senha incorretos.').waitFor();
      await shot(page, '07b-login-erro-credenciais');

      // 08 — loading ao enviar
      mock.state.authDelay = 4000;
      await page.getByLabel('Senha', { exact: true }).fill('senha1234');
      await page.locator('form button[type=submit]').click();
      await page.getByText('Entrando…').waitFor();
      await shot(page, '08-login-loading');
      await page.getByRole('dialog').waitFor({ state: 'detached' });
      mock.state.authDelay = 0;
      await page.getByRole('button', { name: 'Sair' }).click();

      // 09 — criar conta (a partir do checkout deslogado: retorno direto ao checkout)
      await page.goto(`${APP}/checkout`);
      await page.getByRole('dialog').waitFor();
      await page.getByRole('tab', { name: 'Criar Conta' }).click();
      await page.getByLabel('Nome').fill('Ana Souza');
      await page.getByLabel('E-mail').fill('ana@teste');
      await page.getByLabel('E-mail').blur();
      await page.getByLabel('Senha', { exact: true }).focus();
      await shot(page, '09-criar-conta');
      await page.getByLabel('E-mail').fill('ana@teste.com');
      await page.getByLabel('Senha', { exact: true }).fill('senha1234');
      await page.locator('form button[type=submit]').click();
      await page.getByRole('dialog').waitFor({ state: 'detached' });
    } else {
      await page.goto(APP);
      await seedSession(page);
      await page.goto(`${APP}/checkout`);
    }

    // 10 — checkout passo 1 (já autenticado, mesmos itens)
    await page.getByRole('button', { name: 'Confirmar pedido' }).waitFor();
    await shot(page, `10-checkout-pedido${suffix}`);

    // 11 — passo 2
    await page.getByRole('button', { name: 'Confirmar pedido' }).click();
    await page.getByRole('heading', { name: '2. Pagamento' }).waitFor();
    await shot(page, `11-checkout-pagamento${suffix}`);

    if (!mobile) {
      // 20 — sessão expirada ao pagar (401)
      mock.state.payMode = 'unauth';
      await page.getByRole('button', { name: /^Pagar/ }).click();
      await page.getByText('Sua sessão expirou. Faça login novamente para continuar.').first().waitFor();
      await shot(page, '20-sessao-expirada');
      await page.getByRole('button', { name: 'Entrar novamente' }).first().click();
      await shot(page, '20b-sessao-expirada-modal');
      await login(page);
      mock.state.payMode = 'ok';

      // 13 — falha no pagamento (500)
      mock.state.payMode = 'fail';
      await page.getByRole('button', { name: /^Pagar/ }).click();
      await page.getByText('O pagamento não foi concluído.').waitFor();
      await shot(page, '13-pagamento-falha');

      // 12 — processando
      mock.state.payMode = 'slow';
      await page.getByRole('button', { name: 'Tentar novamente' }).click();
      await page.getByText('Processando pagamento…').waitFor();
      await shot(page, '12-pagamento-processando');

      // 14 — confirmação (pago)
      await page.waitForURL(/confirmacao/, { timeout: 15000 });
      await page.getByRole('table').waitFor();
      await shot(page, '14-confirmacao');
      mock.state.payMode = 'ok';

      // 15 — meus pedidos (cancelado, aguardando, pago)
      await page.goto(`${APP}/pedidos`);
      await page.getByRole('list', { name: 'Lista de pedidos' }).waitFor();
      await shot(page, '15-meus-pedidos');

      // 16 — detalhe de pedido aguardando pagamento
      await page.goto(`${APP}/pedidos/2`);
      await page.getByRole('table').waitFor();
      await shot(page, '16-detalhe-pedido');

      // 17 — modal de confirmação
      await page.getByRole('button', { name: 'Cancelar pedido' }).click();
      await page.getByRole('alertdialog').waitFor();
      await shot(page, '17-modal-cancelar');

      // 18 — cancelado (feedback + pill)
      await page.getByRole('alertdialog').getByRole('button', { name: 'Cancelar pedido' }).click();
      await page.getByRole('alertdialog').waitFor({ state: 'detached' });
      await page.getByText('Pedido #2 cancelado.').waitFor();
      await shot(page, '18-pedido-cancelado');

      // 19 — pedido já cancelado (ação de cancelar/pagar oculta)
      await page.goto(`${APP}/pedidos/1`);
      await page.getByRole('table').waitFor();
      await shot(page, '19-pedido-ja-cancelado');

      // 20c — sessão expirada em Meus pedidos (401 na listagem)
      mock.state.ordersUnauth = true;
      await page.goto(`${APP}/pedidos`);
      await page.getByText('Sua sessão expirou. Faça login novamente para continuar.').first().waitFor();
      await shot(page, '20c-sessao-expirada-meus-pedidos');
    }
    await page.context().close();
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT, '_relatorio.txt'), report.join('\n') + '\n');
  console.log(report.join('\n'));
})().catch((e) => {
  console.error(report.join('\n'));
  console.error(e);
  process.exit(1);
});
