# MOVIMENTO — posição e sincronismo

[Guia dos operadores](../README.md)

![Tela MOVIMENTO da Virtual Console](imagens/console/movimento.png)

1. Os dois eixos estão invertidos: subir o valor do joystick reduz Pan/Tilt DMX. Os BEAMs abrem com os 14 canais em zero; o ponto começa em 100%/100% para representar essa posição na direção invertida.
2. **CENTRALIZAR** reposiciona o próprio joystick para o meio. **CENTRALIZAR OS QUATRO** faz isso em todos. Não é calibração do palco nem reset.
3. Existem apenas três modos: **1/4**, **2/3** e **A 1/2 × B 3/4**. Os dois pares espelham Pan e mantêm Tilt igual. No terceiro, 1/2 se movem iguais, 3/4 se movem iguais, com Pan espelhado entre A e B; Tilt igual em todos.
4. Cada modo primeiro centraliza os participantes. Depois qualquer pad participante pode comandar o grupo. **INDEPENDENTES / CONTROLE MANUAL** libera o movimento individual.
5. Na console pelo navegador, digite posição e limites Pan/Tilt de **0 a 100%**, depois APLICAR. O mínimo não pode superar o máximo. O mesmo joystick nativo é atualizado; a saída também respeita limites dos seguidores.

**BEAM 14CH:** nove ajustes CH5–13. CH6 é DIMMER, confirmado pelo operador. CH7: 0 e 251–255 deixam luz contínua; 1–250 pisca do lento ao rápido. Reset CH14 não tem controle.

**Focos:** continuam pendentes de medição. [Mapas oficiais](canais-oficiais.md) · [Ficha de focos](focos-moves.md).

Instale QXW e os QXFs novos juntos; o Loopback interno deve estar disponível no QLC+. BLACKOUT não para motores. Os pontos seguidores mostram suas entradas, sem reposicionamento automático durante movimento sincronizado; centralização reposiciona os participantes.
