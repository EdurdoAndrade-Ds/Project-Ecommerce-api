# Teste de usabilidade no Maze: E-Commerce Platform (web)

Kit para montar o estudo no Maze a partir do protótipo do Figma. Ele reaproveita as telas de `docs/figma-staging` e a ideia do roteiro moderado de `docs/TESTE_USUARIO.md`, mas adaptado ao que o Maze faz: o participante **só clica em áreas ligadas**, sem digitar e sem o moderador invalidar a sessão.

Nenhum resultado foi coletado ainda. Todo campo de resultado está como `[X]`.

Arquivos de apoio (em `docs/teste-maze/`): `telas/` (PNGs usados), `hotspots.json` (cada área clicável com posição e destino), `fluxos.json` (as 4 missões com os cliques esperados) e `README.md` (como regerar e validar).

## 1. Estrutura do estudo no Maze

| Bloco | Tipo no Maze | Conteúdo |
|---|---|---|
| 1 | Boas-vindas | Texto da seção 2 |
| 2 | Missão 1 (T1) | Texto da seção 3, tela inicial `05-01` |
| 3 | Escala 1 a 5 | Clareza da T1 |
| 4 | Missão 2 (T2) | Tela inicial `06-02` |
| 5 | Escala 1 a 5 | Clareza da T2 |
| 6 | Missão 3 (T3) | Tela inicial `06-07` |
| 7 | Escala 1 a 5 | Clareza da T3 |
| 8 | Missão 4 (T4) | Tela inicial `05-02` |
| 9 | Escala 1 a 5 | Clareza da T4 |
| 10 | Pergunta aberta | Texto da seção 5 |
| 11 | Agradecimento | "Obrigado! Suas respostas ajudam a deixar a loja mais fácil de usar." |

Mantenha a ordem T1 a T4 (cada missão começa numa tela já preparada, então a ordem não altera o estado).

## 2. Boas-vindas (texto exato)

> **Olá! Vamos testar uma loja online.**
> Você vai fazer 4 pequenas missões numa loja de eletrônicos. Não é você que está sendo avaliado: queremos saber se a loja é fácil de usar.
> Em cada missão, clique como faria numa loja de verdade. Não é possível digitar: só algumas áreas respondem ao clique. Se não souber o que fazer, faça o que achar mais natural.
> Leva cerca de 5 minutos.

## 3. Missões

Os textos usam só produtos que existem nas telas (iPhone 14 e Dell XPS 13) e palavras simples.

### T1: Montar o carrinho

> **Missão 1.** Você quer comprar um **iPhone 14** e um **Dell XPS 13**. Coloque os dois no carrinho e depois abra o carrinho para conferir.

- **Tela inicial:** `05-01` (catálogo, visitante)
- **Caminho esperado (3 cliques):** `05-01` → `06-01-completa` (Adicionar iPhone 14) → `06-01b-dell-adicionado` (Adicionar Dell XPS 13) → `06-02` (Carrinho)
- **Tela de sucesso:** `06-02` (carrinho aberto com os 2 itens)
- **Escala:** "Quão claro foi o que fazer nesta missão?" 1 = nada claro, 5 = totalmente claro.

### T2: Finalizar a compra sem estar logado

> **Missão 2.** Seu carrinho está pronto. Finalize a compra. Se for preciso, entre na sua conta. Antes de confirmar, confira se os itens estão certos e então confirme o pedido.

- **Tela inicial:** `06-02` (carrinho aberto, sem login)
- **Caminho esperado:** `06-02` → `06-05` → `06-06` → `06-07`
- **Tela de sucesso:** `06-07` (passo 2, "Pedido #15 criado.")
- **Escala:** mesma pergunta de clareza.

### T3: Pagar e a sessão expirada

> **Missão 3.** Seu pedido foi criado. Pague o pedido. Se algo impedir o pagamento, resolva e conclua até ver que o pagamento foi confirmado.

- **Tela inicial:** `06-07` (passo 2, Pagamento)
- **Caminho esperado:** `06-07` → `07-10` → `06-03` → `06-08`
- **Tela de sucesso:** `06-08` (Pagamento confirmado)
- **Como funciona no protótipo:** o botão **Pagar** leva ao aviso de sessão expirada (`07-10`); **Entrar novamente** leva ao login (`06-03`) e **Entrar** leva ao pagamento confirmado.
- **Escala:** mesma pergunta de clareza.

### T4: Cancelar um pedido

> **Missão 4.** Você mudou de ideia sobre um pedido que ainda não foi pago. Encontre esse pedido e cancele.

- **Tela inicial:** `05-02` (catálogo, cliente logado)
- **Caminho esperado:** `05-02` → `05-04` → `06-09` → `06-10`
- **Tela de sucesso:** `06-10` ("Pedido #14 cancelado.")
- **Escala:** mesma pergunta de clareza.

## 4. Telas escolhidas

Todas confirmadas em `docs/figma-staging/manifest.json` (id, `png` e `html` existem). Os 24 PNGs do manifest e as 2 capturas próprias do kit (`06-01-completa` e `06-01b-dell-adicionado`, feitas por `tools/figma-staging/capture-t1.mjs`, fora do manifest) estão em `docs/teste-maze/telas/`. Todas são desktop com 1440 de largura; as duas capturas novas e algumas outras são de página inteira (altura maior que 900).

| Tarefa | Telas do caminho | Telas de apoio |
|---|---|---|
| T1 | `05-01`, `06-01-completa`, `06-01b-dell-adicionado`, `06-02` | `06-01` (versão de 900 px, sem o botão do Dell), `05-03` (filtro), `05-06` (busca), `07-06` (carrinho vazio) |
| T2 | `06-02`, `06-05`, `06-06`, `06-07` | `06-03` (modal Entrar), `06-04` (aba Criar Conta), `07-14` (erros do login) |
| T3 | `06-07`, `07-10`, `06-03`, `06-08` | `07-09` (falha de pagamento), `07-11` (processando), `07-12` (sem conexão) |
| T4 | `05-02`, `05-04`, `06-09`, `06-10` | `05-05` (detalhe do pedido #14), `06-11` (pedido pago), `06-12` (pedido cancelado) |

As telas de apoio existem para que um clique "diferente" também leve a algum lugar com sentido (por exemplo, abrir os detalhes do pedido em vez de cancelar). Qualquer área sem ligação no `hotspots.json` (`destino: null`) conta como clique errado.

## 5. Pergunta aberta (final)

> Em poucas palavras: o que foi mais confuso ou o que você mudaria nesta loja?

## 6. Ajustes feitos em relação ao roteiro antigo (e por quê)

1. **Teclado e mouse viraram iPhone 14 e Dell XPS 13.** O catálogo real tem 8 produtos (iPhone 14, Samsung Galaxy S23, MacBook Pro 14", Dell XPS 13, iPad Air, Samsung Galaxy Tab S8, Fones Sony WH-1000XM4, Apple Watch Series 8) e nenhum teclado ou mouse. Os dois produtos escolhidos aparecem nas telas `05-01` e `06-02`, e o Dell XPS 13 tem desconto de 10%, o que mantém o ponto de observação sobre preço com desconto.
2. **T1 tem 3 cliques, com duas capturas de página inteira.** Na tela `06-01` (janela de 900 px) o botão Adicionar do Dell XPS 13 fica abaixo da dobra (termina em y=970). Por isso foram capturadas duas telas reais, de página inteira, com `tools/figma-staging/capture-t1.mjs`: `06-01-completa` (depois de Adicionar iPhone 14, selo do carrinho em 1, botão do Dell visível) e `06-01b-dell-adicionado` (depois de Adicionar Dell XPS 13, selo em 2). O caminho esperado é Adicionar iPhone 14, Adicionar Dell XPS 13 e Carrinho (drawer `06-02`, com os 2 itens). Em `06-01-completa` o Carrinho fica sem destino (selo em 1 e drawer com 2 itens seria incoerente), então é preciso clicar no Dell antes. A `06-01` original continua no kit como tela de apoio e não está mais no caminho.
3. **T3 sem moderador.** No roteiro antigo o moderador invalidava o token antes do Pagar. No protótipo, **Pagar** em `06-07` leva direto ao aviso de sessão expirada. Os destinos de Pagar, Entrar novamente e Entrar divergem de `prototipo.json` (que leva a `06-08` em caso de sucesso, `06-07` depois do login e `05-02` depois do login pelo cabeçalho). O arquivo `hotspots.json` registra isso no campo `ajuste_estudo` de cada área. O login da T3 usa a tela `06-03` (e não `06-05`) porque um protótipo tem um único destino por botão e o botão Entrar de `06-05` já leva ao passo 1 na T2.
4. **T2 termina em `06-07`** ("Pedido #15 criado."), que é o resultado de Confirmar pedido. O pagamento fica para a T3.
5. **Sem digitação.** Campos de e-mail e senha existem nas telas como áreas sem destino. O botão Entrar de `06-05` e de `06-03` leva adiante com os campos vazios (não há validação no protótipo).
6. **T2 e T3 começam em telas já preparadas** (carrinho com itens e passo de pagamento). Assim cada missão é independente do que o participante fez na anterior.
7. **Link "Design System"** (rodapé, vai para `12-01`) fica sem destino: essa tela não faz parte do estudo.

## 7. Métricas

| Métrica | Como medir no Maze | Resultado |
|---|---|---|
| Taxa de conclusão | % de participantes que terminam na tela de sucesso da missão (caminho esperado ou outro caminho que chegue lá) | T1 [X] · T2 [X] · T3 [X] · T4 [X] |
| Tempo | Segundos do início da missão até a tela de sucesso (mediana) | T1 [X] · T2 [X] · T3 [X] · T4 [X] |
| Erros e cliques errados | Contagem de cliques fora das áreas ligadas e de cliques fora do caminho esperado, por missão | T1 [X] · T2 [X] · T3 [X] · T4 [X] |
| Clareza (1 a 5) | Média da escala depois de cada missão | T1 [X] · T2 [X] · T3 [X] · T4 [X] |

Observações por missão para o moderador/analista: T1, percebem o desconto do Dell? T2, hesitam entre Entrar e Criar Conta? T3, entendem a mensagem de sessão expirada e acham "Entrar novamente"? T4, distinguem "Aguardando pagamento" de "Pago" e clicam em Cancelar (não em Pagar)?

## 8. Registro por participante

| Participante | Missão | Concluiu? (S/N) | Tempo (s) | Erros | Cliques errados | Clareza (1 a 5) | Observações |
|---|---|---|---|---|---|---|---|
| P1 | T1 | [X] | [X] | [X] | [X] | [X] | [X] |
| P1 | T2 | [X] | [X] | [X] | [X] | [X] | [X] |
| P1 | T3 | [X] | [X] | [X] | [X] | [X] | [X] |
| P1 | T4 | [X] | [X] | [X] | [X] | [X] | [X] |
| P2 | T1 | [X] | [X] | [X] | [X] | [X] | [X] |
| P2 | T2 | [X] | [X] | [X] | [X] | [X] | [X] |
| P2 | T3 | [X] | [X] | [X] | [X] | [X] | [X] |
| P2 | T4 | [X] | [X] | [X] | [X] | [X] | [X] |
| P3 | T1 | [X] | [X] | [X] | [X] | [X] | [X] |
| P3 | T2 | [X] | [X] | [X] | [X] | [X] | [X] |
| P3 | T3 | [X] | [X] | [X] | [X] | [X] | [X] |
| P3 | T4 | [X] | [X] | [X] | [X] | [X] | [X] |
| P4 | T1 | [X] | [X] | [X] | [X] | [X] | [X] |
| P4 | T2 | [X] | [X] | [X] | [X] | [X] | [X] |
| P4 | T3 | [X] | [X] | [X] | [X] | [X] | [X] |
| P4 | T4 | [X] | [X] | [X] | [X] | [X] | [X] |
| P5 | T1 | [X] | [X] | [X] | [X] | [X] | [X] |
| P5 | T2 | [X] | [X] | [X] | [X] | [X] | [X] |
| P5 | T3 | [X] | [X] | [X] | [X] | [X] | [X] |
| P5 | T4 | [X] | [X] | [X] | [X] | [X] | [X] |

Resposta à pergunta aberta: registrar por participante em campo à parte: P1 [X] · P2 [X] · P3 [X] · P4 [X] · P5 [X].

## 9. Posição das áreas do caminho esperado

Pixels CSS do quadro (origem no canto superior esquerdo; o PNG é 2x). A lista completa de cada tela está em `docs/teste-maze/hotspots.json`.

| Missão | Tela | Área | x | y | largura | altura | Destino |
|---|---|---|---|---|---|---|---|
| T1 | `05-01` (1440x1482) | Adicionar iPhone 14 ao carrinho | 431 | 558,88 | 252 | 48 | `06-01-completa` |
| T1 | `06-01-completa` (1440x1510) | Adicionar Dell XPS 13 ao carrinho | 431 | 921,75 | 252 | 48 | `06-01b-dell-adicionado` |
| T1 | `06-01b-dell-adicionado` (1440x1538) | Carrinho de compras, 2 itens | 1238,97 | 10 | 121,03 | 44 | `06-02` |
| T2 | `06-02` | Finalizar Compra | 1024 | 764 | 392 | 48 | `06-05` |
| T2 | `06-05` | Enviar: Entrar | 520 | 634,25 | 400 | 48 | `06-06` |
| T2 | `06-06` | Confirmar pedido | 756,16 | 540 | 169,17 | 48 | `06-07` |
| T3 | `06-07` | Pagar R$ 15.899,00 | 691,03 | 552 | 209,3 | 48 | `07-10` |
| T3 | `07-10` (1440x964) | Entrar novamente | 154 | 629 | 154,05 | 44 | `06-03` |
| T3 | `06-03` | Enviar: Entrar | 520 | 566 | 400 | 48 | `06-08` |
| T4 | `05-02` (1440x1538) | Meus pedidos | 410,17 | 10 | 125,16 | 44 | `05-04` |
| T4 | `05-04` | Cancelar pedido 14 | 1240,38 | 250 | 94,63 | 44 | `06-09` |
| T4 | `06-09` | Cancelar pedido | 759,27 | 528,25 | 160,73 | 48 | `06-10` |

## 10. Como montar no Figma e no Maze

1. Importe os PNGs de `docs/teste-maze/telas/` como quadros do tamanho indicado no `hotspots.json` (largura 1440; altura varia: 900 a 1538).
2. Para cada área com `destino`, crie um retângulo transparente na posição e tamanho do `hotspots.json` e ligue ao quadro de destino (Navigate to, sem animação).
3. Crie um fluxo de protótipo com os quadros e use `fluxos.json` para definir, em cada missão do Maze, a tela inicial e o caminho esperado.
4. Se o Maze pedir só um ponto de entrada por protótipo, cada missão pode apontar para o seu quadro inicial (`05-01`, `06-02`, `06-07`, `05-02`).

## 11. Status

- Kit gerado e validado por script: todos os destinos existem nas telas copiadas e os 4 caminhos esperados são percorríveis clique a clique.
- Falta: montar o protótipo no Figma, subir no Maze, recrutar 5 participantes e preencher as tabelas acima.
