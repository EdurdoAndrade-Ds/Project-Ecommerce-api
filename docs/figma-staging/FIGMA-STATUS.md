# FIGMA-STATUS — E-Commerce Platform

Última atualização: 2026-12-01 · Branch: `claude-figma-transferencia` (base: `claude-figma-staging-ecommerce`, 63 telas com PNG)

## Resultado

- **Arquivo Figma:** https://www.figma.com/design/TTU1J84wNgt60UcMCaavuC (equipe "Eduardo Andrade's team", plano student)
- Páginas: `Capa, Pesquisa e Arquitetura` (seções 01 a 03, já existiam e não foram alteradas), `Design System` (seção 04) e `Telas e Protótipos` (seções 05 a 12, preenchida nesta transferência). Foram mantidas as 3 páginas do arquivo existente.
- Limite do MCP: resolvido com o upgrade do plano. As tentativas bloqueadas antes do upgrade estão no fim deste arquivo.
- O ambiente da sessão precisou liberar `mcp.figma.com` para o envio dos PNGs (ambiente "Portfólio UX (BookWise e E-Commerce)", só esse host extra).

## O que ficou nativo (12 telas, frames com componentes e variáveis)

05-01, 05-04, 05-05, 06-06, 06-07, 06-08, 07-02, 07-04, 07-18, 07-26, 08-05, 08-09. Montadas com instâncias de Navbar, Button, InputField, StatusPill, ProductCard, AlertBanner e Stepper, e variáveis da coleção `Tokens`. O PNG de cada uma continua dentro do frame como camada `PNG referência id`, travada e oculta, para conferência. Textos vêm do HTML do pacote.

Divergências conhecidas nas nativas: no card do Dell XPS 13 (05-01) falta o selo `−10%` e o "Preço anterior" riscado (o componente ProductCard não tem esses campos); o Navbar Visitante mostra "Catálogo" com contorno de botão (clonado de "Entrar"); no mobile (08-05, 08-09) o cabeçalho é simplificado (marca e botão Carrinho) porque o Navbar do Design System só tem versão desktop.

## O que ficou como referência (PNG travado em frame com nome `id nome`)

51 telas: seções 05 (3 de 6 nativas), 06, 07, 08 e 12 (12-01 a 12-03, recortes do `/design-system`). Inclui todas as telas com overlay (drawer do carrinho, modais de entrar, criar conta e cancelar, estados dos modais), que não têm o conteúdo do overlay no HTML do pacote e por isso não foram reconstruídas.

Seções só de texto: 09 (quadro com as 44 ligações), 10 (4 quadros com `[X]`, sem dado inventado) e 11 (5 quadros "antes vs. depois" sem imagem do "Antes": não existe commit anterior ao redesenho, ver `README.md`).

## Fase 1: o que foi conferido e corrigido no Design System

Corrigido por divergir do `components.md`/`tokens.json`: variáveis `color/text/subtle` e `color/border/strong` (faltavam); estilos de texto Display, Título 1 a 3, Corpo, Apoio e Preço (escala do `tokens.json`; os 5 estilos antigos foram mantidos); estilos de sombra card/raised/overlay; StatusPill "Disponível" e "Aguardando pagamento" (estavam "Em estoque" e "Pendente"); Stepper com 2 passos (o checkout tem Pedido e Pagamento; havia um 3º); AlertBanner com o tom Informação (faltava); Navbar com a marca "E-Commerce Platform", "Catálogo", "Meus pedidos", "Olá, Ana" e "Sair" e sem a busca (o app não tem); ProductCard sem placeholder de imagem (o app não tem imagem de produto).

Pendente na Fase 1 (não recriado, para não gastar o orçamento; as telas que dependem deles ficaram como referência): Button nos tamanhos `sm` e `icon` e no estado de erro, Modal, Drawer, QuantityStepper, Skeleton/Spinner, CartDrawer, AuthModal, CancelOrderModal, SessionAlerts, OrderItemsTable e o componente base `Card`.

## Protótipo (Fase 4)

44 ligações do `prototipo.json` criadas (ON_CLICK, NAVIGATE), 0 pendentes (todos os destinos existem como frame). Cada ligação é um retângulo tracejado "Gatilho → destino: texto" no canto superior esquerdo do frame de origem, empilhado, porque o pacote não traz coordenadas dos botões. **Para o protótipo ficar fiel, mover cada retângulo para cima do botão certo.** Ponto de partida: 05-01.

## Conferência (Fase 5)

- Estrutura: 63 frames, 63 com preenchimento de imagem, 0 fora da seção, 0 nome fora do padrão `id nome`, seções reempilhadas em ordem 05 a 12.
- Variáveis: 0 preenchimentos soltos nas nativas; 7 em camadas internas do Design System anterior (ícones "✓", "!", "1", "2"), não alteradas.
- Contraste: 24 pares de `tokens.json > contraste.pares` recalculados (WCAG 2.x): 0 divergências em relação aos valores do pacote. O único par abaixo de 4,5:1 é `slate-400` sobre `slate-100` (botão desabilitado, isento de WCAG 1.4.3 e registrado como tal no pacote).
- Prints conferidos: 05-01, 06-07, seção 06 inteira. Corrigidos: textos dos cards iPad Air e Galaxy Tab S8, tamanho da seção 09, placeholders de imagem.

## Chamadas ao MCP do Figma (contagem manual da sessão)

| Fase | Chamadas |
|---|---|
| Pré-voo e tentativas bloqueadas (whoami, sessão, skill, leituras) | 10 (5 bloqueadas) |
| Fase 1 fundação | 9 |
| Fase 2 telas nativas | 3 |
| Fase 3 demais telas (1 criação + 2 `upload_assets`) | 3 |
| Fase 4 protótipo | 1 |
| Fase 5 conferência e ajustes | 2 |
| Total | 28 |

## Inventário do pacote

63 telas com PNG: seção 05 = 6, 06 = 12, 07 = 31, 08 = 11, 12 = 3. Referências sem imagem: 10-01 a 10-04 e 11-01 a 11-05. Seis itens não capturáveis estão no `manifest.json`.

## Observação sobre o processo

As skills `superpowers:*` não existem neste ambiente. O plano foi feito direto, sem subagentes, porque as chamadas ao Figma gastam o mesmo limite da conta.

## Segunda tentativa (2026-12-01, após verificação do status educacional)

- `whoami`: continua só com "Eduardo Andrade's team" (Starter) e "Projeto Integrador" (estudante, assento View). Nenhuma equipe EDU Pro apareceu.
- `use_figma` de leitura no arquivo `TTU1J84wNgt60UcMCaavuC`: mesmo erro de limite do plano Starter. Parei sem nova tentativa.
- Chamadas desta tentativa: 2 (`whoami` ok, `use_figma` bloqueado). Total acumulado: 6. Fases 1 a 5 continuam em 0.
- Para destravar: criar a equipe EDU Pro, mover (ou duplicar) o arquivo do E-Commerce para ela e criar o BookWise nela, passando o `planKey` da nova equipe. A chave do arquivo muda se ele for duplicado.

## Terceira tentativa (2026-12-01, após o upgrade)

- `whoami`: "Eduardo Andrade's team" agora aparece com `tier: student` (mesma chave `team::1348733087192806897`, o arquivo continua nela).
- `use_figma` de leitura: ainda devolveu o erro de limite "on the Starter plan". Provável atraso de propagação do plano no servidor do MCP, ou limite da conta ainda dentro da janela. Parei sem nova tentativa.
- Chamadas desta tentativa: 2 (`whoami` ok, `use_figma` bloqueado). Total acumulado: 8. Fases 1 a 5 continuam em 0.
