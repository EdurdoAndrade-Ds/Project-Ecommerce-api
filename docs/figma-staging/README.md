# Figma staging — E-Commerce Platform (Web)

Pacote para levar as telas ao Figma depois (o Figma está bloqueado por limite de chamadas). Tudo vem do front-end real em `frontend/` e do inventário `docs/ux/INVENTARIO.md`. A API é **simulada** (nenhuma chamada real) e os dados são fictícios. O código do app **não foi alterado**.

| Arquivo | O que é |
|---|---|
| `TELAS.md` | Tabela id / seção do Figma / tela e estado / rota / viewport / como forçar o estado, mais as seções 09, 10 e 11 e os itens não capturáveis |
| `png/` | Uma imagem por tela (deviceScaleFactor 2: 2880x1800 desktop, 780 de largura no mobile) |
| `html/` | DOM renderizado, autocontido (CSS e fonte Inter em `data:`), abre offline |
| `tokens.json` | Cores, tipografia, espaçamento, raios, sombras e contraste de cada par texto/fundo |
| `components.md` | Componentes, props/variantes e arquivo-fonte |
| `manifest.json` | `{ telas: [{ id, secao, nome, viewport, png, html, rota, estado, notas }], referencias_sem_imagem: [...], nao_capturaveis: [{ item, motivo }] }` |
| `prototipo.json` | Ligações `{ de, gatilho, para }` lidas do código; todas apontam para ids existentes |
| `hashes.json` | SHA-256 de cada PNG e HTML |

## Como rodar

```bash
cd frontend && npm ci && cd ..                    # uma vez
node tools/figma-staging/capture.mjs              # compila, sobe o preview, captura tudo e regenera os docs
node --test tools/figma-staging/tests/ferramentas.test.mjs
```

Opções do `capture.mjs`: `--only=06-02,07-10` (só algumas telas) · `--sem-build` (reaproveita `tools/figma-staging/.cache/dist`) · `--docs` (só regenera `TELAS.md`, `manifest.json`, `prototipo.json` e `hashes.json`) · `--determinismo` (captura duas vezes e exige hashes idênticos) · `--verificar` (abre cada HTML offline e compara com o PNG). Tokens: `node tools/figma-staging/tokens.mjs`.

Requisitos: Node 18+ e Playwright com Chromium (`require('playwright')` ou `@playwright/test`).

### Como a API é simulada
- `tools/figma-staging/vite.config.mjs` é a configuração do Vite só da captura (não mexe em `frontend/vite.config.ts`): `VITE_API_URL` vazio, nenhum `.env` lido, saída em `tools/figma-staging/.cache/` (ignorado pelo git).
- Com `VITE_API_URL` vazio o app chama `/produtos`, `/auth/client`, `/client/`, `/cliente/profile`, `/api/pedidos`, `/api/pedidos/historico` e `/api/pagamentos` no próprio host do preview. O `page.route()` de `capture.mjs` responde esses `fetch` com `fixtures/*.json` (`mock-api.mjs`). Requisição para **outro host** é abortada e faz a tela falhar; chamada sem mock também falha (`SEM MOCK`).
- Relógio fixo (10/03/2026 10:00 em Brasília), animações desligadas, cursor oculto, JWT fictício com `exp` calculado a partir desse relógio, estado da API recriado a cada tela, `localStorage` semeado antes do app abrir (`ecp.auth.v1`, `ecp.cart.v1`, `ecp.payments.v1`).
- **"Pago" é um registro local do front.** A API não expõe esse status; o app guarda a resposta do pagamento em `ecp.payments.v1` e mostra "Pago" a partir dela. As telas 05-04, 06-08 e 06-11 mostram exatamente isso.
- **Imagens de produto: o app não tem.** O `ProductCard` e o carrinho só têm texto, pills e preço e a API não devolve imagem; o único `<img>` do app é o `favicon.svg` local. Por isso não há imagem de produto a embutir (nada foi inventado). Como o HTML não depende de rede, nenhum ícone fica quebrado.

## Como adicionar uma tela
1. Se precisar de dados novos, edite `tools/figma-staging/fixtures/*.json` ou `mock-api.mjs`.
2. Acrescente um objeto em `SCREENS` (`tools/figma-staging/screens.mjs`): `id`, `secao` (`05`…`12`), `nome` (sem acento, vira o nome do arquivo), `viewport` (`desktop` 1440x900 ou `mobile` 390x844), `rota`, `estado`, `forcar`, e quando precisar `storage`, `api` (`'hang'`, `'abort'` ou `{status, json|text}`), `run(page)`, `fullPage: false` (overlay) ou `element` (recorte).
3. Se a tela participa do protótipo, acrescente em `LIGACOES`.
4. `node tools/figma-staging/capture.mjs --only=<id>`, abra o PNG e rode `capture.mjs --docs` e os testes.

## Roteiro para importar no Figma
1. **Tokens → variáveis.** Crie coleções a partir de `tokens.json`: `cores`, `espacamento`, `raios`, `tipografia` (estilos de texto; família Inter). Sombras viram estilos de efeito. `contraste.pares` serve de checklist de acessibilidade.
2. **`components.md` → componentes.** Um componente por item, com as props como propriedades de variante (ex.: Button = variant x size x estado). Use as telas 12-01 a 12-03 como conferência visual.
3. **`manifest.json` → seções.** Crie as 8 seções com os nomes de `secao`; um frame por entrada de `telas` (1440x900 ou 390x844) chamado `id nome`. Overlays (`fullPage: false`) já estão no tamanho do frame; páginas inteiras podem ser mais altas.
4. **PNG como referência visual.** Coloque o PNG atrás do frame (travado, opacidade 50%) para conferir a reconstrução. O HTML serve para inspecionar medidas e textos.
5. **Protótipo (09).** Para cada item de `prototipo.json`, ligue o frame `de` ao `para` com o gatilho indicado (On click).
6. **Teste de usuário (10) e Antes vs. Depois (11).** Veja `referencias_sem_imagem` no manifest e o fim do `TELAS.md`: resultados ficam **[X]**.

## Seção 11 — Antes vs. Depois
Procurei no histórico (`git log -- frontend`) um commit anterior ao redesenho. Não existe: o front nasceu no commit `697c144` e os commits seguintes só adicionam `/design-system`, ESLint e duas correções pontuais (logo/menu do header no mobile logado e botão do checkout com sessão expirada), sem mudança de linguagem visual. Capturar o `697c144` como "Antes" apresentaria correção de bug como redesenho, então **não criei worktree** e as entradas `11-01` a `11-05` ficam como referência sem imagem, com a tela "Depois" indicada. Quando existir um "Antes" de verdade, capture-o num worktree temporário com este mesmo script e preencha as imagens.

## Verificações feitas
- Contagem: linhas do `TELAS.md` = entradas de `manifest.telas` = PNGs = HTMLs (63; teste automatizado).
- Determinismo: `capture.mjs --determinismo` captura duas vezes; 126 arquivos, 0 diferenças; `hashes.json` confere com a rodada.
- `capture.mjs --verificar`: cada HTML aberto offline (sem rede) e comparado ao PNG; 62 de 63 abaixo de 2% de diferença (ver limitações).
- 10 PNGs abertos e conferidos (seções 05, 06, 07, 08 e 12; sem tela em branco, texto cortado ou dado real; produto sem imagem porque o app não tem).
- Nomes de arquivo que só diferem na caixa em `frontend/`: **nenhum** (`git ls-files frontend` em minúsculas, sem duplicados; os imports relativos também batem com o nome real dos arquivos).
- Fluxo real no navegador com o agent-browser da Vercel (catálogo, carrinho, modal de login aberto sozinho no checkout, login, criação do pedido e passo 2 do pagamento) contra o build com a API simulada.

## Limitações conhecidas
- **Hover/foco** só aparecem onde a captura os força (07-27, 07-28 e `/design-system` via `data-force`); `:hover` não vai para o HTML estático.
- **Rolagem do fundo em overlays**: no HTML o fundo atrás do drawer/modal abre no topo da página; no PNG fica na posição real (06-02: ~6,4% de pixels diferentes).
- **12-01 a 12-03**: o PNG recorta uma seção (com o header sticky desligado só na foto); o HTML guarda a página `/design-system` inteira.
- **`<select>` de ordenação aberto** não aparece (lista nativa do navegador); o efeito aparece em 05-03 e 05-06.
- **Fonte**: Inter variável embutida em `data:` (subconjunto latino usado pela página).
- **Dados**: produtos e descrições vêm de `src/main/resources/examples/ProdutosCadastrar.txt` (estoque/desconto ajustados para cobrir os estados, como em `docs/TESTE_USUARIO.md`). Cliente "Ana" (`ana@teste.com`); números de pedido/pagamento e o JWT são fictícios.
- **Não incluídos** (capturáveis, fora do roteiro pedido): "Máximo no carrinho" e "Adicionando…" no card (aparecem em 12-02).
