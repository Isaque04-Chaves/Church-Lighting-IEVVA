# Precisão dos MOVEs e relógio de saída

[Voltar ao motor](README.md) · [Percentuais e DMX](../wiki/limites-graus.md) · [Roteador](../marcacao/README.md)

A SL1000 está configurada pelo operador em Open TX a **30 Hz**, aproximadamente 33,33 ms por quadro. A espera de script é de 40 ms, cerca de 25 ciclos por segundo antes do custo de execução. No modelo de QLC+ 5.2.2 com MasterTimer a 50 Hz, o temporizador usa múltiplos de 20 ms e divisão inteira. Solicitar 33 ms pode produzir apenas um tick de 20 ms. A interface pode transmitir novamente o último valor entre dois cálculos.

## Regras de implementação

- A função 643 lia os pads em duas esperas sucessivas. Somente a coreografia usava a etapa intermediária. Agora um fade ativo também aproveita essa etapa. Os tempos de 700, 438 e 1550 ms continuam em vigor. A interpolação tem aceleração senoidal nas extremidades e cruzeiro linear. O pico matemático permanece em 1,5 vez a velocidade média. A sincronização ocasional de potência e pads ainda pode bloquear o roteador.
- Os quatro BEAM já compunham CH1/2 e CH3/4 em 16 bits. A interpolação trabalha com a coordenada inteira antes de separar bytes. A escrita via API é por canal, sem garantia de transação atômica do USB. Aparelhos de 8 bits permanecem nos caminhos originais. O ensaio cobre os quatro perfis de movimento instalados.
- A função 960 compara vetores do espelho diretamente em vez de serializar duas leituras. Conserva a confirmação de zeros HTP. Em cada entrada calcula uma janela fixa por MOVE a partir do curso relativo e do período de destino. A janela ocupa 40–58% do fade a partir de 22%, dentro da proteção óptica. O período é uma aproximação da velocidade, sem medição angular. Uma interrupção substitui o fade a partir do último quadro composto. Continuidade de velocidade em toda interrupção não é garantida.
- O arredondamento de limites usa uma faixa de 10% da margem em resonanceOffset. O relógio das ondas considera tempo decorrido mesmo após atraso. Viagens entre memórias mantêm o teto de 100 ms por ciclo ligado à óptica. Uma pausa longa pode deslocar a fase da onda em relação à viagem ou produzir salto entre amostras. Não há fila de recuperação. O tempo vem de Date.now, sensível a ajustes do relógio do PC.

## Referência histórica de engenharia

A comparação abaixo foi registrada na otimização a partir de `b98ff8e`. Mede a trajetória em software e usa as dez composições daquela revisão. Não é leitura da SL1000 nem uma pontuação da coleção atual.

Para repetir o modelo, execute `node verificacao/medir-eixos.cjs` em `QLC Data`. O argumento opcional é o JS decodificado da função 960 anterior, obtido com verificacao/ler-ressonancia.cjs na revisão base. O modelo retém a última amostra entre ticks ideais de 80 ou 40 ms do foco. Usa Pan 130 a 210 em 700 ms, janela de um segundo incluindo repouso, sem defasagem inicial entre relógios. A cadência é inferida do roteador. O ensaio não inclui espera do comando, mecânica ou USB. Velocidade em unidades DMX de 16 bits/s e aceleração RMS por diferenças finitas em unidades/s².

|Hz|Amostras repetidas antes → depois|Pico antes → depois|Aceleração RMS antes → depois|
|---|---|---|---|
|25|64 → 28%|87300 → 43900|1333457 → 139643|
|30|70 → 40%|104760 → 52680|1752875 → 605215|
|35|74,3 → 48,6%|122220 → 61460|2208875 → 1054357|
|40|77,5 → 55%|139680 → 70240|2698727 → 1563242|

A 30 Hz a primeira alteração do foco passa de 100 para 66,7 ms no modelo. Nas dez ressonâncias, 30 s por aparelho, a 30 Hz, os dois ensaios deram 33,2% de valores repetidos, pico 26880 e RMS 51148. Inclui pausas artísticas. O ganho medido concentra-se em focos. Em Node, mediana de cinco lotes de 3000 chamadas após aquecimento, o espelho simulado passou de 107,95 a 100,14 µs por leitura e o cálculo por MOVE de 10,34 a 12,22 µs. Esse custo extra é local ao cálculo. O teste não mede uso global de CPU do Windows.

## O que preservar em uma mudança

Compare eixos em 16 bits, continuidade na passagem de byte, limites, fase, tempo da primeira amostra, ausência de reexecução de quadros atrasados e direção após interrupção. Verifique a preservação dos canais discretos durante o deslocamento e o retorno à base. Use o [roteiro de software](../verificacao/README.md) para distinguir simulação de trajetória, sessão isolada do QLC+ e telemetria.
