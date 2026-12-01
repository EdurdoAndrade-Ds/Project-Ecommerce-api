#!/usr/bin/env node
/**
 * Captura, em página inteira, o catálogo logo depois de "Adicionar" (missão T1 do teste no Maze):
 *   06-01-completa            depois de Adicionar iPhone 14 (carrinho com 1 item; botão do Dell XPS 13 visível)
 *   06-01b-dell-adicionado    depois de Adicionar iPhone 14 e Adicionar Dell XPS 13 (carrinho com 2 itens)
 * Reusa o motor deste pacote (mesmo viewport 1440x900, DPR 2, relógio fixo, API simulada, front compilado
 * com vite.config.mjs). Parte da configuração da tela 06-01 de screens.mjs, sem alterá-la. As duas telas
 * ficam fora do manifest.json (como a 05-11-pago do BookWise). Também grava as medidas das áreas clicáveis
 * (docs/teste-maze/medidas-t1.json), que o gerar-hotspots.js lê porque essas telas não têm HTML no pacote.
 * Uso: node tools/figma-staging/capture-t1.mjs [--sem-build] [--out docs/teste-maze/telas]
 */
import fs from 'node:fs';
import path from 'node:path';
import { CACHE_DIR, ROOT, buildFront, launchBrowser, makeApiHandler, newScreenContext, settle, startPreview } from './lib.mjs';
import { defaultRoutes, newState } from './mock-api.mjs';
import { SCREENS } from './screens.mjs';

const args = process.argv.slice(2);
const i = args.indexOf('--out');
const OUT = path.resolve(ROOT, i > -1 ? args[i + 1] : 'docs/teste-maze/telas');
const MEDIDAS = path.join(ROOT, 'docs', 'teste-maze', 'medidas-t1.json');
const PORT = 4174;
const DIST = path.join(CACHE_DIR, 'dist-t1');
const base = SCREENS.find((s) => s.id === '06-01');
if (!base) throw new Error('tela 06-01 não encontrada em screens.mjs');

const catalogoPronto = (page) => page.getByText(/produtos? encontrados?/).waitFor();
const adicionar = (page, produto) => page.getByRole('button', { name: `Adicionar ${produto} ao carrinho` }).click();

const TELAS = [
  {
    id: '06-01-completa',
    run: async (page) => {
      await catalogoPronto(page);
      await adicionar(page, 'iPhone 14');
      await page.getByText('Adicionado', { exact: true }).waitFor();
      await page.getByRole('button', { name: 'Carrinho de compras, 1 item' }).waitFor();
      await page.getByRole('button', { name: 'Adicionar Dell XPS 13 ao carrinho' }).waitFor();
    },
  },
  {
    id: '06-01b-dell-adicionado',
    run: async (page) => {
      await catalogoPronto(page);
      await adicionar(page, 'iPhone 14');
      await adicionar(page, 'Dell XPS 13');
      await page.getByText('Adicionado', { exact: true }).nth(1).waitFor();
      await page.getByRole('button', { name: 'Carrinho de compras, 2 itens' }).waitFor();
    },
  },
];

if (!process.argv.includes('--sem-build') || !fs.existsSync(DIST)) {
  console.log('Compilando o front (VITE_API_URL vazio, vite.config.mjs próprio)…');
  await buildFront({ outDir: DIST });
}
const server = await startPreview({ outDir: DIST, port: PORT });
const browser = await launchBrowser();
fs.mkdirSync(OUT, { recursive: true });
let codigo = 0;
const medidas = {};
/** Mesma lógica de gerar-hotspots.js (medir): elementos interativos visíveis e não cobertos, em px CSS a partir do topo da página. */
const medir = (page) => page.evaluate(() => {
  const sel = 'a[href],button,input,select,textarea,[role=tab],[role=button],summary';
  const rotuloDe = (e) => {
    const lab = e.labels && e.labels[0] ? e.labels[0].innerText : '';
    return (e.getAttribute('aria-label') || lab || e.innerText || e.placeholder || '').replace(/\s+/g, ' ').trim();
  };
  const itens = [];
  document.querySelectorAll(sel).forEach((e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    const topo = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (!topo || !(topo === e || e.contains(topo) || topo.closest(sel) === e)) return;
    const tag = e.tagName;
    const tipo = e.getAttribute('role') === 'tab' ? 'aba' : tag === 'A' ? 'link' : tag === 'SELECT' ? 'seletor'
      : tag === 'TEXTAREA' ? 'campo' : tag === 'INPUT' ? (['checkbox', 'radio'].includes(e.type) ? 'caixa de seleção' : 'campo') : 'botão';
    let rotulo = rotuloDe(e);
    if (tipo === 'aba') rotulo = 'Aba ' + rotulo;
    if (tag === 'BUTTON' && e.type === 'submit') rotulo = 'Enviar: ' + rotulo;
    if (tag === 'INPUT' && !rotulo) rotulo = e.type === 'search' ? 'Busca' : 'Campo';
    itens.push({ rotulo, tipo, x: r.x + window.scrollX, y: r.y + window.scrollY, largura: r.width, altura: r.height,
      desabilitado: !!e.disabled || e.getAttribute('aria-disabled') === 'true', cabecalho: !!e.closest('header') });
  });
  return { itens, logado: !!Array.from(document.querySelectorAll('button')).find((b) => b.innerText.trim() === 'Sair') };
});
try {
  for (const t of TELAS) {
    const log = [];
    const externos = [];
    const erros = [];
    const handle = makeApiHandler({ ...defaultRoutes(newState()), ...(base.api ?? {}) }, log);
    const context = await newScreenContext(browser, { viewport: base.viewport, storage: base.storage, extraInit: base.extraInit });
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== server.origin) {
        externos.push(url.href);
        return route.abort();
      }
      const ehAsset = url.pathname.startsWith('/assets/') || url.pathname === '/favicon.svg';
      if (!ehAsset && ['fetch', 'xhr'].includes(route.request().resourceType())) return handle(route, url.pathname);
      return route.continue();
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => erros.push(String(e)));
    try {
      await page.goto(server.origin + base.rota, { waitUntil: 'domcontentloaded' });
      await t.run(page);
      // O clique no botão do Dell rola a página; com o cabeçalho fixo, a captura de página inteira o
      // fotografaria no meio, sobre os cards. Volta ao topo e espera estabilizar antes de capturar.
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForFunction(() => window.scrollY === 0);
      await settle(page, 400);
      const png = await page.screenshot({ animations: 'disabled', caret: 'hide', fullPage: true });
      fs.writeFileSync(path.join(OUT, `${t.id}.png`), png);
      // Mede com a janela do tamanho da página inteira, para nada ficar fora da tela (como no gerar-hotspots.js).
      const altura = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
      await page.setViewportSize({ width: 1440, height: altura });
      await settle(page);
      medidas[t.id] = { largura: 1440, altura, ...(await medir(page)) };
      const semMock = log.filter((l) => l.includes('SEM MOCK'));
      if (semMock.length || externos.length || erros.length) throw new Error([...semMock, ...externos, ...erros].join('\n'));
      console.log(`ok   ${t.id} -> ${path.join(OUT, t.id + '.png')}`);
    } catch (e) {
      codigo = 1;
      console.error(`FALHA ${t.id}: ${String(e.message).split('\n')[0]}`);
      try { await page.screenshot({ path: path.join(CACHE_DIR, `falha-${t.id}.png`) }); } catch { /* ignora */ }
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
if (!codigo) fs.writeFileSync(MEDIDAS, JSON.stringify(medidas, null, 2) + '\n');
process.exit(codigo);
