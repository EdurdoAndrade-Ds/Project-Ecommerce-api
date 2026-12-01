#!/usr/bin/env node
/** Valida hotspots.json e fluxos.json: destinos existentes, PNGs presentes e cada missao percorrivel clique a clique. */
const fs = require('fs');
const path = require('path');
const H = JSON.parse(fs.readFileSync(path.join(__dirname, 'hotspots.json'), 'utf8')).telas;
const F = JSON.parse(fs.readFileSync(path.join(__dirname, 'fluxos.json'), 'utf8')).missoes;
let erros = 0;
const falha = (m) => { erros++; console.error('ERRO ' + m); };

const fora = {};
for (const [id, t] of Object.entries(H)) {
  if (!fs.existsSync(path.join(__dirname, t.png))) falha(`${id}: PNG ${t.png} ausente`);
  else {
    // O PNG tem de ter o dobro do frame (escala 2): cabecalho PNG, largura em 16..19 e altura em 20..23.
    const b = fs.readFileSync(path.join(__dirname, t.png));
    const pw = b.readUInt32BE(16), ph = b.readUInt32BE(20);
    if (pw !== t.largura * 2 || ph !== t.altura * 2) falha(`${id}: PNG ${pw}x${ph} nao e o dobro do frame ${t.largura}x${t.altura}`);
  }
  for (const h of t.hotspots) {
    const destinos = [h.destino].filter(Boolean);
    for (const d of destinos) if (!H[d]) (fora[d] = fora[d] || []).push(`${id} "${h.rotulo}"`);
    if (h.x < 0 || h.y < 0 || h.x + h.largura > t.largura + 0.01 || h.y + h.altura > t.altura + 0.01) falha(`${id} "${h.rotulo}" fora do quadro`);
  }
}
console.log('Destinos fora das telas do kit:');
for (const [d, o] of Object.entries(fora)) console.log(`  ${d}: ${o.length} area(s), ex.: ${o.slice(0, 2).join('; ')}`);
if (!Object.keys(fora).length) console.log('  nenhum');

// Telas proprias do kit (capturas fora do manifest) precisam dizer de onde vieram.
for (const [id, t] of Object.entries(H)) if (/^06-01(-completa|b-)/.test(id) && !t.origem) falha(`${id}: falta o campo origem (captura propria)`);
// T1 tem de ter 3 cliques: Adicionar iPhone 14, Adicionar Dell XPS 13 e Carrinho.
const t1 = F.find((m) => m.id === 'T1');
if (!t1 || t1.cliques.length !== 3) falha(`T1 deve ter 3 cliques, tem ${t1 ? t1.cliques.length : 0}`);
else if (!/iPhone 14/.test(t1.cliques[0].rotulo) || !/Dell XPS 13/.test(t1.cliques[1].rotulo) || !/^Carrinho/.test(t1.cliques[2].rotulo)) falha('T1: os cliques devem ser iPhone 14, Dell XPS 13 e Carrinho, nessa ordem');

for (const m of F) {
  let atual = m.tela_inicial;
  m.cliques.forEach((c, i) => {
    if (c.tela !== atual) return falha(`${m.id} clique ${i + 1}: esperava estar em ${atual}, mas o clique e em ${c.tela}`);
    const h = (H[atual] || { hotspots: [] }).hotspots.filter((x) => x.rotulo === c.rotulo);
    if (h.length !== 1) return falha(`${m.id} clique ${i + 1}: ${h.length} hotspots "${c.rotulo}" em ${atual} (esperado 1)`);
    const dest = h[0].destino;
    if (dest !== c.destino) return falha(`${m.id} clique ${i + 1}: hotspot leva a ${dest}, fluxo diz ${c.destino}`);
    if (!H[dest]) return falha(`${m.id} clique ${i + 1}: destino ${dest} nao existe nas telas`);
    atual = dest;
  });
  if (atual !== m.tela_sucesso) falha(`${m.id}: terminou em ${atual}, sucesso e ${m.tela_sucesso}`);
  else console.log(`ok ${m.id}: ${[m.tela_inicial, ...m.cliques.map((c) => c.destino)].join(' -> ')}`);
}
process.exit(erros ? 1 : 0);
