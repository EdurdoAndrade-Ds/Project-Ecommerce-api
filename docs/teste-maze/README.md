# teste-maze

Material de apoio do estudo de usabilidade no Maze (texto das missões em `docs/TESTE_MAZE.md`).

| Arquivo | O que é |
|---|---|
| `telas/` | PNGs usados (cópias de `docs/figma-staging/png`, 24 telas, 2x) mais `06-01-completa.png` e `06-01b-dell-adicionado.png`, capturas de página inteira feitas por `tools/figma-staging/capture-t1.mjs` (T1, fora do manifest) |
| `medidas-t1.json` | Medidas das áreas clicáveis das duas capturas acima (gravado por `capture-t1.mjs`; o `gerar-hotspots.js` lê este arquivo porque elas não têm HTML) |
| `FIGMA_MAZE_STATUS.md` | Estado da montagem no arquivo Teste Maze do Figma |
| `hotspots.json` | Por tela: áreas clicáveis (rótulo, tipo, `x`, `y`, `largura`, `altura` em pixels CSS do quadro, `destino` ou `null`). `ajuste_estudo` explica quando o destino difere de `figma-staging/prototipo.json` |
| `fluxos.json` | As 4 missões: tela inicial, tela de sucesso e cliques esperados em ordem |
| `gerar-hotspots.js` | Gera `hotspots.json`, `fluxos.json` e copia os PNGs |
| `validar.js` | Confere destinos, PNGs e se cada missão é percorrível clique a clique |
| `conferir.js` | Desenha as caixas sobre os PNGs em `conferencia/` |

## Como rodar

Na raiz do repositório, com Playwright e Chromium instalados (`require('playwright')` precisa resolver; se ele estiver fora do projeto, use `NODE_PATH`):

```bash
node tools/figma-staging/capture-t1.mjs  # só se quiser refazer as 2 capturas da T1 (compila o front num cache em tools/figma-staging/.cache, sem tocar em frontend/dist)
node docs/teste-maze/gerar-hotspots.js   # mede os HTMLs de docs/figma-staging/html
node docs/teste-maze/validar.js          # sai com erro se algo não bate
node docs/teste-maze/conferir.js 05-01 06-05 05-04   # imagens em conferencia/
```

A medição abre cada HTML no tamanho do quadro (1440x900) ou na altura inteira do PNG (a razão do PNG é 2x) e usa `getBoundingClientRect` somado ao scroll. Elementos cobertos por modal ou gaveta (teste de clique no centro) ficam de fora.

Para mudar destinos ou missões, edite as tabelas `POR_TELA` e `FLUXOS` no início do `gerar-hotspots.js` e rode de novo.

Destinos com `null` são cliques sem ligação no protótipo (contam como clique errado no Maze). Nenhum destino aponta para fora das 26 telas do kit (24 do manifest e as 2 capturas da T1).
