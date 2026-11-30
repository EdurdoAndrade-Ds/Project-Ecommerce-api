# Figma staging — E-Commerce Platform (Web)

Pacote para levar as telas ao Figma depois (o Figma está limitado por chamadas agora). Tudo vem do front-end real em `frontend/`; a API é **simulada** (nenhuma chamada real) e os dados são fictícios.

| Arquivo | O que é |
|---|---|
| `TELAS.md` | Tabela id / seção do Figma / tela-estado / rota / viewport / como forçar o estado (+ seções 09, 10 e 11) |
| `png/` | Uma imagem por tela (deviceScaleFactor 2: 2880x1800 desktop, 780 de largura no mobile) |
| `html/` | DOM renderizado, autocontido (CSS e fonte em `data:`), abre offline |
| `tokens.json` | Cores, tipografia, espaçamento, raios, sombras e contraste de cada par texto/fundo |
| `components.md` | Componentes, props/variantes e arquivo-fonte |
| `manifest.json` | `[{ id, secao, nome, viewport, png, html, rota, estado, notas }]` |
| `prototipo.json` | Ligações `{ de, gatilho, para }` lidas do código |

## Como rodar

```bash
cd frontend && npm ci && cd ..          # uma vez
node tools/figma-staging/capture.mjs    # compila o front, sobe o preview, captura tudo e regenera os docs
```

Opções: `--only=06-02,07-10` (só algumas telas) · `--sem-build` (reaproveita `tools/figma-staging/.cache/dist`) · `--docs` (só regenera `TELAS.md`, `manifest.json`, `prototipo.json`) · `--determinismo` (captura duas vezes e compara hashes) · `--verificar` (abre cada HTML offline e compara com o PNG).
Tokens: `node tools/figma-staging/tokens.mjs`.

Requisitos: Node 18+, Playwright com Chromium (`require('playwright')` ou `@playwright/test`). O script não altera o app: o front é compilado em `tools/figma-staging/.cache/` (ignorado pelo git) com `VITE_API_URL=/api/v1`, e `page.route()` responde tudo nesse caminho. Qualquer requisição para outro host é bloqueada e faz a tela falhar.

### Como a captura fica determinística
Relógio fixo (10/03/2026 10:00 em Brasília, fuso `America/Sao_Paulo`), animações e transições desligadas, cursor de texto oculto, JWT fictício com `exp` calculado a partir desse relógio, estado da API simulada recriado a cada tela. Conferido: duas rodadas completas geram arquivos idênticos (hash SHA-256).

## Como adicionar uma tela
1. Se precisar de dados novos, edite `tools/figma-staging/fixtures/*.json` ou `mock-api.mjs`.
2. Acrescente um objeto em `SCREENS` (`tools/figma-staging/screens.mjs`): `id`, `secao` (`05`…`12`), `nome` (sem acento, vira o nome do arquivo), `viewport` (`desktop` 1440x900 ou `mobile` 390x844), `rota`, `estado`, `forcar`, e quando precisar `storage` (localStorage semeado), `api` (sobrescreve rotas: `'hang'`, `'abort'` ou `{status, json|text}`), `run(page)` (interação), `fullPage: false` (overlay), `element` (recorte).
3. Se a tela participa do protótipo, acrescente em `LIGACOES`.
4. `node tools/figma-staging/capture.mjs --only=<id>` e abra o PNG.

## Roteiro para importar no Figma
1. **Tokens → variáveis.** Crie coleções a partir de `tokens.json`: `cores` (modo único), `espacamento`, `raios`, `tipografia` (estilos de texto da escala; família Inter). Sombras viram estilos de efeito. A seção `contraste.pares` serve de checklist de acessibilidade.
2. **`components.md` → componentes.** Um componente por item, com as props como propriedades de variante (ex.: Button = variant x size x estado). Use a seção 12 (telas 12-01…12-03) como conferência visual.
3. **`manifest.json` → seções.** Crie as 8 seções com os nomes de `secao`; coloque um frame por entrada (1440x900 ou 390x844) com o nome `id nome`. Telas de overlay (`fullPage: false`) já estão no tamanho do frame; telas de página inteira podem ser mais altas.
4. **PNG como referência visual.** Posicione o PNG de cada tela atrás do frame (trava, opacidade 50%) para conferir a reconstrução. O HTML serve para inspecionar medidas/textos.
5. **Protótipo (seção 09).** Para cada item de `prototipo.json`, ligue o frame `de` ao frame `para` com o gatilho indicado (On click).
6. **Teste de usuário (10) e Antes vs. Depois (11).** Veja o fim de `TELAS.md`: resultados ficam **[X]** até existirem.

## Limitações conhecidas
- **Fonte**: Inter variável é embutida em `data:` (apenas o subconjunto latino usado pela página). Nada ficou de fora.
- **Hover/foco** só aparecem onde a captura os força (07-27 hover real do mouse, 07-28 foco por teclado, e os estados de `/design-system` via `data-force`). CSS `:hover` não vai para o HTML estático.
- **Diferença de rolagem**: em overlays (drawer/modal) o HTML abre com o fundo no topo da página; o PNG mostra o fundo na posição de rolagem real (ex.: 06-02, ~6% de pixels diferentes).
- **Telas 12-01…12-03**: o PNG recorta uma seção; o HTML guarda a página `/design-system` inteira.
- **Seção 11 (Antes vs. Depois)**: não existe captura "Antes" no repositório.
- **Dados**: produtos e descrições vêm de `src/main/resources/examples/ProdutosCadastrar.txt` (estoque/desconto ajustados para cobrir os estados). Cliente "Ana" (`ana@teste.com`) vem de `docs/TESTE_USUARIO.md`; nome "Ana" e números de pedido/pagamento são fictícios.
