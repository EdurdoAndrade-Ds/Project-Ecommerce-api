#!/usr/bin/env node
/** Desenha as caixas de hotspots.json sobre os PNGs (salva em conferencia/) para conferir a posicao a olho.
 *  node docs/teste-maze/conferir.js 05-01 06-05 05-04 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const H = JSON.parse(fs.readFileSync(path.join(__dirname, 'hotspots.json'), 'utf8')).telas;
(async () => {
  const ids = process.argv.slice(2);
  const alvo = ids.length ? ids : ['05-01', '06-05', '05-04'];
  fs.mkdirSync(path.join(__dirname, 'conferencia'), { recursive: true });
  const b = await chromium.launch();
  for (const id of alvo) {
    const t = H[id];
    const png = fs.readFileSync(path.join(__dirname, t.png)).toString('base64');
    const caixas = t.hotspots.map((h) => `<div style="position:absolute;left:${h.x}px;top:${h.y}px;width:${h.largura}px;height:${h.altura}px;box-sizing:border-box;border:2px solid ${h.destino ? '#e11d48' : '#7c3aed'};background:${h.destino ? 'rgba(225,29,72,.12)' : 'rgba(124,58,237,.08)'}"><span style="position:absolute;left:0;top:-14px;font:10px sans-serif;background:#fff;color:#000;padding:0 2px">${h.destino ? '→ ' + h.destino : '·'}</span></div>`).join('');
    const p = await b.newPage({ viewport: { width: t.largura, height: t.altura }, deviceScaleFactor: 1 });
    await p.setContent(`<body style="margin:0;position:relative;width:${t.largura}px;height:${t.altura}px"><img src="data:image/png;base64,${png}" style="width:${t.largura}px;height:${t.altura}px;display:block">${caixas}</body>`);
    await p.screenshot({ path: path.join(__dirname, 'conferencia', `${id}.png`) });
    await p.close();
    console.log('conferencia/' + id + '.png');
  }
  await b.close();
})();
