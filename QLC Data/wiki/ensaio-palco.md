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

Em QLC Data, rode `node verificacao/direcao-palco.cjs` para medir as 90 combinações do motor ativo. O CSV arquivado e os números abaixo são históricos. Paleta 0 é Original. As demais seguem os números da mesa. São 201 amostras a cada 80 ms por combinação, em velocidade Normal, incluindo a acomodação da roda. Cada dimensão é normalizada pelo maior resultado da bateria. O índice pondera contraste entre aparelhos (25%), deslocamento relativo de Pan/Tilt (25%), variação luminosa (15%), contraste RGB (15%), distribuição por setores (10%) e crescimento conjunto (10%). O brilho é uma aproximação pelo dimmer e canais RGBW. O índice não mede lux, brilho percebido nem segurança dos fachos.

A série Original dá 76,02 para Rupture, 68,69 para Ignition, 63,61 para Echo e 69,85 para Kaleido. A geometria e o contraste de Kaleido podem competir com Echo. Gravity também supera Pendulum nessa métrica, e Sanctum sustenta mais contraste espacial do que Ember. Compare esses pares ao vivo. Para comparar a agitação luminosa da grade atual, use `node verificacao/impacto.cjs`. Ele mede a variação temporal de dimmer e branco nas nove paletas, em Normal e em nove andamentos do TAP. Os dois testes medem aspectos diferentes.

## Sábado • roteiro A/B

Responsável __________  Data __________  Observador no fundo __________

Faça o ensaio com o salão vazio, sem fumaça e com uma pessoa responsável pelos comandos. Salve uma cópia da pasta atual e das configurações web antes de começar. Use somente uma instância do QLC+. Abra primeiro a versão 00, confira o patch, a interface de saída e o universo. Na versão 08 confirme a mesma configuração antes de operar. Comece com intensidade baixa. Não use o botão Todos 100% para este ensaio. Interrompa diante de incidência sobre pessoas, desconforto ou perda de controle.

Fixe o celular, a exposição, o balanço de branco e as luzes ambiente. Marque um lugar central e um lateral. Grave 20 s por cena com a mesma intensidade e velocidade. Registre primeiro a 00 e depois a 08. Use as intermediárias para localizar diferenças.

- [ ] 01 • Conferir rosto e projeção em Rupture, Ember e Sanctum. Reprovar se perder leitura facial ou se o branco ocultar as cores.
- [ ] 02 • Distinguir o vermelho de Ignition, o magenta de Echo, os setores ouro e turquesa de Kaleido e o verde de Pendulum do fundo do salão.
- [ ] 03 • Em Gravity, percorrer Original e as oito paletas. Repetir em Rupture e Sanctum. Marcar pares confundidos e observar as rodas durante a troca.
- [ ] 04 • Medir palco e estruturas. Confirmar a projeção no chão, o limite das primeiras cadeiras e a ordem 04–01 de COBs e painéis. Só aprovar após conferir o feixe completo.
- [ ] 05 • Conferir os quatro MOVEs em Frente do Altar e Teto. Verificar convergências, movimentos em pares e abertura dos prismas em todos os estados. Não editar memórias durante a comparação.
- [ ] 06 • Tocar os dez estados em ordem. Observar a ruptura coletiva, a frente de fogo, os três ecos, os pares de Kaleido, o balanço de Pendulum, o centro de Gravity, as gotas de Rain, a divisão quente/fria de Horizon, as brasas e a coroa de Sanctum.
- [ ] 07 • Pedir a dois operadores que ordenem Echo/Kaleido, Pendulum/Gravity e Ember/Sanctum sem ver os nomes. Registrar diferenças de percepção, sem forçar a nota do software.
- [ ] 08 • Partir de uma cena de Culto. Trocar Rupture → Sanctum → Ignition durante a transição. Conferir TAP, Estático, Normal, intensidade e Parar efeitos. Confirmar retorno à cena estática, sem pisca residual. Repetir em operação prolongada.

## Retorno

Cada pasta numerada contém o pacote completo da mesa e os arquivos web correspondentes. Feche a versão em teste com o sistema em condição segura. Extraia o pacote da etapa desejada em uma pasta nova mantendo a estrutura de texturas. Para voltar também a interface web, reinstale a pasta controle-web daquela etapa pelo procedimento em CONFIGURACAO.md e recarregue os navegadores. Confira a saída e a cena inicial. A etapa 00 corresponde a c159d55. As etapas 06 a 08 têm a mesma programação. As últimas duas acrescentam testes e documentação. Não sobrescreva a cópia da igreja com edições feitas durante o ensaio.
