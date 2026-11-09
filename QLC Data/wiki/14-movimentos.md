# MOVIMENTOS — focos, pisca e combinações

[Guia dos operadores](../README.md)

![Tela MOVIMENTOS da Virtual Console](imagens/console/movimentos.png)

Use **ACENDER MOVES / APAGAR MOVES** nesta aba, com fade fixo de **0,8s**, independente da seleção em CULTO; ajuste o brilho conjunto em **BRILHO / 4 MOVEs**, nesta aba; brilhos individuais ficam em **MOVIMENTO AVANÇADO**. Em MOVIMENTOS, escolha **Ministro, Igreja, Músicos, Púlpito, Laterais Cruzadas, Laterais, Teto, Frente do Altar, Centralizar os Quatro ou Fundo da Igreja**.

As dez opções são cenas de posição editáveis, validadas fisicamente pelo operador em confirmação registrada em04/11/2026, incluindo **Centralizar os Quatro** e **Fundo da Igreja**. Os valores atuais estão protegidos no [checkpoint das dez cenas](../calibracao/2026-11-04-bcb3326/README.md). Centralizar nesta aba aplica a cena configurada; o botão do avançado continua o centro fixo dos joysticks.

Configure cada destino em **MOVIMENTO AVANÇADO → POSICOES** (na web, **EDITAR POSIÇÕES**), chame-o em MOVIMENTOS para testar e salve no QLC+ (Ctrl+S). Editar os valores não move os aparelhos. Chamar uma cena altera somente posição, preservando brilho e efeitos. As capturas antigas podem mostrar somente oito focos.

**LUZ CONTINUA / PISCA LENTO / MEDIO / RAPIDO** controlam o estrobo dos quatro MOVEs juntos, sem mudar posição, brilho ou combinação. **PADRÃO** desta aba zera estrobo e funções ópticas dos MOVEs, mantendo posição e brilho; não altera os demais aparelhos.

## Cores independentes

Os quatro botões de cor aplicam CH8 aos quatro MOVEs, sem alterar posição, brilho ou efeitos: **Branco0, Azul55, Âmbar110 e Vermelho20**. São valores confirmados pelo operador.

| Combinação | Comandos |
| --- | --- |
| GOBO FIXO | CH9=16; prisma e uniforme desligados |
| PRISMA FIXO | CH10=64; gobo e uniforme desligados |
| GOBO EM GIRO | CH9=160; prisma e uniforme desligados |
| GOBO + PRISMA | CH9=48, CH10=180 |
| UNIFORME | CH12=64, gobo/prisma desligados |
| UNIFORME + PRISMA | CH9=64, CH10=200, CH12=96 |

Todas as combinações preservam **CH8/cor**, posição, brilho, velocidade e pisca. Automático/Som fica desligado. Ao usar gobo ou prisma, o foco **CH11 é127**, inclusive ao ativar esses canais pelas barras manuais. UNIFORME sozinho não altera foco. Nenhum botão aciona reset.

**PADRÃO** limpa estrobo, gobo, prisma, uniforme e automático, preservando a cor selecionada, posição, brilho, velocidade e foco.

Os canais com barras em **MOVIMENTO AVANÇADO → EFEITOS** estão marcados **MANUAL**. O número mostra o último ajuste dessa barra; movê-la assume o canal correspondente. Para voltar à combinação, pressione novamente seu botão em MOVIMENTOS.

**Padrão:** volta ao estrobo desligado/luz contínua e zera gobos, prisma, uniforme e automático/som (CH7/9/10/12/13), preservando a roda de cores. Preserva as posições, o brilho, o foco e a velocidade de movimento; não aciona reset do aparelho.

**Pisca no 3D:** atualize também o perfil BEAM 14CH fornecido e reabra o QLC+. O CH7 agora identifica luz contínua e estrobo para o simulador. No Monitor DMX, os quatro botões devem enviar 0, 25, 90 e 180 aos endereços 207, 227, 247 e 267. A frequência e a aparência reais precisam ser conferidas nos aparelhos; o 3D é uma aproximação.

[Marcação de cena — posições A/B, sinal de partida e acompanhamento do formando](marcacao-cena.md). Configure em Avançado → Marcação, valide no local e salve no QLC+.
