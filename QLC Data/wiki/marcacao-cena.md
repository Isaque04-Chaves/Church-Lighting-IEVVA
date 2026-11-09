# Marcação de cena — acompanhamento do formando

Na aba **MOVIMENTOS**, **MARCAÇÃO DE CENA** inicia ou reinicia a sequência. **PARAR ACOMPANHAMENTO** interrompe o deslocamento na posição atual, mantendo a luz acesa.

## Preparar e salvar

1. Abra **MOVIMENTO AVANÇADO → AJUSTES DOS MOVES → MARCACAO**.
2. Selecione **A / INICIO** e ajuste Pan e Tilt de cada um dos quatro MOVEs. A é o início do corredor.
3. Selecione **B / FINAL** e ajuste os quatro MOVEs individualmente. B é o final do corredor.
4. Em **TEMPOS**, ajuste a chegada a A, o percurso A–B e a duração do sinal. Libere somente depois de conferir as posições no local: **LIBERAR = 1**.
5. Use **Salvar no QLC+ (Ctrl+S)** para manter as posições, os tempos e a liberação no arquivo do projeto.

Editar as memórias não movimenta os aparelhos. Na web, use **Avançado → MARCAÇÃO**, escolha A ou B, digite os valores, toque **ATUALIZAR MARCAÇÃO** e depois salve no QLC+. As mesmas memórias são usadas no desktop e na web. Não há posições C/D nesta versão.

**Valores iniciais provisórios:** A e B em Pan50%/Tilt100% nos quatro MOVEs; chegada2s; percurso15s; sinal0,2s; execução bloqueada. Esses valores não são uma calibração do corredor. A escala percentual é a mesma das cenas existentes: Pan0/50/100%=DMX210/170/130; Tilt0/50/100%=DMX17/72/127.

## Durante a entrada

| Etapa | O que acontece |
| --- | --- |
| 1 | Os quatro MOVEs acendem a100%, com luz contínua, e vão para A com entrada/saída suaves. |
| 2 | Ao terminar a transição até A, aguardam2s. |
| 3 | Apagam brevemente e reacendem juntos: sinal para o formando começar. |
| 4 | Aguardam mais2s em A. |
| 5 | Percorrem A–B no tempo configurado, sem aceleração programada no trecho de acompanhamento. |
| 6 | Permanecem em B com a luz acesa. |

O sinal usa o dimmer CH6. O estrobo CH7 fica em0 para evitar vários flashes. Cor, gobo, prisma e foco são preservados. O tempo de chegada aceita1–10s, o percurso3–120s e o sinal1–10décimos de segundo. O percurso deve ser mais lento que a chegada. O comando assume os quatro MOVEs individualmente, liberando sincronismos anteriores; não altera PARs, COBs, estrobos ou fumaça.

Um novo clique em MARCAÇÃO reinicia a sequência a partir da posição atual. CONTROLE MANUAL / INDEPENDENTES, pad manual, centralização, sincronismo, outra cena de posição, ajustes manuais de intensidade/estrobo e comandos ópticos interrompem a sequência. APAGAR MOVES interrompe e apaga, inclusive durante o sinal, sem retomada automática. BLACKOUT é uma máscara global: não interrompe o deslocamento; para interromper, use PARAR ACOMPANHAMENTO ou APAGAR MOVES.

O indicador ETAPA mostra0 parado,1 chegada,2 espera inicial,3 sinal,4 espera após sinal,5 percurso,6 concluído e7 bloqueado. Na web, os nomes aparecem por extenso. Desconectar o celular não interrompe a sequência já iniciada no QLC+.

## Ensaio físico necessário

Aguarde a validação de A e B antes de liberar a operação. O tempo de percurso precisa combinar com o passo do formando. O QLC+ calcula a trajetória por tempo; não detecta a pessoa nem recebe confirmação da chegada dos motores. O CH5 e as limitações mecânicas do aparelho podem influenciar o movimento real.

A interpolação usa Pan/Tilt com precisão de16bits. Entre apenas dois pontos, o caminho projetado no chão pode fazer uma curva e a velocidade no piso pode variar. Se o ensaio mostrar necessidade, a próxima revisão poderá incluir C e D. As dez cenas calibradas anteriores permanecem independentes e preservadas.
