# FIGMA-STATUS — E-Commerce Platform

Última atualização: 2026-12-01 · Branch: `claude-figma-transferencia` (base: `claude-figma-staging-ecommerce`, 63 telas com PNG)

## Situação: RETOMADO (plano student liberou o MCP em 2026-12-01)

- Arquivo Figma: https://www.figma.com/design/TTU1J84wNgt60UcMCaavuC (chave `TTU1J84wNgt60UcMCaavuC`), equipe "Eduardo Andrade's team" (`team::1348733087192806897`, tier student).
- Sessão MCP do Figma criada; o limite deixou de bloquear depois do upgrade do plano.
- Upload de PNG funciona via `upload_assets` + POST em `mcp.figma.com`. O ambiente da sessão precisou liberar esse host (ambiente "Portfólio UX (BookWise e E-Commerce)", só `mcp.figma.com`).

## Progresso por fase (E-Commerce)

| Fase | Estado | Chamadas MCP |
|---|---|---|
| Pré-voo (whoami, sessão, skill, leituras bloqueadas) | feito | 8 antes do upgrade |
| Fase 1 fundação | **feita**: variáveis `color/text/subtle` e `color/border/strong`; estilos de texto Display, Título 1 a 3, Corpo, Apoio, Preço; estilos de sombra card/raised/overlay; StatusPill "Disponível" e "Aguardando pagamento"; Stepper com 2 passos (Pedido, Pagamento); AlertBanner com tom Informação | whoami + 4 leituras/escritas |
| Fase 3 demais telas | **feita**: 63 frames `id nome` nas seções 05, 06, 07, 08 e 12 (página 3), PNG como preenchimento de camada travada `PNG referência id`; quadros de texto 09 (ligações), 10 (4, com `[X]`) e 11 (5, sem "Antes" real) | 1 criação + 2 `upload_assets` |
| Fase 4 protótipo | **feita**: 44 ligações do `prototipo.json`, cada uma como retângulo "Gatilho → destino" (ON_CLICK, NAVIGATE) no canto superior esquerdo do frame de origem; 0 pendentes, todos os destinos existem; ponto de partida 05-01 | 1 |
| Fase 2 telas nativas | em andamento | — |
| Fase 5 conferência | pendente | — |

Observação: os retângulos de gatilho estão empilhados no canto do frame porque o pacote não traz coordenadas dos botões; mover cada um para cima do botão certo.

## Inventário do pacote (conferido localmente)

63 telas com PNG: seção 05 = 6, 06 = 12, 07 = 31, 08 = 11, 12 = 3. Referências sem imagem: 10-01 a 10-04 e 11-01 a 11-05. Seis itens não capturáveis estão no manifest. Páginas do Figma: com o limite de 3 páginas do plano Starter, usar 3 páginas e seções 01 a 12 (a confirmar com uma leitura quando o limite liberar).

## Nativo / referência / pendente

- Nativo: nada.
- Referência (PNG travado): nada.
- Pendente por limite: tudo das fases 1 a 5.

## Observação sobre o processo

As skills `superpowers:*` (brainstorming, writing-plans, subagent-driven-development) não existem neste ambiente. O plano acima foi feito direto, sem subagentes, porque as chamadas ao Figma gastam o mesmo limite da conta e não há ganho em paralelizar.

## Segunda tentativa (2026-12-01, após verificação do status educacional)

- `whoami`: continua só com "Eduardo Andrade's team" (Starter) e "Projeto Integrador" (estudante, assento View). Nenhuma equipe EDU Pro apareceu.
- `use_figma` de leitura no arquivo `TTU1J84wNgt60UcMCaavuC`: mesmo erro de limite do plano Starter. Parei sem nova tentativa.
- Chamadas desta tentativa: 2 (`whoami` ok, `use_figma` bloqueado). Total acumulado: 6. Fases 1 a 5 continuam em 0.
- Para destravar: criar a equipe EDU Pro, mover (ou duplicar) o arquivo do E-Commerce para ela e criar o BookWise nela, passando o `planKey` da nova equipe. A chave do arquivo muda se ele for duplicado.

## Terceira tentativa (2026-12-01, após o upgrade)

- `whoami`: "Eduardo Andrade's team" agora aparece com `tier: student` (mesma chave `team::1348733087192806897`, o arquivo continua nela).
- `use_figma` de leitura: ainda devolveu o erro de limite "on the Starter plan". Provável atraso de propagação do plano no servidor do MCP, ou limite da conta ainda dentro da janela. Parei sem nova tentativa.
- Chamadas desta tentativa: 2 (`whoami` ok, `use_figma` bloqueado). Total acumulado: 8. Fases 1 a 5 continuam em 0.
