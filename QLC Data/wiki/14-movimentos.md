# MOVIMENTOS — focos, pisca e combinações

[Guia dos operadores](../README.md)

![Tela MOVIMENTOS da Virtual Console](imagens/console/movimentos.png)

Use **ACENDER MOVES / APAGAR MOVES** nesta aba, com fade fixo de **0,8s**, independente da seleção em CULTO; ajuste o brilho em **MOVIMENTO AVANÇADO**. Em MOVIMENTOS, escolha **Ministro, Igreja, Músicos, Púlpito, Laterais Cruzadas, Laterais, Teto, Frente do Altar, Centralizar os Quatro ou Fundo da Igreja**.

As dez opções são cenas de posição editáveis. As oito primeiras preservam o mapa físico do commit e7c9add. **Centralizar os Quatro** e **Fundo da Igreja** aguardam calibração: iniciam provisoriamente em Pan50%/Tilt100% nos quatro aparelhos. Centralizar nesta aba aplica a cena configurada; o botão antigo no avançado continua o centro fixo dos joysticks.

Configure cada destino em **MOVIMENTO AVANÇADO → POSICOES** (na web, **EDITAR POSIÇÕES**), chame-o em MOVIMENTOS para testar e salve no QLC+ (Ctrl+S). Editar os valores não move os aparelhos. Chamar uma cena altera somente posição, preservando brilho e efeitos. As capturas antigas podem mostrar somente oito focos.

**LUZ CONTINUA / PISCA LENTO / MEDIO / RAPIDO** controlam o estrobo dos quatro MOVEs juntos, sem mudar posição, brilho ou combinação. **PADRÃO** desta aba zera estrobo e funções ópticas dos MOVEs, mantendo posição e brilho; não altera os demais aparelhos.

| Combinação | Resultado solicitado ao equipamento |
| --- | --- |
| COR + GOBO | Posições fixas de cor e desenho |
| COR + PRISMA | Cor e prisma fixo |
| GOBO + PRISMA | Desenho e prisma fixo, preservando a cor |
| PRISMA GIRANDO | Desenho e prisma em rotação, preservando a cor |
| UNIFORME | Homogeneização do feixe, preservando a cor |
| UNIFORME + PRISMA | Desenho, prisma em giro e homogeneização, preservando a cor |

Somente **COR + GOBO** e **COR + PRISMA** mudam a cor. As outras quatro preservam a posição atual da roda de cores de cada MOVE e não ativam o efeito colorido.

Todas as combinações mantêm **Automático/Som desligado** e preservam Pan/Tilt, brilho, foco e velocidade. Não comandam reset. Elas podem ser mescladas com os botões de pisca. As cores e os desenhos reais precisam ser conferidos no local: ainda não foi fornecida a tabela que associa cada posição das rodas à sua aparência.

Os canais com barras em **MOVIMENTO AVANÇADO → EFEITOS** estão marcados **MANUAL**. O número mostra o último ajuste dessa barra; movê-la assume o canal correspondente. Para voltar à combinação, pressione novamente seu botão em MOVIMENTOS.

**Padrão:** volta ao estrobo desligado/luz contínua e zera roda de cores, gobos, prisma, uniforme e automático/som (CH7/8/9/10/12/13). Preserva as posições, o brilho, o foco e a velocidade de movimento; não aciona reset do aparelho.

**Pisca no 3D:** atualize também o perfil BEAM 14CH fornecido e reabra o QLC+. O CH7 agora identifica luz contínua e estrobo para o simulador. No Monitor DMX, os quatro botões devem enviar 0, 25, 90 e 180 aos endereços 207, 227, 247 e 267. A frequência e a aparência reais precisam ser conferidas nos aparelhos; o 3D é uma aproximação.
