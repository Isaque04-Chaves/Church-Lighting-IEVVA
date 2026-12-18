# Ensaio de movimento — SL1000 Open TX a 30 Hz

Base b98ff8e. A configuração de saída permanece a cargo do operador. O período nominal de 33,33 ms do USB é independente do relógio do script. No QLC+ 5.2.2, ScriptRunner::waitTime divide por MasterTimer::tick com divisão inteira. Com o padrão de 50 Hz, 33 ms solicitariam apenas um tick de 20 ms. Mantivemos a espera de 40 ms e a escrita física diferencial da função 960. Portanto há até 25 novas posições/s na cadência nominal. A SL1000 pode repetir valores.

## Causas e intervenção

- A função 643 lia os pads em duas esperas sucessivas. Somente a coreografia usava a etapa intermediária. Agora um fade ativo também aproveita essa etapa. Os tempos de 700, 438 e 1550 ms continuam em vigor. A interpolação tem aceleração senoidal nas extremidades e cruzeiro linear. O pico matemático permanece em 1,5 vez a velocidade média. A sincronização ocasional de potência e pads ainda pode bloquear o roteador.
- Os quatro BEAM já compunham CH1/2 e CH3/4 em 16 bits. A interpolação trabalha com a coordenada inteira antes de separar bytes. A escrita via API é por canal, sem garantia de transação atômica do USB. Aparelhos de 8 bits permanecem nos caminhos originais. O ensaio cobre os quatro perfis de movimento instalados.
- A função 960 compara vetores do espelho diretamente em vez de serializar duas leituras. Conserva a confirmação de zeros HTP. Em cada entrada calcula uma janela fixa por MOVE a partir do curso relativo e do período de destino. A janela ocupa 40–58% do fade a partir de 22%, dentro da proteção óptica. O período é uma aproximação da velocidade, sem medição angular. Uma interrupção substitui o fade a partir do último quadro composto. Continuidade de velocidade em toda interrupção não é garantida.
- O arredondamento de limites usa uma faixa de 10% da margem em resonanceOffset. O relógio das ondas considera tempo decorrido mesmo após atraso. Viagens entre memórias mantêm o teto de 100 ms por ciclo ligado à óptica. Uma pausa longa pode deslocar a fase da onda em relação à viagem ou produzir salto entre amostras. Não há fila de recuperação. O tempo vem de Date.now, sensível a ajustes do relógio do PC.
- Fontes em marcacao/roteador.js, marcacao/atualizar-roteador.py, ressonancia/estados.js e ressonancia/motor.js. Atualizados o manifesto calibracao/extensao-marcacao-ab.json, as funções 643 e 960 no QXW, pacote-operacao-ievva.zip e a prévia ressonancia/simulacao/index.html. Para reverter, recuperar essas versões em conjunto a partir de b98ff8e, preservando eventuais calibrações posteriores.

## Comparação em software

Executar node verificacao/medir-eixos.cjs em QLC Data. O argumento opcional é o JS decodificado da função 960 anterior, obtido com verificacao/ler-ressonancia.cjs na revisão base. O modelo retém a última amostra entre ticks ideais de 80 ou 40 ms do foco. Usa Pan 130 a 210 em 700 ms, janela de um segundo incluindo repouso, sem defasagem inicial entre relógios. A cadência é inferida do roteador. O ensaio não inclui espera do comando, mecânica ou USB. Velocidade em unidades DMX de 16 bits/s e aceleração RMS por diferenças finitas em unidades/s².

|Hz|Amostras repetidas antes → depois|Pico antes → depois|Aceleração RMS antes → depois|
|---|---|---|---|
|25|64 → 28%|87300 → 43900|1333457 → 139643|
|30|70 → 40%|104760 → 52680|1752875 → 605215|
|35|74,3 → 48,6%|122220 → 61460|2208875 → 1054357|
|40|77,5 → 55%|139680 → 70240|2698727 → 1563242|

A 30 Hz a primeira alteração do foco passa de 100 para 66,7 ms no modelo. Nas dez ressonâncias, 30 s por aparelho, a 30 Hz, os dois ensaios deram 33,2% de valores repetidos, pico 26880 e RMS 51148. Inclui pausas artísticas. O ganho medido concentra-se em focos. Em Node, mediana de cinco lotes de 3000 chamadas após aquecimento, o espelho simulado passou de 107,95 a 100,14 µs por leitura e o cálculo por MOVE de 10,34 a 12,22 µs. Esse custo extra é local ao cálculo. O teste não mede uso global de CPU do Windows.

Passaram auditoria com XSD e ZIP, checkpoint das 80 memórias, verificação da fonte 960, leitura do espelho, aleatório, curvas, formações, simulação de ressonâncias, Tap e paletas. O ensaio adicional comparou 1100 quadros com atrasos de 80 e 240 ms e devolução. Todos os demais canais coincidiram. Foram 90 pares adaptativos e 720 retomadas em software.

No QLC+ isolado, validar-pan-relativo conferiu os quatro pads, grupos e dez focos durante a implementação. Na versão final, validar-coreografias e validar-ressonancia --artnet --prioridade passaram com Art-Net local, incluindo 32 alternâncias Supernova/Louvor. Houve um intervalo de 474 ms observado ao abrir a aba 3. A causa e o impacto no USB continuam pendentes.

## Ensaio na igreja

1. Com espaço livre e feixes apagados, confirmar Open TX 30 Hz e conferir os quatro pares de eixos no monitor. Verificar o centro 170/127, ajustes finos e inversões individuais.
2. Com brilho baixo e trajetória livre de público, comparar focos próximos e distantes, aleatório e as quatro coreografias. Gravar o mesmo movimento antes e depois em câmera lenta. Comparar o tempo entre toque e primeiro deslocamento.
3. Exercitar Supernova, Glory, Voltage, Tidal e as demais, interromper durante entradas, voltar ao Culto e assumir o pad. Conferir fechamento óptico, ausência de retorno e parada.
4. Repetir com dois clientes web por 30 minutos, alternar abas e registrar pausas no monitor e no feixe. Se possível, capturar a linha com analisador DMX para distinguir travamento do PC, USB e movimento mecânico. Interromper se houver trajetória inesperada.
