# FIGMA_MAZE_STATUS: E-Commerce

Última atualização: 2026-12-01 · Branch: `claude-teste-maze` · Arquivo Figma: Teste Maze (chave `Mj0YfFg4T4dTewRi5LrQeI`), página `Teste Maze`.

## Pendência 2: T1 com 3 cliques: concluída

Missão EC T1: `05-01` → Adicionar iPhone 14 → `06-01-completa` → Adicionar Dell XPS 13 → `06-01b-dell-adicionado` → Carrinho → `06-02` (drawer com os 2 itens).

| Item | Estado |
|---|---|
| Captura | `tools/figma-staging/capture-t1.mjs` (motor do pacote: front compilado, API simulada, DPR 2, relógio fixo; `screens.mjs` e `manifest.json` intactos). Páginas inteiras, porque o botão do Dell termina em y=969,8, além da janela de 900 px. |
| `06-01-completa` | Depois de Adicionar iPhone 14: selo do carrinho em 1, botão do Dell visível. Frame 1440x1510, PNG 2880x3020. |
| `06-01b-dell-adicionado` | Depois de Adicionar Dell XPS 13: selo em 2. Frame 1440x1538, PNG 2880x3076. |
| Conferência por código | No Figma: imagem 2880x3020 e 2880x3076 = 2x de 1440x1510 e 1440x1538. No kit, o `validar.js` agora compara o PNG de todas as telas com 2x o `largura`/`altura` do `hotspots.json`. |
| Áreas clicáveis | 19 em cada frame (medidas reais da captura, gravadas em `medidas-t1.json`), 8 com destino cada. |
| Ligações no Figma | `05-01`: Adicionar iPhone 14 → `06-01-completa`. `06-01-completa`: Adicionar Dell XPS 13 → `06-01b-dell-adicionado`. `06-01b`: Carrinho → `EC 06-02`. Percorrido por código a partir de `EC T1`: 3 cliques até o drawer. |
| Fileira da T1 | `05-01` (x=0), `06-01-completa` (x=1600), `06-01b` (x=3200), `06-02` (x=4800). Título da fileira atualizado para 3 cliques. |
| Ponto de partida | `EC T1` continua em `05-01`. |

### Decisões

- **Duas capturas, não uma.** Com uma só, o selo ficaria em 1 depois do clique no Dell, e no Maze pareceria que o clique falhou.
- **Carrinho em `06-01-completa` não tem destino.** O selo mostra 1 e o drawer mostra 2 itens; sem destino, o participante precisa clicar no Dell antes. Se preferir permitir o atalho, basta ligar esse botão a `06-02`.
- **A `06-01` original (janela de 900 px) saiu da fileira da T1** e foi para a fileira de Apoio (fim, x=17600), com as ligações intactas. No kit ela continua como tela de apoio.
- As duas capturas ficam fora do `manifest.json` (como a `05-11-pago` do BookWise).
- **Cabeçalho fixo na `06-01b` (corrigido em 2026-12-01).** O clique no Dell rolava a página e o print de página inteira fotografava o cabeçalho no meio, sobre os cards, com o topo vazio. O `capture-t1.mjs` agora volta a rolagem ao topo e espera a página estabilizar antes de capturar (nas duas telas). A `06-01-completa` saiu idêntica (nunca rolou). Imagem da `06-01b` trocada no Figma (frame `51:3`, 2880x3076) e a da `06-01-completa` reenviada (frame `51:2`, 2880x3020); áreas clicáveis e ligações intactas.

### Para refazer

```bash
cd frontend && npm ci && cd ..
node tools/figma-staging/capture-t1.mjs
node docs/teste-maze/gerar-hotspots.js
node docs/teste-maze/validar.js
```

## Validação

`node docs/teste-maze/validar.js`: sem erros; T1 = `05-01 -> 06-01-completa -> 06-01b-dell-adicionado -> 06-02`; T2, T3 e T4 sem mudança.
