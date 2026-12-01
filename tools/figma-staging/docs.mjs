/** Gera TELAS.md, manifest.json e prototipo.json a partir de screens.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { DOCS_DIR, VIEWPORTS, fileBase } from './lib.mjs';
import { ANTES_DEPOIS, LIGACOES, NAO_CAPTURAVEIS, PROJETO, SCREENS, SECOES, TESTE_USUARIO } from './screens.mjs';
import { sha256 } from './lib.mjs';

const vpLabel = (v) => `${VIEWPORTS[v].width}x${VIEWPORTS[v].height}`;
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

const notas = (s) =>
  [s.forcar, s.notas, s.element ? `PNG recortado no elemento ${s.element}; o HTML guarda a página inteira.` : null, s.fullPage === false ? 'PNG da janela (overlay), não da página inteira.' : null]
    .filter(Boolean)
    .join(' · ');

export function buildTelas() {
  return SCREENS.map((s) => ({
    id: s.id,
    secao: SECOES[s.secao],
    nome: s.nome,
    viewport: vpLabel(s.viewport),
    png: `png/${fileBase(s)}.png`,
    html: `html/${fileBase(s)}.html`,
    rota: s.rota,
    estado: s.estado,
    notas: notas(s),
  }));
}

/** Entradas das seções 10 e 11: referência sem imagem (não há o que fotografar). */
export function buildReferencias() {
  const teste = TESTE_USUARIO.map((t, i) => ({
    id: `10-0${i + 1}`,
    secao: SECOES['10'],
    nome: t.tarefa,
    viewport: vpLabel('desktop'),
    png: null,
    html: null,
    rota: null,
    estado: 'Resultados do teste de usuário: [X]',
    notas: `Telas de apoio: ${t.telas.join(', ')}. Taxa de conclusão [X] · tempo [X] · erros [X] · clareza [X].`,
  }));
  const antes = ANTES_DEPOIS.map((a) => ({
    id: a.id,
    secao: SECOES['11'],
    nome: a.nome,
    viewport: vpLabel(a.viewport),
    png: null,
    html: null,
    rota: a.rota,
    estado: a.estado,
    notas: `Sem imagem do "Antes" (ver README). "Depois" = ${a.depois}. Métricas [X].`,
  }));
  return [...teste, ...antes];
}

export function buildManifest() {
  return {
    projeto: PROJETO.titulo,
    viewports: { desktop: vpLabel('desktop'), mobile: vpLabel('mobile'), deviceScaleFactor: 2 },
    telas: buildTelas(),
    referencias_sem_imagem: buildReferencias(),
    nao_capturaveis: NAO_CAPTURAVEIS,
  };
}

/** SHA-256 de cada PNG e HTML gravado em docs/figma-staging. */
export function buildHashes(outDir = DOCS_DIR) {
  const out = {};
  for (const sub of ['png', 'html']) {
    const dir = path.join(outDir, sub);
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) out[`${sub}/${f}`] = sha256(fs.readFileSync(path.join(dir, f)));
  }
  return out;
}

export function writeDocs(outDir = DOCS_DIR) {
  fs.mkdirSync(outDir, { recursive: true });
  const manifest = buildManifest();
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  fs.writeFileSync(path.join(outDir, 'hashes.json'), JSON.stringify(buildHashes(outDir), null, 2) + '\n');
  fs.writeFileSync(
    path.join(outDir, 'prototipo.json'),
    JSON.stringify(
      LIGACOES.map((l) => ({ de: l.de, gatilho: l.gatilho, para: l.para })),
      null,
      2,
    ) + '\n',
  );

  const ids = new Set(SCREENS.map((s) => s.id));
  for (const l of LIGACOES) {
    if (!ids.has(l.de) || !ids.has(l.para)) throw new Error(`Ligação com id inexistente: ${l.de} -> ${l.para}`);
  }
  const nome = (id) => `${id} ${SCREENS.find((s) => s.id === id).nome}`;

  const linhas = SCREENS.map(
    (s) => `| ${s.id} | ${SECOES[s.secao]} | \`${s.nome}\` — ${cell(s.estado)} | \`${s.rota}\` | ${vpLabel(s.viewport)} | ${cell(s.forcar)} |`,
  );
  const porSecao = Object.keys(SECOES).sort()
    .map((k) => `- **${SECOES[k]}**: ${SCREENS.filter((s) => s.secao === k).length} telas com imagem`)
    .join('\n');

  const md = `# TELAS — ${PROJETO.titulo}

Gerado por \`node tools/figma-staging/capture.mjs --docs\` a partir de \`tools/figma-staging/screens.mjs\`.
Fonte: ${PROJETO.fonte}. Desktop 1440x900 e mobile 390x844 (PNG com deviceScaleFactor 2).
Os dados são fictícios (fixtures em \`tools/figma-staging/fixtures/\`); a API é simulada com \`page.route()\`.

Total: **${SCREENS.length} telas/estados** (cada um com 1 PNG e 1 HTML). As seções 09, 10 e 11 não têm imagem própria e aparecem nas tabelas abaixo.

${porSecao}

## Telas capturadas

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
${linhas.join('\n')}

## 09 Protótipo (ligações entre telas)

A seção 09 não tem telas próprias: ela liga as telas acima. As ligações abaixo foram lidas do código
(\`Link\`, \`navigate\`, \`openCart\`, \`openAuth\`) e também estão em \`prototipo.json\`.

| de | gatilho | para |
|---|---|---|
${LIGACOES.map((l) => `| ${cell(nome(l.de))} | ${cell(l.gatilho)} | ${cell(nome(l.para))} |`).join('\n')}

## 10 Teste de usuário

A seção 10 reaproveita telas das seções 05 a 07 para cada tarefa de \`docs/TESTE_USUARIO.md\`.
Os resultados ainda não existem, por isso ficam como **[X]**.

| tarefa | telas de apoio | taxa de conclusão | tempo (s) | erros | clareza (1–5) |
|---|---|---|---|---|---|
${TESTE_USUARIO.map((t) => `| ${cell(t.tarefa)} | ${t.telas.map(nome).join('; ')} | ${t.taxaConclusao} | ${t.tempo} | ${t.erros} | ${t.clareza} |`).join('\n')}

## 11 Antes vs. Depois

${PROJETO.antesDepois.situacao}

| id | tela de referência | "Depois" | imagem do "Antes" |
|---|---|---|---|
${ANTES_DEPOIS.map((a) => `| ${a.id} | ${cell(a.estado)} | ${nome(a.depois)} | sem imagem (não existe) |`).join('\n')}

| Tarefa | Métrica | Antes | Depois | Variação |
|---|---|---|---|---|
${PROJETO.antesDepois.tabela.map((r) => `| ${r.join(' | ')} |`).join('\n')}

## Itens não capturáveis

| item | motivo |
|---|---|
${NAO_CAPTURAVEIS.map((n) => `| ${cell(n.item)} | ${cell(n.motivo)} |`).join('\n')}
`;
  fs.writeFileSync(path.join(outDir, 'TELAS.md'), md);
  return { manifest };
}
