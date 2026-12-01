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
  for (const h of t.hotspots) {
    const destinos = [h.destino].filter(Boolean);
    for (const d of destinos) if (!H[d]) (fora[d] = fora[d] || []).push(`${id} "${h.rotulo}"`);
    if (h.x < 0 || h.y < 0 || h.x + h.largura > t.largura + 0.01 || h.y + h.altura > t.altura + 0.01) falha(`${id} "${h.rotulo}" fora do quadro`);
  }
}
console.log('Destinos fora das telas do kit:');
for (const [d, o] of Object.entries(fora)) console.log(`  ${d}: ${o.length} area(s), ex.: ${o.slice(0, 2).join('; ')}`);
if (!Object.keys(fora).length) console.log('  nenhum');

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
