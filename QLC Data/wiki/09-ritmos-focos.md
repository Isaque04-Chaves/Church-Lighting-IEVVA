# MOVIMENTO — direção e sincronização

[Guia dos operadores](../README.md)

![Tela MOVIMENTO da Virtual Console](imagens/console/movimento.png)

1. Pressione **CONTROLE MANUAL / LIBERAR FOCOS** para controlar separadamente.
2. Arraste o ponto azul do MOVE desejado aos poucos. A barra azul inferior controla Pan; a lateral controla Tilt. Barras turquesa delimitam o percurso.
3. Para sincronizar, escolha **1/2, 1/4, 2/3, 3/4 ou 1/2/3/4**. Apenas um grupo fica ativo. Qualquer pad do grupo passa a controlar os aparelhos desse grupo; os demais continuam independentes.
4. **INDEPENDENTES** ou CONTROLE MANUAL encerra a sincronização. As posições ficam mantidas até outro comando. Os pontos dos pads mostram suas próprias entradas; os pads seguidores não reposicionam o ponto automaticamente.
5. CENTRALIZAR atua somente no aparelho indicado; CENTRALIZAR OS QUATRO atua em todos. Antes de usar pads novamente, pressione CONTROLE MANUAL.

**1/4 e 2/3 espelham Pan de 16 bits; Tilt permanece igual.** Qualquer pad pode comandar o par, invertendo Pan do parceiro. Os outros grupos copiam Pan/Tilt, incluindo os bytes finos. Não faz os feixes convergirem ao mesmo ponto. Ao ativar um grupo, ele assume a posição do primeiro MOVE do grupo.

**AJUSTES DOS MOVES:** as nove barras ajustam velocidade, shutter/strobo, cores, gobos, prisma, foco e zoom dos quatro aparelhos juntos. DMX 0–255; faixas dos efeitos ainda não informadas. Macros e reset continuam sem acionamento.

**Focos:** ordem confirmada 01–04 da esquerda para a direita, da plateia para o palco. Os seis CALIBRAR aguardam medição e continuam desabilitados. [Ficha e referências dos focos](focos-moves.md).

Instale o QXW junto dos QXFs fornecidos na mesma pasta e reabra o QLC+. Modo 16 canais, Pan CH1/2, Tilt CH3/4, luz CH6; endereços 201/221/241/261. BLACKOUT não para motores.

**Na abertura:** os quatro MOVEs recebem CH1=85, CH2=85, CH3=230, CH4=50. Esses valores foram fornecidos pelo operador; não são calibração dos seis focos.
