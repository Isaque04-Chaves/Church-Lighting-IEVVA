# MOVIMENTOS — focos e combinações

[Guia dos operadores](../README.md)

![Aba MOVIMENTOS](imagens/console/movimentos.png)

Use **ACENDER MOVES / APAGAR MOVES** nesta aba, com fade fixo de **0,7s**; ajuste o brilho conjunto em **BRILHO / 4 MOVEs**, nesta aba; brilhos individuais ficam em **MOVIMENTO AVANÇADO**. Em MOVIMENTOS, escolha **Ministro, Igreja, Músicos, Púlpito, Laterais Cruzadas, Laterais, Teto, Frente do Altar, Centralizar os Quatro Fundo da Igreja ou Corredor Central**.

As dez opções são cenas de posição editáveis, validadas fisicamente pelo operador em confirmação registrada em04/11/2026, incluindo **Centralizar os Quatro** e **Fundo da Igreja**. Os valores atuais estão protegidos no [checkpoint das dez cenas](../calibracao/2026-11-04-bcb3326/README.md). Centralizar nesta aba aplica a cena configurada; o botão do avançado continua o centro fixo dos joysticks.

Configure cada destino em **MOVIMENTO AVANÇADO → POSICOES** (na web, **EDITAR POSIÇÕES**), chame-o em MOVIMENTOS para testar e salve no QLC+ (Ctrl+S). Editar os valores não move os aparelhos. Chamar uma cena altera somente posição, preservando brilho e efeitos. As capturas antigas podem mostrar somente oito focos ou os botões GOBO FIXO/GOBO EM GIRO, retirados da interface em09/11/2026.

**Os controles de pisca e estrobo manual dos MOVEs estão temporariamente fora do painel.** Use **PADRÃO** para retornar à luz contínua e à combinação Uniforme.

## Coreografias contínuas

[Ver no celular](imagens/console/movimentos-web-mobile.png) · [Ver no computador](imagens/console/movimentos-web-desktop.png)

Escolha **uma** coreografia na aba MOVIMENTOS. O brilho permanece como estava. Na primeira passagem, confira o trajeto com brilho reduzido e sem público. Os aparelhos se aproximam da memória em 1,55 s e aumentam a amplitude gradualmente.

| Botão | Ponto de partida | Movimento | Ciclo |
| --- | --- | --- | --- |
| Leque | Frente do Altar | Abertura e fechamento espelhados | 6,4 s |
| Onda | Frente do Altar | Uma onda percorre os quatro fachos | 5,6 s |
| Órbita | Frente do Altar | Elipses em fases diferentes | 7,2 s |
| Cruzado | Laterais Cruzadas | Pares internos e externos em contraponto | 8 s |

Para manter os feixes na posição atual, toque novamente na coreografia ou use **PARAR MOVIMENTO**. Para mudar de destino, escolha um foco. Para apagar o feixe, use **APAGAR MOVES**. As coreografias leem as posições salvas a cada acionamento. Revalide o percurso se alterar as memórias.

## Cores independentes

Os quatro botões de cor aplicam CH8 aos quatro MOVEs, sem alterar posição, brilho ou efeitos: **Branco0, Azul55, Âmbar110 e Vermelho20**. São valores confirmados pelo operador.

Nas combinações **Azul + Branco**, **Âmbar + Branco**, **Azul + Âmbar** e **Verm. + Azul**, a primeira cor ilumina os MOVEs 01 e 04 e a segunda ilumina 02 e 03.

| Combinação | Comandos |
| --- | --- |
| PRISMA + GOBO / FORA | Gobo 48 e prisma 128 nos MOVEs 01 e 04. Prisma 64 e Uniforme 64 nos demais |
| PRISMA + GOBO / DENTRO | Mesmo desenho com gobo nos MOVEs 02 e 03 |
| PRISMA FIXO | CH10=64; gobo e uniforme desligados |
| GOBO + PRISMA | CH9=48, CH10=128 |
| UNIFORME | CH12=64, gobo/prisma desligados |
| UNIFORME + PRISMA | CH9=64, CH10=200, CH12=96 |

Todas as combinações preservam **CH8/cor**, posição, brilho, velocidade e pisca. Automático/Som fica desligado. Ao usar gobo ou prisma, o foco **CH11 é127**, inclusive ao ativar esses canais pelas barras manuais. UNIFORME sozinho não altera foco. Nenhum botão aciona reset.

**PADRÃO** limpa estrobo, gobo, prisma e automático, e ativa Uniforme, preservando a cor selecionada, posição, brilho, velocidade e foco.

Os canais com barras em **MOVIMENTO AVANÇADO → EFEITOS** estão marcados **MANUAL**. O número mostra o último ajuste dessa barra; movê-la assume o canal correspondente. Para voltar à combinação, pressione novamente seu botão em MOVIMENTOS.

**Padrão:** volta ao estrobo desligado/luz contínua e zera gobos, prisma e automático/som (CH7/9/10/13), com Uniforme em CH12=64, preservando a roda de cores. Preserva as posições, o brilho, o foco e a velocidade de movimento; não aciona reset do aparelho.


## Corredor Central e Movimento Aleatório

CENTRALIZAR OS QUATRO está no topo, junto de acender/apagar e MOVIMENTO ALEATORIO. No avançado, centralizar também fica no topo; seu comando físico fixo permanece separado da memória editável.

CORREDOR CENTRAL é a11ª memória, com Pan/Tilt individual dos quatro MOVEs em POSICOES. Inicialmente copia Centralizar os Quatro; ainda precisa ser calibrada na igreja. Editar não movimenta; chamar testa; Ctrl+S salva no QXW. As posições recebidas na main2a168a4 foram preservadas, sem alegar nova validação física.

MOVIMENTO ALEATORIO usa **todas as onze posições**, inclusive Corredor Central. A transição do aleatório é suave em0,438s e a pausa é de0,625s após a chegada. Não repete o destino imediatamente. Clicar novamente para; chamar uma posição ou assumir movimento manual ou sincronismo cancela o aleatório. PARAR EFEITOS também cancela. Não acende os feixes nem muda a cor: acenda antes se desejar vê-los.

**Inicialização:** Uniforme CH12=64 e dimmer CH6=0. Padrão volta a Uniforme, mantendo cor, foco, posição e brilho.
