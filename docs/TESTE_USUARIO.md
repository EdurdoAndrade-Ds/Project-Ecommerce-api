# Teste de usuário — E-Commerce Platform (Web)

Roteiro de teste moderado para avaliar o front-end antes e depois das melhorias de UX.

## Preparação

- **Participantes:** 5 por rodada (Antes e Depois), sem contato prévio com o app.
- **Ambiente:** desktop 1440×900, navegador atualizado, API rodando (`VITE_API_URL` configurada) com o catálogo semeado (8 produtos, incluindo 1 com desconto, 2 com últimas unidades e 2 esgotados).
- **Conta de teste:** `ana@teste.com` / `senha1234` (ou criar conta durante a T2).
- **Antes de cada sessão:** limpar o `localStorage` do navegador (carrinho, sessão e pedidos em andamento).
- **Moderador:** lê a tarefa em voz alta, não dá dicas, registra tempo, erros e comentários (protocolo *think aloud*).

### Como simular a sessão expirada (T3)
Com o participante logado e no passo **2. Pagamento**, o moderador abre `/design-system#ferramentas` em outra aba, clica em **Invalidar token agora** e volta à aba do checkout. O próximo **Pagar** recebe um 401 real da API.

## Tarefas

### T1 — Buscar produto e montar carrinho
> "Você precisa de um teclado para o trabalho e também quer um mouse. Encontre esses produtos e coloque-os no carrinho. Depois, confira o carrinho."

- **Sucesso:** carrinho com 1 teclado e 1 mouse; participante abriu o carrinho lateral.
- **Observar:** usa a busca ou rola a grade? Entende "Últimas 3 unidades" e "Esgotado"? Percebe o desconto do mouse?

### T2 — Ir ao checkout deslogado, autenticar e conferir itens
> "Finalize a compra. Se for preciso, entre na sua conta ou crie uma. Antes de confirmar, verifique se os itens estão certos."

- **Sucesso:** chega ao passo **1. Pedido** autenticado, com os mesmos itens de T1, e clica em **Confirmar pedido**.
- **Observar:** percebe o aviso "Seus itens continuam salvos."? Hesita entre Entrar e Criar Conta? Confere o resumo?

### T3 — Pagar e interpretar o alerta de sessão expirada
> "Pague o pedido." *(moderador invalida a sessão antes do clique)* "O que aconteceu? O que você faria agora?"

- **Sucesso:** explica com as próprias palavras que precisa entrar de novo, faz login e conclui o pagamento até a tela **Pagamento confirmado**.
- **Observar:** teme ter perdido o carrinho/pedido? Encontra o botão **Entrar novamente**? Tenta pagar duas vezes?

### T4 — Consultar e cancelar pedido
> "Você mudou de ideia sobre um pedido que ainda não foi pago. Encontre-o e cancele."
> *(preparar 1 pedido em "Aguardando pagamento" antes da tarefa)*

- **Sucesso:** abre **Meus pedidos**, identifica o pedido pelo status, confirma no modal e vê "Cancelado".
- **Observar:** distingue "Pago" de "Aguardando pagamento"? Lê o aviso "Esta ação não pode ser desfeita."? Clica em "Manter pedido" por engano?

## Métricas

| Métrica | Como medir |
|---|---|
| **Taxa de conclusão** | % de participantes que atingem o critério de sucesso sem ajuda do moderador |
| **Tempo na tarefa** | Do fim da leitura da tarefa até o critério de sucesso (segundos) |
| **Erros** | Contagem de cliques/ações que não levam ao objetivo (ex.: botão errado, voltar, campo com erro de validação) |
| **Clareza (1 a 5)** | Pergunta após a tarefa: "Quão claro foi o que fazer e o que aconteceu?" 1 = nada claro · 5 = totalmente claro |

## Registro por participante

| Participante | Tarefa | Concluiu? (S/N) | Tempo (s) | Erros | Clareza (1–5) | Observações |
|---|---|---|---|---|---|---|
| P1 | T1 | | | | | |
| P1 | T2 | | | | | |
| P1 | T3 | | | | | |
| P1 | T4 | | | | | |
| P2 | T1 | | | | | |
| P2 | T2 | | | | | |
| P2 | T3 | | | | | |
| P2 | T4 | | | | | |
| P3 | T1 | | | | | |
| P3 | T2 | | | | | |
| P3 | T3 | | | | | |
| P3 | T4 | | | | | |
| P4 | T1 | | | | | |
| P4 | T2 | | | | | |
| P4 | T3 | | | | | |
| P4 | T4 | | | | | |
| P5 | T1 | | | | | |
| P5 | T2 | | | | | |
| P5 | T3 | | | | | |
| P5 | T4 | | | | | |

## Antes vs. Depois

| Tarefa | Métrica | Antes | Depois | Variação |
|---|---|---|---|---|
| T1 — Buscar e montar carrinho | Taxa de conclusão (%) | | | |
| | Tempo médio (s) | | | |
| | Erros (média) | | | |
| | Clareza (média 1–5) | | | |
| T2 — Checkout deslogado + autenticação | Taxa de conclusão (%) | | | |
| | Tempo médio (s) | | | |
| | Erros (média) | | | |
| | Clareza (média 1–5) | | | |
| T3 — Pagamento + sessão expirada | Taxa de conclusão (%) | | | |
| | Tempo médio (s) | | | |
| | Erros (média) | | | |
| | Clareza (média 1–5) | | | |
| T4 — Consultar e cancelar pedido | Taxa de conclusão (%) | | | |
| | Tempo médio (s) | | | |
| | Erros (média) | | | |
| | Clareza (média 1–5) | | | |

## Perguntas finais (após as 4 tarefas)

1. O que foi mais fácil?
2. Em que momento você ficou em dúvida?
3. Você sentiu medo de perder o carrinho em algum momento? Quando?
4. Alguma mensagem foi confusa? Qual?
