#!/usr/bin/env node
/**
 * Gera docs/teste-maze/hotspots.json, fluxos.json e copia os PNGs para telas/.
 * Mede cada area clicavel abrindo o HTML de docs/figma-staging/html no tamanho do frame
 * (1440x900 desktop, 390x844 mobile; pagina inteira quando o PNG e maior que a janela).
 *
 *   node docs/teste-maze/gerar-hotspots.js
 *
 * Requer o pacote "playwright" resolvivel por require (nao precisa rodar "playwright install"
 * se o chromium ja existe). Use NODE_PATH se ele estiver fora do projeto.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '..');
const PACOTE = path.join(RAIZ, 'figma-staging');
const SAIDA = __dirname;

// Telas usadas no estudo (todas confirmadas no manifest.json). "usos" diz de que tarefa cada uma participa.
const TELAS = {
  '05-01': 'T1 inicio',
  '06-01': 'T1 apoio (catalogo logo depois de Adicionar, janela de 900 px: o Dell fica fora do quadro)',
  '06-02': 'T1 fim / T2 inicio',
  '05-03': 'T1 apoio (filtro)',
  '05-06': 'T1 apoio (busca)',
  '07-06': 'T1 apoio (carrinho vazio)',
  '06-05': 'T2 (login sobre o checkout)',
  '06-06': 'T2',
  '06-03': 'T3 (modal Entrar) / T2 apoio',
  '06-04': 'T2 apoio (Criar Conta)',
  '07-14': 'T2 apoio (validacao do login)',
  '06-07': 'T2 fim / T3 inicio',
  '07-10': 'T3',
  '06-08': 'T3 fim',
  '07-09': 'T3 apoio (falha de pagamento)',
  '07-11': 'T3 apoio (processando)',
  '07-12': 'T3 apoio (sem conexao)',
  '05-02': 'T4 inicio',
  '05-04': 'T4',
  '06-09': 'T4',
  '06-10': 'T4 fim',
  '05-05': 'T4 apoio (detalhe do pedido pendente)',
  '06-11': 'T4 apoio (pedido pago)',
  '06-12': 'T4 apoio (pedido cancelado)',
};

// Capturas proprias do kit (tools/figma-staging/capture-t1.mjs): nao estao no manifest nem tem HTML.
// As medidas das areas clicaveis vem de medidas-t1.json, gravado pela propria captura.
const CAPTURAS = {
  '06-01-completa': { nome: 'catalogo-adicionar-iphone-pagina-inteira', uso: 'T1: catalogo depois de Adicionar iPhone 14 (carrinho com 1 item), pagina inteira com o botao do Dell XPS 13 visivel', origem: 'captura real: clique em "Adicionar iPhone 14 ao carrinho" (tools/figma-staging/capture-t1.mjs); pagina inteira; fora do manifest' },
  '06-01b-dell-adicionado': { nome: 'catalogo-adicionar-dell-pagina-inteira', uso: 'T1: catalogo depois de Adicionar iPhone 14 e Adicionar Dell XPS 13 (carrinho com 2 itens), pagina inteira', origem: 'captura real: cliques em "Adicionar iPhone 14" e "Adicionar Dell XPS 13" (tools/figma-staging/capture-t1.mjs); pagina inteira; fora do manifest' },
};

// Regras de destino. Primeiro as da tela, depois as globais. re = regex no rotulo; n = n-esima ocorrencia (0..)
// do mesmo rotulo na tela (em ordem de leitura); ajuste = motivo de o destino do estudo diferir do prototipo.json.
// Sem regra = clique que o prototipo nao leva a lugar nenhum (destino null).
const POR_TELA = {
  '05-01': [
    { re: /^Adicionar iPhone 14/, destino: '06-01-completa', ajuste: 'prototipo.json leva a 06-01 (janela de 900 px, sem o botao do Dell); no estudo (T1) leva a captura de pagina inteira' },
    { re: /^Buscar/, destino: '05-06' },
    { re: /^(Somente disponíveis|Com desconto|Ordenar por)/, destino: '05-03' },
  ],
  '06-01-completa': [
    { re: /^Adicionar Dell XPS 13/, destino: '06-01b-dell-adicionado' },
    { re: /^Carrinho de compras/, destino: null, ajuste: 'o selo mostra 1 item e o drawer (06-02) mostra 2; sem destino aqui, o participante precisa clicar em Adicionar do Dell XPS 13 antes (T1 tem 3 cliques)' },
    { re: /^Buscar/, destino: '05-06' },
    { re: /^(Somente disponíveis|Com desconto|Ordenar por)/, destino: '05-03' },
  ],
  '06-01b-dell-adicionado': [
    { re: /^Buscar/, destino: '05-06' },
    { re: /^(Somente disponíveis|Com desconto|Ordenar por)/, destino: '05-03' },
  ],
  '06-01': [
    { re: /^Buscar/, destino: '05-06' },
    { re: /^(Somente disponíveis|Com desconto|Ordenar por)/, destino: '05-03' },
  ],
  '06-02': [
    { re: /^Finalizar Compra/, destino: '06-05' },
    { re: /^Continuar comprando/, destino: '05-02' },
  ],
  '05-03': [{ re: /^Limpar filtros/, destino: '05-01' }, { re: /^Buscar/, destino: '05-06' }],
  '05-06': [{ re: /^Limpar filtros/, destino: '05-01' }],
  '07-06': [{ re: /^(Ver produtos|Fechar carrinho)/, destino: '05-01' }],
  '06-05': [
    { re: /^Enviar: Entrar/, destino: '06-06' },
    { re: /^(Aba Criar Conta|Criar conta)/, destino: '06-04' },
  ],
  '06-03': [
    { re: /^Enviar: Entrar/, destino: '06-08', ajuste: 'prototipo.json leva a 05-02; no estudo (T3) o login depois da sessao expirada leva ao pagamento confirmado' },
    { re: /^(Aba Criar Conta|Criar conta)/, destino: '06-04' },
  ],
  '07-14': [
    { re: /^Enviar: Entrar/, destino: '05-02' },
    { re: /^(Aba Criar Conta|Criar conta)/, destino: '06-04' },
  ],
  '06-04': [
    { re: /^Enviar: Criar conta/, destino: '05-02' },
    { re: /^(Aba Entrar|Entrar)$/, destino: '06-03' },
  ],
  '06-06': [
    { re: /^Confirmar pedido/, destino: '06-07' },
    { re: /^Editar carrinho/, destino: '06-02' },
  ],
  '06-07': [
    { re: /^Pagar R\$/, destino: '07-10', ajuste: 'prototipo.json leva a 06-08 (sucesso) ou 07-10 (401); no estudo (T3) o Pagar leva a sessao expirada' },
  ],
  '07-10': [
    { re: /^Entrar novamente/, destino: '06-03', ajuste: 'prototipo.json leva a 06-07 apos o login; no estudo (T3) abre o login (06-03) e o login leva a 06-08' },
  ],
  '06-08': [{ re: /^Ver meus pedidos/, destino: '05-04' }, { re: /^Continuar comprando/, destino: '05-01' }],
  '07-09': [{ re: /^Tentar novamente/, destino: '06-08' }],
  '05-04': [
    { re: /^Ver detalhes do pedido 14/, destino: '05-05' },
    { re: /^Pagar pedido 14/, destino: '06-07' },
    { re: /^Cancelar pedido 14/, destino: '06-09' },
    { re: /^Ver detalhes do pedido 13/, destino: '06-12' },
    { re: /^Ver detalhes do pedido 12/, destino: '06-11' },
  ],
  '05-05': [{ re: /^Cancelar pedido/, destino: '06-09' }, { re: /^Pagar R\$/, destino: '06-07' }],
  '06-09': [{ re: /^Cancelar pedido/, destino: '06-10' }, { re: /^(Manter pedido|Fechar)/, destino: '05-04' }],
  '06-10': [
    { re: /^Ver detalhes do pedido 13/, destino: '06-12' },
    { re: /^Ver detalhes do pedido 12/, destino: '06-11' },
  ],
};
// Cabecalho e rodape: o destino do catalogo depende de a pessoa estar logada ("Sair" visivel).
function regrasGlobais(logado) {
  const catalogo = logado ? '05-02' : '05-01';
  return [
    { re: /^E-Commerce Platform/, destino: catalogo },
    { re: /^Catálogo/, destino: catalogo },
    { re: /^Meus pedidos/, destino: '05-04' },
    { re: /^Entrar$/, destino: '06-03', soCabecalho: true },
    { re: /^Carrinho de compras, 0 itens/, destino: '07-06' },
    { re: /^Carrinho de compras/, destino: '06-02' },
  ];
}

// Missoes: tela inicial + cliques esperados (rotulo = rotulo exato do hotspot na tela).
const FLUXOS = [
  {
    id: 'T1', nome: 'Encontrar iPhone 14 e Dell XPS 13, colocar no carrinho e abrir o carrinho',
    tela_inicial: '05-01', tela_sucesso: '06-02',
    cliques: [
      { tela: '05-01', rotulo: 'Adicionar iPhone 14 ao carrinho' },
      { tela: '06-01-completa', rotulo: 'Adicionar Dell XPS 13 ao carrinho' },
      { tela: '06-01b-dell-adicionado', rotulo: 'Carrinho de compras, 2 itens' },
    ],
  },
  {
    id: 'T2', nome: 'Finalizar a compra sem estar logado, entrar, conferir os itens e confirmar o pedido',
    tela_inicial: '06-02', tela_sucesso: '06-07',
    cliques: [
      { tela: '06-02', rotulo: 'Finalizar Compra' },
      { tela: '06-05', rotulo: 'Enviar: Entrar' },
      { tela: '06-06', rotulo: 'Confirmar pedido' },
    ],
  },
  {
    id: 'T3', nome: 'Pagar, perceber a sessao expirada, entrar de novo e chegar ao pagamento confirmado',
    tela_inicial: '06-07', tela_sucesso: '06-08',
    cliques: [
      { tela: '06-07', rotulo: 'Pagar R$ 15.899,00' },
      { tela: '07-10', rotulo: 'Entrar novamente' },
      { tela: '06-03', rotulo: 'Enviar: Entrar' },
    ],
  },
  {
    id: 'T4', nome: 'Achar um pedido aguardando pagamento em Meus pedidos e cancelar',
    tela_inicial: '05-02', tela_sucesso: '06-10',
    cliques: [
      { tela: '05-02', rotulo: 'Meus pedidos' },
      { tela: '05-04', rotulo: 'Cancelar pedido 14' },
      { tela: '06-09', rotulo: 'Cancelar pedido' },
    ],
  },
];

function destinoDe(id, h, logado) {
  const regras = [...(POR_TELA[id] || []), ...regrasGlobais(logado)];
  const ocorrencia = h._n;
  for (const r of regras) {
    if (!r.re.test(h.rotulo)) continue;
    if (r.soCabecalho && !h._cabecalho) continue;
    if (r.n !== undefined && r.n !== ocorrencia) continue;
    return r;
  }
  return null;
}

async function medir(browser, tela, viewport, alturaPng) {
  const [w, h] = viewport.split('x').map(Number);
  const ctx = await browser.newContext({
    viewport: { width: w, height: Math.max(h, alturaPng) },
    deviceScaleFactor: 2, isMobile: w < 500, hasTouch: w < 500, locale: 'pt-BR', reducedMotion: 'reduce',
  });
  await ctx.route('**/*', (r) => (/^(file|data):/.test(r.request().url()) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  await page.goto('file://' + path.join(PACOTE, tela.html));
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
  await page.waitForTimeout(300);
  const lista = await page.evaluate(() => {
    const sel = 'a[href],button,input,select,textarea,[role=tab],[role=button],summary';
    const rotuloDe = (e) => {
      const lab = e.labels && e.labels[0] ? e.labels[0].innerText : '';
      return (e.getAttribute('aria-label') || lab || e.innerText || e.placeholder || '').replace(/\s+/g, ' ').trim();
    };
    const out = [];
    document.querySelectorAll(sel).forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      const topo = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      if (!topo || !(topo === e || e.contains(topo) || topo.closest(sel) === e)) return; // coberto por modal/drawer
      const tag = e.tagName;
      const tipo = e.getAttribute('role') === 'tab' ? 'aba'
        : tag === 'A' ? 'link' : tag === 'SELECT' ? 'seletor'
        : tag === 'TEXTAREA' ? 'campo'
        : tag === 'INPUT' ? (['checkbox', 'radio'].includes(e.type) ? 'caixa de seleção' : 'campo') : 'botão';
      let rotulo = rotuloDe(e);
      if (tipo === 'aba') rotulo = 'Aba ' + rotulo;
      if (tag === 'BUTTON' && e.type === 'submit') rotulo = 'Enviar: ' + rotulo;
      if (tag === 'INPUT' && !rotulo) rotulo = e.type === 'search' ? 'Busca' : 'Campo';
      out.push({
        rotulo, tipo, x: r.x + window.scrollX, y: r.y + window.scrollY, largura: r.width, altura: r.height,
        desabilitado: !!e.disabled || e.getAttribute('aria-disabled') === 'true',
        cabecalho: !!e.closest('header'),
      });
    });
    return { itens: out, logado: !!Array.from(document.querySelectorAll('button')).find((b) => b.innerText.trim() === 'Sair') };
  });
  await ctx.close();
  return lista;
}

(async () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PACOTE, 'manifest.json'), 'utf8'));
  fs.mkdirSync(path.join(SAIDA, 'telas'), { recursive: true });
  const browser = await chromium.launch();
  const resultado = {
    descricao: 'Areas clicaveis por tela, em pixels CSS do frame (origem no canto superior esquerdo do PNG). PNG real = 2x.',
    gerado_por: 'docs/teste-maze/gerar-hotspots.js',
    telas: {},
  };
  const r2 = (n) => Math.round(n * 100) / 100;
  const medidasT1 = fs.existsSync(path.join(SAIDA, 'medidas-t1.json')) ? JSON.parse(fs.readFileSync(path.join(SAIDA, 'medidas-t1.json'), 'utf8')) : {};
  const todas = [...Object.entries(TELAS).map(([id, uso]) => [id, uso, null]), ...Object.entries(CAPTURAS).map(([id, c]) => [id, c.uso, c])];
  for (const [id, uso, propria] of todas) {
    let t, buf, itens, logado;
    if (propria) {
      // captura propria: PNG ja esta em telas/; medidas vem de medidas-t1.json (rode capture-t1.mjs se faltar)
      t = { nome: propria.nome, png: `telas/${id}.png`, viewport: '1440x900' };
      if (!fs.existsSync(path.join(SAIDA, t.png)) || !medidasT1[id]) throw new Error(`captura ${id} ausente: rode node tools/figma-staging/capture-t1.mjs`);
      buf = fs.readFileSync(path.join(SAIDA, t.png));
      ({ itens, logado } = medidasT1[id]);
    } else {
      t = manifest.telas.find((x) => x.id === id);
      if (!t || !t.png || !t.html) throw new Error(`tela ${id} ausente no manifest`);
      for (const f of [t.png, t.html]) if (!fs.existsSync(path.join(PACOTE, f))) throw new Error(`arquivo ausente: ${f}`);
      buf = fs.readFileSync(path.join(PACOTE, t.png));
      fs.copyFileSync(path.join(PACOTE, t.png), path.join(SAIDA, 'telas', path.basename(t.png)));
    }
    const pw = buf.readUInt32BE(16) / 2;
    const ph = buf.readUInt32BE(20) / 2;
    if (!propria) ({ itens, logado } = await medir(browser, t, t.viewport, ph));
    const cont = {};
    const hotspots = [];
    for (const it of itens) {
      // recorta no PNG; descarta o que ficou todo fora da imagem
      const x2 = Math.min(it.x + it.largura, pw);
      const y2 = Math.min(it.y + it.altura, ph);
      if (it.x >= pw || it.y >= ph || x2 <= it.x || y2 <= it.y) continue;
      cont[it.rotulo] = (cont[it.rotulo] ?? -1) + 1;
      const h = { rotulo: it.rotulo, tipo: it.tipo, _n: cont[it.rotulo], _cabecalho: it.cabecalho };
      const regra = it.desabilitado ? null : destinoDe(id, h, logado);
      const item = {
        rotulo: it.rotulo, tipo: it.tipo,
        x: r2(Math.max(0, it.x)), y: r2(Math.max(0, it.y)), largura: r2(x2 - Math.max(0, it.x)), altura: r2(y2 - Math.max(0, it.y)),
        destino: regra ? regra.destino : null,
      };
      if (regra && regra.ajuste) item.ajuste_estudo = regra.ajuste;
      if (it.desabilitado) item.desabilitado = true;
      hotspots.push(item);
    }
    hotspots.sort((a, b) => a.y - b.y || a.x - b.x);
    hotspots.forEach((h, i) => { h.id = `${id}-${String(i + 1).padStart(2, '0')}`; });
    resultado.telas[id] = {
      nome: t.nome, uso, png: `telas/${path.basename(t.png)}`, viewport: t.viewport,
      largura: pw, altura: ph, hotspots: hotspots.map(({ id: hid, ...r }) => ({ id: hid, ...r })),
    };
    if (propria) resultado.telas[id].origem = propria.origem;
    console.log(`${id} ${t.nome}: ${hotspots.length} areas, quadro ${pw}x${ph}`);
  }
  await browser.close();
  fs.writeFileSync(path.join(SAIDA, 'hotspots.json'), JSON.stringify(resultado, null, 2) + '\n');
  fs.writeFileSync(path.join(SAIDA, 'fluxos.json'), JSON.stringify({
    descricao: 'Missoes do estudo no Maze: tela inicial e cliques esperados, em ordem. "destino" vem de hotspots.json.',
    missoes: FLUXOS.map((f) => ({
      id: f.id, nome: f.nome, tela_inicial: f.tela_inicial, tela_sucesso: f.tela_sucesso,
      cliques: f.cliques.map((c) => {
        const h = resultado.telas[c.tela].hotspots.find((x) => x.rotulo === c.rotulo);
        if (!h) throw new Error(`${f.id}: hotspot "${c.rotulo}" nao existe em ${c.tela}`);
        return { tela: c.tela, rotulo: c.rotulo, destino: h.destino };
      }),
    })),
  }, null, 2) + '\n');
})().catch((e) => { console.error(e); process.exit(1); });
