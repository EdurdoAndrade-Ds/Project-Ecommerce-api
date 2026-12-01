/**
 * Testes das ferramentas (sem navegador): node --test tools/figma-staging/tests/
 * Conferem consistência entre screens.mjs, TELAS.md, manifest.json, prototipo.json,
 * hashes.json e os arquivos em docs/figma-staging/{png,html}.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DOCS_DIR, FROZEN_NOW, ROOT, VIEWPORTS, fileBase, makeApiHandler, sha256, slug } from '../lib.mjs';
import { buildManifest } from '../docs.mjs';
import { ANTES_DEPOIS, LIGACOES, NAO_CAPTURAVEIS, SCREENS, SECOES, TESTE_USUARIO } from '../screens.mjs';

const lerJson = (n) => JSON.parse(fs.readFileSync(path.join(DOCS_DIR, n), 'utf8'));
const ls = (d) => fs.readdirSync(path.join(DOCS_DIR, d)).sort();

test('seções têm exatamente os nomes pedidos', () => {
  assert.deepEqual(Object.keys(SECOES).sort().map((k) => SECOES[k]), [
    '05 Catálogo e Telas principais',
    '06 Fluxos (auth, checkout, confirmação, pedidos)',
    '07 Estados e erros',
    '08 Mobile',
    '09 Protótipo',
    '10 Teste de usuário',
    '11 Antes vs. Depois',
    '12 Protótipos e Handoff',
  ]);
});

test('telas: ids únicos, seção e viewport válidos, campos obrigatórios', () => {
  const ids = SCREENS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, 'ids repetidos');
  for (const s of SCREENS) {
    assert.ok(SECOES[s.secao], `${s.id}: seção inválida`);
    assert.ok(s.id.startsWith(`${s.secao}-`), `${s.id}: prefixo diferente da seção`);
    assert.ok(VIEWPORTS[s.viewport], `${s.id}: viewport inválido`);
    for (const campo of ['nome', 'rota', 'estado', 'forcar']) assert.ok(s[campo], `${s.id}: falta ${campo}`);
    assert.ok(s.rota.startsWith('/'), `${s.id}: rota deve começar com /`);
    if (s.viewport === 'mobile') assert.equal(s.secao, '08', `${s.id}: mobile só na seção 08`);
  }
});

test('nomes de arquivo não colidem nem ignorando a caixa', () => {
  const bases = SCREENS.map((s) => fileBase(s).toLowerCase());
  assert.equal(new Set(bases).size, bases.length);
});

test('viewports e relógio fixo', () => {
  assert.deepEqual([VIEWPORTS.desktop.width, VIEWPORTS.desktop.height], [1440, 900]);
  assert.deepEqual([VIEWPORTS.mobile.width, VIEWPORTS.mobile.height], [390, 844]);
  assert.equal(new Date(FROZEN_NOW).toISOString(), '2026-03-10T13:00:00.000Z');
});

test('protótipo: toda ligação aponta para ids que existem', () => {
  const ids = new Set(SCREENS.map((s) => s.id));
  for (const l of LIGACOES) {
    assert.ok(ids.has(l.de), `de inexistente: ${l.de}`);
    assert.ok(ids.has(l.para), `para inexistente: ${l.para}`);
    assert.ok(l.gatilho);
  }
  const arquivo = lerJson('prototipo.json');
  assert.equal(arquivo.length, LIGACOES.length);
  for (const l of arquivo) {
    assert.deepEqual(Object.keys(l), ['de', 'gatilho', 'para']);
    assert.ok(ids.has(l.de) && ids.has(l.para));
  }
});

test('seção 10: todas as métricas são [X]', () => {
  for (const t of TESTE_USUARIO) {
    for (const k of ['taxaConclusao', 'tempo', 'erros', 'clareza']) assert.equal(t[k], '[X]');
    for (const id of t.telas) assert.ok(SCREENS.some((s) => s.id === id), `tela de apoio inexistente: ${id}`);
  }
});

test('seção 11: referências apontam para telas "Depois" que existem', () => {
  for (const a of ANTES_DEPOIS) assert.ok(SCREENS.some((s) => s.id === a.depois), a.id);
});

test('não capturáveis têm item e motivo', () => {
  assert.ok(NAO_CAPTURAVEIS.length > 0);
  for (const n of NAO_CAPTURAVEIS) assert.ok(n.item && n.motivo.length > 20);
});

test('contagens batem: TELAS.md = manifest = PNG = HTML', () => {
  const md = fs.readFileSync(path.join(DOCS_DIR, 'TELAS.md'), 'utf8');
  const tabela = md.split('## Telas capturadas')[1].split('\n## ')[0];
  const linhas = tabela.split('\n').filter((l) => /^\| \d\d-\d\d \|/.test(l));
  const manifest = lerJson('manifest.json');
  assert.equal(linhas.length, SCREENS.length);
  assert.equal(manifest.telas.length, SCREENS.length);
  assert.equal(ls('png').length, SCREENS.length);
  assert.equal(ls('html').length, SCREENS.length);
  assert.deepEqual(manifest.telas, buildManifest().telas, 'manifest.json desatualizado: rode capture.mjs --docs');
  for (const e of manifest.telas) {
    assert.deepEqual(Object.keys(e), ['id', 'secao', 'nome', 'viewport', 'png', 'html', 'rota', 'estado', 'notas']);
    assert.ok(fs.existsSync(path.join(DOCS_DIR, e.png)), e.png);
    assert.ok(fs.existsSync(path.join(DOCS_DIR, e.html)), e.html);
  }
  for (const r of manifest.referencias_sem_imagem) {
    assert.equal(r.png, null);
    assert.equal(r.html, null);
  }
  assert.ok(manifest.nao_capturaveis.length > 0);
});

test('cabeçalho do TELAS.md tem as colunas pedidas', () => {
  const md = fs.readFileSync(path.join(DOCS_DIR, 'TELAS.md'), 'utf8');
  assert.ok(md.includes('| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |'));
});

test('hashes.json bate com os arquivos e os PNGs são 2x', () => {
  const hashes = lerJson('hashes.json');
  assert.equal(Object.keys(hashes).length, SCREENS.length * 2);
  for (const [rel, h] of Object.entries(hashes)) {
    assert.match(h, /^[0-9a-f]{64}$/);
    assert.equal(sha256(fs.readFileSync(path.join(DOCS_DIR, rel))), h, rel);
  }
  for (const s of SCREENS.filter((x) => !x.element && x.fullPage === false)) {
    const buf = fs.readFileSync(path.join(DOCS_DIR, 'png', `${fileBase(s)}.png`));
    assert.equal(buf.readUInt32BE(16), VIEWPORTS[s.viewport].width * 2, `${s.id}: largura do PNG`);
  }
});

test('HTMLs são autocontidos: sem script, sem URL http(s) para carregar recursos', () => {
  for (const f of ls('html')) {
    const html = fs.readFileSync(path.join(DOCS_DIR, 'html', f), 'utf8');
    assert.ok(!/<script/i.test(html), `${f}: tem <script>`);
    assert.ok(!/<link[^>]+href=/i.test(html), `${f}: tem <link>`);
    assert.ok(/@font-face[^}]*Inter/i.test(html), `${f}: sem fonte Inter inline`);
    assert.ok(/url\("data:font\//.test(html), `${f}: fonte não está em data:`);
    assert.ok(!/(src|href)="https?:\/\//i.test(html.replace(/<a [^>]*>/g, '')), `${f}: recurso externo`);
  }
});

test('sem segredos nem .env no pacote', () => {
  const alvo = [path.join(ROOT, 'tools', 'figma-staging'), DOCS_DIR];
  const proibido = /(AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,})/;
  const varrer = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === '.cache' || e.name === 'node_modules') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) varrer(p);
      else {
        assert.ok(!/^\.env/.test(e.name), `arquivo .env: ${p}`);
        if (/\.(mjs|json|md|html)$/.test(e.name)) assert.ok(!proibido.test(fs.readFileSync(p, 'utf8')), `possível segredo: ${p}`);
      }
    }
  };
  alvo.forEach(varrer);
});

test('slug e sha256', () => {
  assert.equal(slug('Catálogo / Visitante!'), 'catalogo-visitante');
  assert.equal(sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('API simulada: responde pelo mock, devolve 599 sem mock e registra', async () => {
  const log = [];
  const respostas = [];
  const rota = (method) => ({ request: () => ({ method: () => method, postDataJSON: () => ({ x: 1 }), headers: () => ({}) }), fulfill: (r) => respostas.push(r), abort: () => respostas.push('abort') });
  const handle = makeApiHandler({ 'GET /produtos': { json: [1] }, 'GET /api/pedidos/:id': ({ params }) => ({ json: { id: Number(params[0]) } }), 'POST /auth/client': 'abort' }, log);
  await handle(rota('GET'), '/produtos');
  await handle(rota('GET'), '/api/pedidos/7');
  await handle(rota('POST'), '/auth/client');
  await handle(rota('GET'), '/outra-coisa');
  assert.equal(JSON.parse(respostas[0].body)[0], 1);
  assert.equal(JSON.parse(respostas[1].body).id, 7);
  assert.equal(respostas[2], 'abort');
  assert.equal(respostas[3].status, 599);
  assert.ok(log[3].includes('SEM MOCK'));
});
