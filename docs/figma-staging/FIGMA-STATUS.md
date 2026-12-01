# FIGMA-STATUS — E-Commerce Platform

Última atualização: 2026-12-01 · Branch: `claude-figma-transferencia` (base: `claude-figma-staging-ecommerce`, 63 telas com PNG)

## Situação: BLOQUEADO POR LIMITE DO MCP DO FIGMA (nada foi escrito no Figma)

- Arquivo Figma: https://www.figma.com/design/TTU1J84wNgt60UcMCaavuC (chave `TTU1J84wNgt60UcMCaavuC`)
- Conta: plano **Starter** ("Eduardo Andrade's team", `team::1348733087192806897`, assento Full, admin). O outro plano ("Projeto Integrador", estudante) só tem assento View.
- A primeira chamada de leitura/escrita (`use_figma`, só leitura: páginas, coleções e estilos) voltou com:
  `You've reached the Figma MCP tool call limit on the Starter plan.`
- Conforme a regra do orçamento, **parei no primeiro erro de limite**, sem nova tentativa e sem loop.

## Chamadas ao MCP do Figma gastas nesta sessão

| Fase | Chamada | Resultado |
|---|---|---|
| Pré-voo | `whoami` | ok (plano Starter) |
| Pré-voo | `create_session` (arquivo do E-Commerce) | ok |
| Pré-voo | `get_figma_skill` (figma-use) | ok |
| Pré-voo | `use_figma` (leitura de teste) | **erro de limite** |
| Fase 1 a 5 | — | 0 chamadas, nada iniciado |

Total: 4 chamadas (3 ok, 1 bloqueada).

## Onde retomar

Próxima sessão, quando o limite zerar ou o plano mudar:
1. `whoami`, depois uma leitura simples; se limite de novo, parar.
2. **Fase 1 (E-Commerce):** inspecionar o arquivo e conferir os componentes da página 2 (Button, InputField, StatusPill, ProductCard, AlertBanner, Navbar, CartItem, Stepper) contra `components.md`. Pontos a verificar: no `components.md` os nomes reais são Header (Navbar) e Item de carrinho (CartLine); existem também Modal, Drawer, QuantityStepper, CartDrawer, AuthModal, CancelOrderModal, SessionAlerts, OrderItemsTable e Card base (não existe componente `Card` no código, só a classe de superfície). Fonte do app: Inter. Corrigir só o que divergir.
3. **Fase 2:** 12 telas nativas na página 3 (proposta, tudo do manifest): 05-01, 05-02, 05-05, 06-02, 06-05, 06-06, 06-07, 07-02 (erro), 07-06 (vazio), 07-18 (vazio), 08-01 e 08-05 (mobile). Nenhuma foi feita ainda.
4. **Fase 3:** demais telas com PNG (51), frame com nome `id nome`, PNG travado como referência; seções 09, 10 e 12 só texto (a 10 com `[X]`); a 11 usa `referencias_sem_imagem` do manifest (11-01 a 11-05, sem "Antes" real: o `README.md` explica que não existe commit anterior ao redesenho).
5. **Fase 4:** conexões de `prototipo.json` (todas apontam para ids existentes; as que caírem em frame só de referência ficam pendentes).
6. **Fase 5:** conferência por seção e contraste com `tokens.json` (`contraste.pares`).

Estado por fase: Fase 1 pendente · Fase 2 pendente · Fase 3 pendente · Fase 4 pendente · Fase 5 pendente.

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
