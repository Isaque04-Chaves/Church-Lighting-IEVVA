# Ensaio de palco • vista da plateia

A grade 3D passou de 6 × 5 para 14 × 25 m. As abscissas seguem a proporção da grade anterior. Altura gráfica de 3 m, alturas de montagem, profundidades, rotações e distâncias entre aparelhos continuam aproximadas. Não use a simulação para garantir segurança dos fachos.

| Faixa longitudinal a partir do fundo do palco | Uso |
|---|---|
| 0–4 m | Z1 fundo, Z2 centro, Z3 laterais |
| 4–9 m | Z4 e Z5 piso frontal. Sem novas miras até medir e liberar o espaço |
| 9–25 m | Cadeiras e circulação, fora dos alvos |
| Teto | Z6, apenas pela memória já existente |

Antes de corrigir a óptica, medir X, altura e recuo de cada estrutura, altura do palco, pé-direito e posição real das cadeiras. Conferir o feixe inteiro, inclusive com prisma, a partir das laterais. Não mirar pessoas ou usar a faixa livre como alvo quando houver circulação.

## Leitura do relatório

Em QLC Data, rode `node verificacao/direcao-palco.cjs` para reproduzir o CSV de 90 combinações. Paleta 0 é Original. As demais seguem os números da mesa. São 201 amostras a cada 80 ms por combinação, em velocidade Normal, incluindo a acomodação da roda. Cada dimensão é normalizada pelo maior resultado da bateria. O índice pondera contraste entre aparelhos (25%), deslocamento relativo de Pan/Tilt (25%), variação luminosa (15%), contraste RGB (15%), distribuição por setores (10%) e crescimento conjunto (10%). O brilho é uma aproximação pelo dimmer e canais RGBW. O índice não mede lux, brilho percebido nem segurança dos fachos.

A série Original dá 76,02 para Rupture, 68,69 para Ignition, 63,61 para Echo e 69,85 para Kaleido. A geometria e o contraste de Kaleido podem competir com Echo. Gravity também supera Pendulum nessa métrica, e Sanctum sustenta mais contraste espacial do que Ember. Compare esses pares ao vivo. A curva temporal de dimmer e branco do teste separado `node verificacao/impacto.cjs` continua estritamente decrescente em Normal e nos cinco BPM de referência. Os dois testes medem aspectos diferentes.
