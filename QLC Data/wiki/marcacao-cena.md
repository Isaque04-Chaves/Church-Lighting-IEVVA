# Marcação de cena — acompanhamento do formando

Na aba **MOVIMENTOS**, **MARCAÇÃO DE CENA** inicia ou reinicia a sequência. **PARAR ACOMPANHAMENTO** interrompe o deslocamento na posição atual, mantendo a luz acesa.

## Preparar e salvar

1. Abra **MOVIMENTO AVANÇADO → AJUSTES DOS MOVES → MARCACAO**.
2. Selecione **A / INICIO** e ajuste Pan e Tilt de cada um dos quatro MOVEs. A é o início do corredor.
3. Selecione **B / FINAL** e ajuste os quatro MOVEs individualmente. B é o final do corredor.
4. Em **TEMPOS**, ajuste a chegada a A, o percurso A–B, a duração do sinal e **ESPERA APÓS PISCA (s)**. Esse último controle aceita de 0 a 120 s e foi restaurado em 0 s;0 inicia o percurso assim que o sinal termina.
5. Use **Salvar no QLC+ (Ctrl+S)** para manter as posições e os quatro tempos no arquivo do projeto.

Editar as memórias não movimenta os aparelhos. Na web, use **Avançado → MARCAÇÃO**, escolha A ou B, digite os valores, toque **ATUALIZAR MARCAÇÃO** e depois salve no QLC+. As mesmas memórias são usadas no desktop e na web. Não há posições C/D nesta versão.

**Primeira validação física confirmada pelo operador em09/11/2026**, referência730cf65: chegada a A **1s**, percurso A–B **20s**, sinal **0,1s**, liberação **ativa naquela referência histórica**. Na interface atual, o controle de liberação foi removido e substituído por **Tempo de espera após pisca**, com o valor de 0 s salvo no backup. A/B estão configurados individualmente; [tabela, backup e origem](../calibracao/2026-11-09-marcacao-730cf65/README.md). Os antigos valores50%/100% eram provisórios e não são mais a referência vigente. A escala percentual permanece a mesma das cenas: Pan0/50/100%=DMX210/170/130; Tilt0/50/100%=DMX17/72/127.

## Durante a entrada

| Etapa | O que acontece |
| --- | --- |
| 1 | Os quatro MOVEs acendem a100%, com luz contínua, e vão para A com entrada/saída suaves. |
| 2 | Ao terminar a transição até A, aguardam 1 s antes do pisca. |
| 3 | Apagam brevemente e reacendem juntos: sinal para o formando começar. |
| 4 | Permanecem em A pelo Tempo de espera após pisca configurado (0 s no backup restaurado). |
| 5 | Percorrem A–B no tempo configurado, sem aceleração programada no trecho de acompanhamento. |
| 6 | Permanecem em B com a luz acesa. |

O sinal usa o dimmer CH6. O estrobo CH7 fica em0 para evitar vários flashes. Cor, gobo, prisma e foco são preservados. O tempo de chegada aceita1–10s, o percurso3–120s e o sinal1–10décimos de segundo; a espera após pisca0–120s. O percurso deve ser mais lento que a chegada. O comando assume os quatro MOVEs individualmente, liberando sincronismos anteriores; não altera PARs, COBs, estrobos ou fumaça.

Um novo clique em MARCAÇÃO reinicia a sequência a partir da posição atual. CONTROLE MANUAL / INDEPENDENTES, pad manual, centralização, sincronismo, outra cena de posição, ajustes manuais de intensidade/estrobo interrompem a sequência. APAGAR MOVES interrompe e apaga, inclusive durante o sinal, sem retomada automática. BLACKOUT e a entrada de uma ressonância interrompem a marcação. Use PARAR ACOMPANHAMENTO para manter a posição atual.

O indicador ETAPA mostra0 parado,1 chegada,2 espera inicial,3 sinal,4 espera após sinal,5 percurso,6 concluído e7 bloqueado por tempos inválidos. Na web, os nomes aparecem por extenso. Desconectar o celular não interrompe a sequência já iniciada no QLC+.

## Validação física e novos ajustes

O primeiro ensaio físico de A/B foi confirmado pelo operador. Após novos ajustes, confira novamente o trajeto no local; o tempo de percurso precisa combinar com o passo do formando. O QLC+ calcula a trajetória por tempo; não detecta a pessoa nem recebe confirmação da chegada dos motores. O CH5 e as limitações mecânicas do aparelho podem influenciar o movimento real.

A interpolação usa Pan/Tilt com precisão de16bits. Entre apenas dois pontos, o caminho projetado no chão pode fazer uma curva e a velocidade no piso pode variar. Se o ensaio mostrar necessidade, a próxima revisão poderá incluir C e D. As dez cenas calibradas anteriores permanecem independentes e preservadas.

**Alterar a espera durante uma sequência afeta a próxima execução.** A pausa antes do sinal é fixa em 1 s. A referência física inicial1s/20s/0,1s permanece no backup histórico. O push710f355, integrado em37529de, trouxe novos valores de B, percurso7s e espera0s; esses valores foram preservados nesta revisão.

## Sucessão de comandos e edição web

As dez chamadas de foco, CONTROLE MANUAL/INDEPENDENTES e iniciar/parar marcação publicam pedidos na mesma caixa de entrada interna. O roteador aguarda uma leitura estável do par comando/serial e executa o pedido mais recente observado, evitando o antigo pulso de foco atrasado100ms. As chamadas não escrevem posições físicas diretamente. O controle manual conserva a posição; a marcação e os focos continuam usando as memórias existentes.

A interface web detecta conflitos de edição recebidos de outras telas e não reenvia campos que você não alterou. Use ATUALIZAR para enviar, aguarde a confirmação e salve no QLC+. Descartar recarrega os valores atuais. A própria área de marcação informa a etapa por extenso; o foco escolhido tem uma marca no botão, independentemente da aba desktop aberta.


O feedback dos controles web usa eventos de monitores internos, sem consultar periodicamente o Monitor DMX. O banco de telemetria42 fica apenas no universo interno; não acrescenta aparelhos físicos nem ocupa canais no Universo1. Os monitores são duplicados nas cinco páginas porque o QLC+ entrega inputs somente à página desktop selecionada. A pequena alternância de bytes de estado é interna e não produz pisca de luz.
