/**
 * Motor de captura: sobe o front compilado, simula a API com page.route(),
 * congela tempo/animações e salva PNG + HTML autocontido.
 * Nada aqui fala com uma API real: qualquer requisição fora do front ou sem
 * mock vira erro.
 */
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const TOOLS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(TOOLS_DIR, '../..');
export const FRONTEND = path.join(ROOT, 'frontend');
export const DOCS_DIR = path.join(ROOT, 'docs', 'figma-staging');
export const CACHE_DIR = path.join(TOOLS_DIR, '.cache');

const req = createRequire(path.join(FRONTEND, 'package.json'));

export const VIEWPORTS = {
  desktop: { width: 1440, height: 900, mobile: false },
  mobile: { width: 390, height: 844, mobile: true },
};

/** Relógio fixo: 10/03/2026 10:00 em Brasília. */
export const FROZEN_NOW = Date.UTC(2026, 2, 10, 13, 0, 0);
export const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const fileBase = (screen) => `${screen.id}-${slug(screen.nome)}`;

function loadPlaywright() {
  for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
    try {
      return req(name);
    } catch {
      /* tenta o próximo */
    }
  }
  throw new Error('Playwright não encontrado. Rode `npm ci` em frontend/ ou instale o playwright.');
}

/** Compila o front com a API apontando para o mesmo host (/api/v1), sem tocar em frontend/dist. */
export function buildFront({ apiBase, outDir, extraEnv = {} }) {
  const viteBin = path.join(path.dirname(req.resolve('vite/package.json')), 'bin/vite.js');
  fs.rmSync(outDir, { recursive: true, force: true });
  execFileSync(process.execPath, [viteBin, 'build', '--outDir', outDir, '--emptyOutDir'], {
    cwd: FRONTEND,
    env: { ...process.env, VITE_API_URL: apiBase, ...extraEnv },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
}

export async function startPreview({ outDir, port }) {
  const viteEntry = path.join(path.dirname(req.resolve('vite/package.json')), 'dist/node/index.js');
  const vite = await import(pathToFileURL(viteEntry).href);
  const server = await vite.preview({
    root: FRONTEND,
    configFile: path.join(FRONTEND, 'vite.config.ts'),
    logLevel: 'error',
    build: { outDir },
    preview: { port, strictPort: true, host: '127.0.0.1' },
  });
  return { origin: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.httpServer.close(r)) };
}

/* ----------------------------- API simulada ----------------------------- */

const compile = (pattern) =>
  new RegExp('^' + pattern.replace(/:[a-zA-Z]+/g, '([^/]+)').replace(/\*/g, '.*') + '/?$');

/**
 * `routes`: { 'GET /produtos': spec | (ctx) => spec }.
 * spec: { status, json?, text? } | 'hang' (nunca responde) | 'abort' (falha de rede).
 */
export function makeApiHandler(routes, log) {
  const table = Object.entries(routes).map(([key, handler]) => {
    const [method, pattern] = key.split(' ');
    return { method, re: compile(pattern), handler };
  });
  return async function handle(route, apiPath) {
    const request = route.request();
    const method = request.method();
    const hit = table.find((r) => r.method === method && r.re.test(apiPath));
    log.push(`${method} ${apiPath}${hit ? '' : '  <-- SEM MOCK'}`);
    if (!hit) {
      return route.fulfill({ status: 599, body: `sem mock para ${method} ${apiPath}` });
    }
    let spec = hit.handler;
    if (typeof spec === 'function') {
      const m = apiPath.match(hit.re);
      let body;
      try {
        body = request.postDataJSON();
      } catch {
        body = undefined;
      }
      spec = await spec({ params: m.slice(1), body, headers: request.headers(), path: apiPath });
    }
    if (spec === 'hang') return new Promise(() => undefined);
    if (spec === 'abort') return route.abort('failed');
    const headers = { 'content-type': spec.text !== undefined ? 'text/plain; charset=utf-8' : 'application/json' };
    return route.fulfill({
      status: spec.status ?? 200,
      headers,
      body: spec.text !== undefined ? spec.text : spec.json !== undefined ? JSON.stringify(spec.json) : '',
    });
  };
}

/* ------------------------------ Contexto -------------------------------- */

const FREEZE_SCRIPT = `(() => {
  const FIXED = ${FROZEN_NOW};
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(FIXED); else super(...a); }
    static now() { return FIXED; }
  }
  window.Date = FakeDate;
  const css = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important;scroll-behavior:auto!important}';
  const add = () => {
    const s = document.createElement('style');
    s.setAttribute('data-figma-staging', '');
    s.textContent = css;
    document.documentElement.appendChild(s);
  };
  if (document.documentElement) add();
  else {
    const mo = new MutationObserver(() => {
      if (document.documentElement) {
        mo.disconnect();
        add();
      }
    });
    mo.observe(document, { childList: true });
  }
})();`;

export async function newScreenContext(browser, { viewport, storage = {}, extraInit, colorScheme = 'light' }) {
  const vp = VIEWPORTS[viewport];
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 2,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    reducedMotion: 'reduce',
    colorScheme,
    serviceWorkers: 'block',
  });
  await context.addInitScript(FREEZE_SCRIPT);
  await context.addInitScript(
    ({ storage }) => {
      try {
        if (sessionStorage.getItem('__figma_seed')) return;
        sessionStorage.setItem('__figma_seed', '1');
        for (const [k, v] of Object.entries(storage)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      } catch {
        /* ignora */
      }
    },
    { storage },
  );
  if (extraInit) await context.addInitScript(extraInit);
  return context;
}

export async function settle(page, extraMs = 120) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.waitForTimeout(extraMs);
}

/* ----------------------------- HTML autocontido ------------------------- */

/** Serializa o DOM renderizado com CSS e fontes em data: URI (sem depender do servidor). */
export async function snapshotHtml(page, { title }) {
  return page.evaluate(async (title) => {
    const blobToDataUrl = (blob) =>
      new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.onerror = rej;
        fr.readAsDataURL(blob);
      });
    const cache = new Map();
    const inline = async (url) => {
      if (url.startsWith('data:')) return url;
      if (!cache.has(url)) {
        cache.set(
          url,
          fetch(url)
            .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(url))))
            .then(blobToDataUrl),
        );
      }
      return cache.get(url);
    };
    const urlRe = /url\(\s*(["']?)([^"')]+)\1\s*\)/g;
    const inlineCssUrls = async (cssText, base) => {
      const found = [...cssText.matchAll(urlRe)];
      let out = cssText;
      for (const m of found) {
        const raw = m[2];
        if (raw.startsWith('data:') || raw.startsWith('#')) continue;
        try {
          const abs = new URL(raw, base).href;
          out = out.split(m[0]).join(`url("${await inline(abs)}")`);
        } catch {
          /* mantém */
        }
      }
      return out;
    };

    const loaded = new Set(performance.getEntriesByType('resource').map((e) => e.name));
    let css = '';
    const walk = async (rules, base) => {
      let text = '';
      for (const rule of rules) {
        if (rule.type === CSSRule.FONT_FACE_RULE) {
          const src = rule.style.getPropertyValue('src');
          const urls = [...src.matchAll(urlRe)].map((m) => new URL(m[2], base).href);
          // Só embute as fontes que a página realmente baixou (subconjuntos usados).
          if (urls.length && !urls.some((u) => loaded.has(u))) continue;
          text += (await inlineCssUrls(rule.cssText, base)) + '\n';
        } else {
          text += (await inlineCssUrls(rule.cssText, base)) + '\n';
        }
      }
      return text;
    };
    for (const sheet of Array.from(document.styleSheets)) {
      if (sheet.ownerNode && sheet.ownerNode.hasAttribute && sheet.ownerNode.hasAttribute('data-figma-staging')) continue;
      let rules;
      try {
        rules = sheet.cssRules;
      } catch {
        continue;
      }
      css += await walk(rules, sheet.href || location.href);
    }

    // Estado de formulários que não aparece no HTML serializado.
    const liveFields = Array.from(document.querySelectorAll('input, textarea, select'));
    const clone = document.documentElement.cloneNode(true);
    const cloneFields = Array.from(clone.querySelectorAll('input, textarea, select'));
    liveFields.forEach((el, i) => {
      const c = cloneFields[i];
      if (!c) return;
      if (el.tagName === 'INPUT') {
        if (el.type === 'checkbox' || el.type === 'radio') {
          if (el.checked) c.setAttribute('checked', '');
          else c.removeAttribute('checked');
        } else c.setAttribute('value', el.value);
      } else if (el.tagName === 'TEXTAREA') c.textContent = el.value;
      else if (el.tagName === 'SELECT') {
        Array.from(c.options).forEach((o, k) => (el.options[k].selected ? o.setAttribute('selected', '') : o.removeAttribute('selected')));
      }
    });
    // Canvas (ex.: WebGL) vira imagem estática.
    const liveCanvas = Array.from(document.querySelectorAll('canvas'));
    const cloneCanvas = Array.from(clone.querySelectorAll('canvas'));
    liveCanvas.forEach((el, i) => {
      try {
        const url = el.toDataURL('image/png');
        const img = document.createElement('img');
        img.src = url;
        img.setAttribute('style', el.getAttribute('style') || '');
        img.width = el.clientWidth;
        img.height = el.clientHeight;
        img.className = el.className;
        cloneCanvas[i].replaceWith(img);
      } catch {
        /* mantém */
      }
    });
    // Imagens <img>.
    const liveImgs = Array.from(document.querySelectorAll('img[src]'));
    const cloneImgs = Array.from(clone.querySelectorAll('img[src]'));
    for (let i = 0; i < liveImgs.length; i++) {
      const src = liveImgs[i].currentSrc || liveImgs[i].src;
      if (!src || src.startsWith('data:')) continue;
      try {
        cloneImgs[i].setAttribute('src', await inline(src));
        cloneImgs[i].removeAttribute('srcset');
      } catch {
        /* mantém */
      }
    }

    clone.querySelectorAll('script, noscript, style, link, [data-figma-staging]').forEach((n) => n.remove());
    const head = clone.querySelector('head');
    const style = document.createElement('style');
    style.textContent = css;
    head.appendChild(style);
    if (!head.querySelector('meta[charset]')) {
      const m = document.createElement('meta');
      m.setAttribute('charset', 'utf-8');
      head.prepend(m);
    }
    const t = head.querySelector('title') ?? head.appendChild(document.createElement('title'));
    t.textContent = title;
    return '<!doctype html>\n' + clone.outerHTML + '\n';
  }, title);
}

/* ------------------------------ Utilidades ------------------------------ */

export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

export function listFiles(dir) {
  return fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
}

export async function launchBrowser() {
  const { chromium } = loadPlaywright();
  return chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb'] });
}

/** Compara o HTML autocontido (aberto via file://, sem rede) com o PNG salvo. */
export async function compareHtmlWithPng(browser, { htmlPath, pngPath, viewport, fullPage, element }) {
  const vp = VIEWPORTS[viewport];
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 2,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  const external = [];
  await context.route('**/*', (route) => {
    const u = route.request().url();
    if (u.startsWith('file:') || u.startsWith('data:')) return route.continue();
    external.push(u);
    return route.abort();
  });
  const page = await context.newPage();
  await page.goto(pathToFileURL(htmlPath).href);
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
  await settle(page);
  const shot = element
    ? await page.locator(element).screenshot({ animations: 'disabled', caret: 'hide' })
    : await page.screenshot({ fullPage, animations: 'disabled', caret: 'hide' });
  const png = fs.readFileSync(pngPath);
  const result = await page.evaluate(
    async ({ a, b }) => {
      const load = (b64) =>
        new Promise((res) => {
          const img = new Image();
          img.onload = () => res(img);
          img.src = 'data:image/png;base64,' + b64;
        });
      const [ia, ib] = await Promise.all([load(a), load(b)]);
      if (ia.width !== ib.width || ia.height !== ib.height) {
        return { sameSize: false, a: [ia.width, ia.height], b: [ib.width, ib.height] };
      }
      const draw = (img) => {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const x = c.getContext('2d');
        x.drawImage(img, 0, 0);
        return x.getImageData(0, 0, img.width, img.height).data;
      };
      const da = draw(ia);
      const db = draw(ib);
      let diff = 0;
      for (let i = 0; i < da.length; i += 4) {
        if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 48) diff++;
      }
      return { sameSize: true, diffRatio: diff / (da.length / 4) };
    },
    { a: shot.toString('base64'), b: png.toString('base64') },
  );
  await context.close();
  return { ...result, external };
}
