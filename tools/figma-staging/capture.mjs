#!/usr/bin/env node
/**
 * Captura as telas de screens.mjs (PNG + HTML autocontido) com a API simulada.
 *
 *   node tools/figma-staging/capture.mjs                 captura tudo
 *   node tools/figma-staging/capture.mjs --only=06-02    só algumas telas (separe por vírgula)
 *   node tools/figma-staging/capture.mjs --docs          só regenera TELAS.md/manifest.json/prototipo.json
 *   node tools/figma-staging/capture.mjs --determinismo  captura duas vezes e compara hashes
 *   node tools/figma-staging/capture.mjs --verificar     confere HTML offline x PNG
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  CACHE_DIR, DOCS_DIR, buildFront, compareHtmlWithPng, fileBase, launchBrowser,
  makeApiHandler, newScreenContext, settle, sha256, snapshotHtml, startPreview,
} from './lib.mjs';
import { writeDocs } from './docs.mjs';
import { defaultRoutes, newState } from './mock-api.mjs';
import { SCREENS } from './screens.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.some((a) => a === `--${n}` || a.startsWith(`--${n}=`));
const opt = (n) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];

const PORT = 4173;
const OUT_BUILD = path.join(CACHE_DIR, 'dist');

async function captureAll({ outDir, only, browser, origin }) {
  fs.mkdirSync(path.join(outDir, 'png'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'html'), { recursive: true });
  const falhas = [];
  const list = SCREENS.filter((s) => !only || only.includes(s.id));
  for (const s of list) {
    const log = [];
    const externos = [];
    const erros = [];
    const state = newState();
    const handle = makeApiHandler({ ...defaultRoutes(state), ...(s.api ?? {}) }, log);
    const context = await newScreenContext(browser, { viewport: s.viewport, storage: s.storage, extraInit: s.extraInit });
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) {
        externos.push(url.href);
        return route.abort();
      }
      // Com VITE_API_URL vazio a API vive no mesmo host: só fetch/XHR é API; navegação e assets seguem para o preview.
      const ehAsset = url.pathname.startsWith('/assets/') || url.pathname === '/favicon.svg';
      if (!ehAsset && ['fetch', 'xhr'].includes(route.request().resourceType())) return handle(route, url.pathname);
      return route.continue();
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => erros.push(String(e)));
    try {
      await page.goto(origin + s.rota, { waitUntil: 'domcontentloaded' });
      await s.run?.(page);
      await settle(page);
      const base = fileBase(s);
      const shotOpts = { animations: 'disabled', caret: 'hide' };
      if (s.element) {
        // Foto de um elemento rola a página: o header sticky apareceria por cima do recorte. Só afeta o PNG.
        await page.evaluate(() => {
          const st = document.createElement('style');
          st.setAttribute('data-figma-staging', '');
          st.textContent = '.sticky{position:static!important}';
          document.head.appendChild(st);
        });
      }
      const png = s.element
        ? await page.locator(s.element).screenshot(shotOpts)
        : await page.screenshot({ ...shotOpts, fullPage: s.fullPage !== false });
      fs.writeFileSync(path.join(outDir, 'png', `${base}.png`), png);
      fs.writeFileSync(path.join(outDir, 'html', `${base}.html`), await snapshotHtml(page, { title: `${s.id} ${s.nome}` }));
      const semMock = log.filter((l) => l.includes('SEM MOCK'));
      if (semMock.length || externos.length || erros.length) {
        throw new Error([...semMock, ...externos.map((u) => `requisição externa bloqueada: ${u}`), ...erros].join('\n'));
      }
      console.log(`ok   ${s.id} ${s.nome}`);
    } catch (e) {
      falhas.push(s.id);
      console.error(`FALHA ${s.id} ${s.nome}: ${String(e.message).split('\n')[0]}`);
      try {
        fs.mkdirSync(path.join(CACHE_DIR, 'falhas'), { recursive: true });
        await page.screenshot({ path: path.join(CACHE_DIR, 'falhas', `${s.id}.png`) });
      } catch {
        /* ignora */
      }
    } finally {
      await context.close();
    }
  }
  return falhas;
}

function hashDir(dir) {
  const out = {};
  for (const sub of ['png', 'html']) {
    for (const f of fs.existsSync(path.join(dir, sub)) ? fs.readdirSync(path.join(dir, sub)) : []) {
      out[`${sub}/${f}`] = sha256(fs.readFileSync(path.join(dir, sub, f)));
    }
  }
  return out;
}

async function main() {
  if (flag('docs')) {
    writeDocs();
    console.log(`TELAS.md, manifest.json e prototipo.json gerados (${SCREENS.length} telas).`);
    return;
  }
  const only = opt('only')?.split(',');
  if (!flag('sem-build') || !fs.existsSync(OUT_BUILD)) {
    console.log('Compilando o front (VITE_API_URL vazio, vite.config.mjs próprio)…');
    await buildFront({ outDir: OUT_BUILD });
  }
  const server = await startPreview({ outDir: OUT_BUILD, port: PORT });
  const browser = await launchBrowser();
  let codigo = 0;
  try {
    if (flag('verificar')) {
      let ruim = 0;
      for (const s of SCREENS.filter((x) => !only || only.includes(x.id))) {
        const base = fileBase(s);
        const r = await compareHtmlWithPng(browser, {
          htmlPath: path.join(DOCS_DIR, 'html', `${base}.html`),
          pngPath: path.join(DOCS_DIR, 'png', `${base}.png`),
          viewport: s.viewport,
          fullPage: s.fullPage !== false,
          element: s.element,
        });
        const pct = r.sameSize ? (r.diffRatio * 100).toFixed(2) + '%' : `tamanhos diferentes ${r.a} x ${r.b}`;
        const problema = r.external.length > 0 || !r.sameSize || r.diffRatio > 0.02;
        if (problema) ruim++;
        console.log(`${problema ? 'DIF ' : 'ok  '} ${s.id} ${s.nome}: diferença ${pct}${r.external.length ? ` · requisições externas: ${r.external.length}` : ''}`);
      }
      codigo = ruim ? 1 : 0;
    } else if (flag('determinismo')) {
      const a = path.join(CACHE_DIR, 'rodada-a');
      const b = path.join(CACHE_DIR, 'rodada-b');
      fs.rmSync(a, { recursive: true, force: true });
      fs.rmSync(b, { recursive: true, force: true });
      const f1 = await captureAll({ outDir: a, only, browser, origin: server.origin });
      const f2 = await captureAll({ outDir: b, only, browser, origin: server.origin });
      const ha = hashDir(a);
      const hb = hashDir(b);
      const diff = Object.keys({ ...ha, ...hb }).filter((k) => ha[k] !== hb[k]);
      console.log(`\nArquivos comparados: ${Object.keys(ha).length}. Diferentes: ${diff.length}.`);
      diff.forEach((d) => console.log('  diferente:', d));
      codigo = diff.length || f1.length || f2.length ? 1 : 0;
    } else {
      const falhas = await captureAll({ outDir: DOCS_DIR, only, browser, origin: server.origin });
      writeDocs();
      if (falhas.length) console.error(`\nTelas com falha: ${falhas.join(', ')}`);
      codigo = falhas.length ? 1 : 0;
    }
  } finally {
    await browser.close();
    await server.close();
  }
  process.exit(codigo);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
