# Ressonância • vinte composições, dez na mesa

[Guia do operador](../wiki/15-ressonancias.md) · [Paletas](paletas/README.md) · [Eixos e tempo](ensaio-eixos.md) · [Arquitetura](../wiki/revisao-comandos.md)

## Segunda coleção · guia para o louvor

**Grade de operação.** A mesa e a web exibem somente os dez botões de Rupture a Sanctum. A primeira coluna da tabela indica a referência da coleção anterior. O simulador mantém as vinte opções para comparação. Escolha **Original** para ouvir a música e comparar as composições sem recoloração. A porcentagem identifica a agitação. A velocidade e a intensidade geral continuam independentes. **Parar efeitos** devolve a cena estática. [Abrir a simulação local](simulacao/index.html).

**Prévia sem DMX.** O [palco virtual](simulacao/index.html) abre pausado em Rupture. **Iniciar** mantém a seleção em execução. **Sequência · 10 s** percorre a coleção em ciclo, a partir da seleção atual. Tocar em uma miniatura encerra a sequência e mantém a escolha. Para comparar, alterne entre **Novas** e **Anteriores** na mesma posição da grade. Há pulsos de luz. Com a reprodução pausada, **+0,5 s** avança por etapas. O desenho do palco é ilustrativo e o tempo de dez segundos vale só para a prévia.

| Referência | Nova opção | Energia | Motivo em Normal | Tap | O que observar |
|---|---|---|---|---|---|
| Supernova | Rupture | 100% | 2 s | 4 tempos | A linha se divide em oito fragmentos rubi e violeta. O leque dos MOVEs se desfaz em trajetórias independentes e volta ao eixo. |
| Voltage | Ignition | 90% | 2,25 s | 4 | O vermelho abre em âmbar. Os fachos aceleram no ataque e respondem à segunda onda sem repetir o branco dos PARs. O dimmer de cada MOVE vai de 24% a 100% antes do geral. |
| Pulse | Echo | 82% | 2 s | 4 | Um ataque rosa e azul percorre os PARs em sequência. A resposta perde força e a direção muda com a frase. |
| Prisma | Kaleido | 76% | 3,2 s | 8 | Ouro e turquesa em reflexos espelhados. Os externos em âmbar se opõem aos internos brancos. Prisma giratório em 128 e foco em 127, sem troca de gobo. |
| Vortex | Pendulum | 65% | 2,7 s | 8 | Uma faixa lateral atravessa a fileira enquanto quatro pêndulos percorrem grupos de quatro PARs em verde e azul. A diferença de 4% entre frequências vizinhas desfaz e recompõe o alinhamento. |
| Tidal | Gravity | 50% | 4 s | 8 | Duas faixas índigo e violeta convergem. O branco marca a suspensão central e os fachos voltam às laterais. |
| Aurora | Rain | 40% | 3 s | 8 | Gotas azuis com caudas ciano, reflexos brancos nos painéis e pequenas quedas em Tilt. |
| Eden | Horizon | 32% | 6 s | 12 | Uma borda clara viaja entre azul e âmbar. Externos azuis no Teto, internos âmbar na Frente do Altar. |
| Nebula | Ember | 25% | 4 s | 8 | Brasas em ritmos independentes. COBs quentes, fachos externos âmbar e acentos pequenos nos painéis. |
| Glory | Sanctum | 10% | 6 s | 16 | Branco perolado sobre um fundo de tons frios e quentes. Os quatro fachos brancos abrem arcos em Pan no Teto. |

Rupture, Kaleido, Pendulum, Gravity e Ember partem da **Frente do Altar**. Em Ignition, Echo, Rain e Horizon, os MOVEs externos usam **Teto** e os internos usam **Frente do Altar**. Sanctum usa **Teto** nos quatro. As trajetórias partem das memórias individuais e respeitam a margem disponível em cada eixo.

Rupture alterna quebras entre pares. Ignition ganha velocidade na abertura e Echo reduz o curso de cada resposta. Em Gravity, a convergência atravessa um arco mais amplo. Em Horizon, o movimento lateral dos externos acompanha a luz. O verificador `validar-partituras.cjs` compara a soma dos deslocamentos de Pan e Tilt comandados ao longo de 96 segundos. A energia artística também depende de cor, contraste e distribuição espacial.

Com TAP, os MOVEs dessa grade acompanham a frase de cada partitura. O limite de velocidade usa a maior razão entre segundos e tempos da grade. Quando o andamento exige dobrar o número de tempos do movimento, a proteção se aplica às dez opções no mesmo limiar. Assim, a troca entre Ignition e Echo não inverte o ritmo do movimento por volta de 110 BPM. O TAP dos PARs segue independente dessa proteção.

### Escada de agitação

Rupture separa a segunda onda do primeiro ataque. Em Kaleido, o dimmer realça o centro de cada reflexo, mantendo o percurso da cor. Pendulum concentra o feixe de luz que atravessa a fileira de PARs. Em Horizon, duas ondas de luz por motivo percorrem a linha enquanto a mudança entre azul e âmbar continua lenta.

A faixa de dimmer dos PARs em `stageBalance` compensa o número de ataques e a largura de cada motivo. Os percentuais dos cartões indicam a intenção artística. Para conferir a ordem, rode `node verificacao/impacto.cjs` em QLC Data. O teste mede a variação RMS por quadro do dimmer e do branco efetivo nos 24 aparelhos fixos. Usa 40 s por composição com Expressão a 100%, sem acentos manuais, nas nove paletas em Normal e com TAP a 45, 75, 100, 110, 120, 141, 150, 180 e 200 BPM. A medida não inclui os eixos dos MOVEs nem estima o brilho percebido.

## Estados e velocidade

A ordem da grade é a mesma no desktop e na web. Rupture e Ignition são explosivas. Echo, Kaleido e Pendulum são cinéticas. Gravity, Rain, Horizon e Ember são fluidas. Sanctum é atmosférica. A forma de cada composição vem do comportamento dos grupos, da direção das ondas e do contraste. Energia baixa ainda admite atividade rápida.

**Normal 100%** preserva a cadência. **Suave 40%** e **Moderada 70%** reduzem o andamento. **Intensa 130%** acelera as camadas de luz, com teto de velocidade para os MOVEs. **Estático 0%** desacelera até congelar os ciclos. Uma transição em curso pode terminar. Retome com uma velocidade positiva. A mudança de velocidade usa 0,7 s. Diminuir o geral altera a saída de luz, mantendo o relógio.

## Tap BPM

1. Em **Ressonância**, toque quatro vezes em **TAP BPM** no ritmo da música. Comece no primeiro tempo do compasso. Pode marcar antes de escolher uma coreografia ou enquanto ela toca.
2. Confira a leitura **BPM** ao lado do botão. O primeiro toque prepara a medição, o segundo já sincroniza e os seguintes refinam a estimativa. **Toques** conta até quatro. Na web, o botão acende no segundo toque válido. A indicação muda para **Sincronizado** ao confirmar os quatro toques.
3. Troque de ressonância à vontade. O andamento continua o mesmo. Se a banda mudar de ritmo ou as luzes saírem do tempo, volte a marcar de quatro a oito batidas regulares. Para marcar uma música nova, espere dois segundos antes de tocar novamente.
4. Para sair do Tap, escolha qualquer velocidade fixa. **Estático** pausa os ciclos, **Normal** recupera a velocidade original. **Parar efeitos** encerra a coreografia e mantém o andamento disponível para a próxima entrada.

O Tap mede de **45 a 200 BPM** e vale apenas para as vinte ressonâncias. O BPM no topo do QLC+ é independente. Com o Tap ativo, a leitura **Manual (%)** fica em zero. A intensidade geral continua disponível. O sistema abre em Normal 100%.

Um operador de cada vez deve marcar o ritmo. O desktop e os navegadores usam o mesmo relógio na mesa, inclusive após uma reconexão. Um toque isolado não muda a velocidade e a indicação de espera desaparece em cerca de 1,8 s. O painel não escuta o áudio. O Wi-Fi, o instante em que o QLC+ recebe cada comando e a regularidade da banda influenciam o resultado.

## Primeira coleção

Os tempos abaixo são de um motivo principal com Velocidade a 100%. O relógio da versão anterior foi preservado. Os movimentos têm ciclos próprios de aproximadamente 1,54 a 2,12 s, e as trajetórias entre dois focos reservam tempo adicional para que o aparelho se desloque com o feixe apagado. Camadas com defasagens e períodos diferentes evoluem continuamente.

| Estado | Família · agitação | Motivo | Luz e movimento |
| --- | --- | --- | --- |
| **Supernova** | Explosiva · 100% | 2,51 s | Vermelho e violeta abrem do centro para fora. Os PARs sobem o branco em sequência, os COBs reforçam o pico e os estrobos respondem com acentos de painel inteiro. Os pares de MOVEs alternam entre Frente do Altar e Laterais com um intervalo entre os pares de 50% do percurso. Em uma seção extra, os internos sustentam a Frente do Altar enquanto os externos vão às Laterais e voltam. Depois a sequência conjunta recomeça. A pré-contração antecede a expansão. Na ida às Laterais o prisma passa aos internos. |
| **Voltage** | Explosiva · 90% | 2,31 s | Âmbar e azul alternam em cortes espaciais com rampas. O intervalo entre os lados varia ao longo da frase. Um lado inicia a descarga e o outro responde com um eco mais baixo. Os estrobos acentuam os lados em fases diferentes. MOVEs percorrem Frente do Altar e Laterais Cruzadas em tempos defasados. Prisma nos internos. |
| **Pulse** | Cinética · 83% | 4,00 s | Batimento em magenta e azul. PARs ímpares e pares se respondem com intervalo de 0,4 s. Os estrobos reforçam a resposta e os COBs sustentam a frente. Os pares de MOVEs abrem e fecham em oposição na Frente do Altar. |
| **Prisma** | Cinética · 76% | 2,70 s | Leques simétricos abrem em dourado e recompõem em azul. O branco se acumula no ponto em que as duas fases se encontram. MOVEs espelham o Pan e alternam Frente do Altar e Laterais. Prisma nos quatro, com gobo nas Laterais. A abertura dos pares ocorre em revezamento e o painel branco reforça a convergência. |
| **Vortex** | Cinética · 65% | 2,89 s | Verde e violeta formam uma sequência circular com órbitas opostas entre os pares. A luz percorre os grupos com uma cauda branca. o Tilt em quadratura com o Pan aproxima uma órbita na Frente do Altar. Prisma nos externos. |
| **Tidal** | Fluida · 50% | 2,89 s | Cristas brancas percorrem o azul e o ciano. Uma segunda onda de branco viaja em sentido oposto. Os MOVEs respondem em fases diferentes perto da Frente do Altar. |
| **Aurora** | Fluida · 40% | 3,09 s | Ciano e lavanda se misturam em camadas. Uma cortina de branco sobe enquanto outra desce. os COBs respondem com variação de temperatura. MOVEs revezam Frente do Altar e Teto com gobo e prisma no alto. |
| **Eden** | Fluida · 32% | 3,09 s | Verde-sálvia, mel e champanhe. COBs variam a temperatura sob pontos de branco nos PARs. MOVEs externos em âmbar no Teto e internos brancos na Frente do Altar. Painéis em luz contínua, dimmer de 16 a 28. |
| **Nebula** | Fluida · 25% | 2,89 s | Roxo e lavanda pouco saturados atrás de branco difuso. Ondas pequenas com defasagens individuais se sobrepõem à variação térmica dos COBs. MOVEs fazem microvariações na Frente do Altar. Os estrobos mantêm um branco difuso, com dimmer entre 14 e 24 em DMX. |
| **Glory** | Atmosférica · 10% | 3,28 s | Branco dedicado dos PARs e COBs sustenta a cena, com traços de âmbar e branco frio. Ondas pequenas e frequentes passam pelos aparelhos. Os MOVEs usam a memória Teto com microvariações de Pan e Tilt limitadas pela margem de cada eixo. O branco dos estrobos acompanha a respiração da cena, com dimmer entre 7 e 13 em DMX. |

## Transições e controles persistentes

O operador escolhe uma base em Culto e pode trocar de ressonância durante a música. O motor guarda a última composição, usa esse quadro como origem da nova transição e mantém o andamento. Apenas uma composição final dirige os 28 aparelhos de luz. As duas máquinas de fumaça não entram na composição. O ciclo continua até outro estado ou uma ação de saída. Repetir o mesmo pedido durante o estado ativo não inicia outra instância.

Na troca entre composições, o destino define a direção da luz e a diferença de energia determina quanto cada plano se antecipa. De Sanctum para Rupture, o centro e os painéis chegam primeiro. No caminho inverso, as extremidades se recolhem e o centro sustenta a passagem. Echo percorre a fileira, Kaleido alterna setores e Rain distribui as entradas por aparelho.

**Suave** deixa esse desenho mais evidente. **Direta** reduz a defasagem. **Imersiva** e **Expansiva** preservam o sentido escolhido. **Suspensa** mantém o intervalo de repouso. A distribuição altera somente a progressão dos 24 aparelhos de luz. Os MOVEs mantêm relógio e proteção independentes. A primeira entrada e a devolução ao Culto conservam suas curvas.

| Ação | Tratamento temporal |
|---|---|
| Primeira entrada na composição | 2,8 s a partir da base. O monitor de intervenção manual tem janela inicial de 2,3 s. |
| Mudança entre desenhos em Suave | A luz reage em 440, 460, 480, 520, 560, 620, 660, 710, 780 ou 840 ms, na ordem da segunda coleção. |
| Viagem entre desenhos compatíveis | 1,2 s se âncoras e prisma coincidirem, sem alternância nem transição em andamento. |
| Demais viagens | Proteção de 2,32 s mais até 0,28 s conforme o contraste do destino. Controle específico de dimmer, roda, posição e prisma. |
| Troca de paleta | 1,4 s. A roda física tem sua própria proteção. |
| Parar efeitos ou retorno à base | Devolução em 2,6 s. A função de serviço 965, interna, tem seu próprio caminho de 1,9 s. O botão de operação é o 377. |

O indicador nativo lê 0 inativo, 1 transição e 2 ativo. A web lê o estado codificado e o progresso. O sinal alterna dois valores equivalentes a cada 400 ms para evidenciar atualização. O estado não muda por essa alternância. Em Blackout, a ressonância continua no andamento atual com os dimmers zerados. Ao liberar, a luz volta na fase atual. Use Parar efeitos para encerrar a composição.

## Onde alterar cada parte

A sequência em [integracao.py](integracao.py) é o contrato de montagem da função 960. O [gerador](atualizar-motor.py) acrescenta dados de paleta, fixtures, posições de precisão e funções internas a partir do projeto e de metadados. A ordem de avaliação é relevante.

| Fonte | Responsabilidade |
|---|---|
| [config.js](config.js) | Cadência, janelas de transição, contraste, gama, níveis de velocidade, tempos dos seis momentos |
| [estados.js](estados.js) | Composições originais, cálculos comuns e trajetórias por família |
| [colecao.js](colecao.js) | Composições de Rupture a Sanctum. Cada chamada de `addScore` inscreve também camadas, frase, contraste, duração e acentos. |
| [curvas.js](curvas.js) e [musicalidade.js](musicalidade.js) | Resposta de nível por grupo e relação entre fases, acentos e posições |
| [tap.js](tap.js) | Leitura da batida, frase, estimativa e correção de fase |
| [paletas/compor.js](paletas/compor.js) | Mistura independente da cor, do branco, da temperatura e da roda |
| [telemetria.js](telemetria.js) | Janela do desempenho e envio para os canais internos 207–212 |
| [motor.js](motor.js) | Leitura, arbitragem, transição, composição por instante e escrita das mudanças |

O roteador 643 inicia 960. A cada ciclo, o motor compara leituras consecutivas do U5 e confirma quedas a zero que poderiam ser transitórias na mistura HTP. Aplica a restauração de nível de Todos 100%, lê modalidade, Tap e cena, arbitra a devolução, avança os relógios pelo tempo decorrido e publica diferenças. Uma mudança persistente da base pode disparar devolução. Os pedidos manuais explícitos já sinalizam a saída. Esses mecanismos impedem que a leitura dos pads se comporte como uma nova cena.

A [integração](integracao.json) transforma emissores e roteador. No EFX 982, o atributo 1 guarda a borda, o 2 a paleta, o 3 o estado, o 4 o BPM, o 5 o pedido de andamento e o 6 a referência temporal do toque. As mudanças de estado usam pulsos que distinguem pedidos consecutivos. Valores 0/16 devolvem à base, 11 é a parada interna na série antiga e 33–42 ou 65–74 selecionam a coleção nova. Preserve a separação dos intervalos. Os dez indicadores novos usam U3 em 267, 268, 177, 179, 183, 184, 185, 187, 188 e 246, respectivamente. Os antigos usam 257 a 266.

## Como restaurar os botões

A grade vigente usa `novas`, dez botões. A opção `todas` reúne os vinte intercalando as duas coleções. O recurso troca botões e indicadores no QXW e ajusta a contagem usada na auditoria. As fontes e posições são compartilhadas. A operação só precisa deste procedimento se o responsável pedir mudança na grade.

Em uma cópia controlada, com o QLC+ fechado e após os cuidados de [manutenção](../wiki/tecnico/04-validacao-manutencao.md), execute em `QLC Data` uma das alternativas.

```sh
python ressonancia/botoes.py todas
```

Para restabelecer a grade de dez, use `python ressonancia/botoes.py novas`. Confira o diff de `botoes-originais.xml`, da página 2600 e dos metadados. Siga a [geração e auditoria](../verificacao/README.md) antes de distribuir a revisão. Recarregue o painel web com o QXW correspondente.

**Registro histórico** — o [relatório artístico em PDF](resultados.pdf) cobre uma etapa da primeira coleção. Para estudar as vinte composições da revisão vigente, abra a prévia local. O [histórico da direção artística](https://github.com/Isaque04-Chaves/Church-Lighting-IEVVA/blob/752291a/QLC%20Data/ressonancia/README.md) conserva a evolução por etapas e as comparações daquela revisão.

## Performance na segunda coleção

[Simulador Performance offline](simulacao/performance.html) · Teste Impacto com o geral baixo. As oito bases são capturas estáticas do QLC+ 5.2.2 em Loopback. O gerador atualiza o motor e as texturas das duas prévias.

[Operação e tempos dos controles](../controle-web/README.md#performance). O EFX 1100 sem aparelhos guarda o pedido de retorno (atributo 1), Expressão (atributo 2), comando de acento (3), Impacto paralelo (4) e estilo de transição (5). Os scripts 1101–1121, 1122–1125 (toques curtos), 1126–1130 e 1131–1136 (pressão, soltura e renovação), 1137–1140 (Impacto paralelo) e 1141–1150 (retorno por destino) são gerados com a função 960. O tempo de expressão de 0 a 100% é de aproximadamente 625 ms. A distribuição básica de 96 s segue o relógio da luz. Ignition, Echo e Rain usam Teto nos extremos e Frente do Altar no centro. Confira essas memórias antes do uso ao vivo.

### Retorno na sessão da mesa

[Memória](memoria.js) guarda a última composição da grade ao sair dela. O pedido é consumido uma vez e precisa corresponder à ressonância anterior. Blackout, parada e trocas simultâneas têm prioridade. A retomada passa pela mesma viagem protegida de uma troca manual. A memória se perde ao reiniciar o motor.

No banco 45, U3 canal 247 de visor publica `1 + expressão/5 + 21 × estilo`. O zero reserva uma leitura indisponível. O canal 248 publica `1 + 9 × posição na grade + paleta`, com posição e paleta iniciadas em zero. Sem composição anterior, publica 0. A web lê esses bytes sem escrever neles. Os indicadores de seleção e Sanctum continuam em 237–246.

### Evolução orgânica

Na segunda coleção, **Expressão** também regula a profundidade da variação. Em 0% a camada adicional fica desativada. Em 100% cada composição atinge seu próprio limite. Para comparar, escolha a mesma ressonância por pelo menos um minuto, em Normal, sem ativar a sequência de 10 segundos. Repita com a mesma paleta e Expressão em 25%, 50% e 100%.

| Composição | Cor e espaço |
|---|---|
| Rupture | Frentes de largura variável entre centro e laterais, com abertura alternada dos pares. |
| Ignition | Ondas cromáticas sobrepostas e leque em contraponto. |
| Echo | Respostas de cor com distância variável e defasagem entre feixes. |
| Kaleido | Passagem contínua entre padrões de dois, quatro e oito setores e tesouras espelhadas. |
| Pendulum | Faixa oscilante e balanço com amplitudes distintas entre pares. |
| Gravity | Núcleo cromático móvel, concentração e dispersão dos fachos. |
| Rain | Gotas determinísticas com densidade variável e trajetórias desencontradas. |
| Horizon | Horizonte de largura variável e abertura lenta das laterais. |
| Ember | Ondas curtas de calor entre vizinhos e pequenos deslocamentos dos pares. |
| Sanctum | Arco lento com repouso dos feixes no Teto em Expressão máxima. |

O motor 960 calcula as curvas de 7, 13, 19, 23 e 37 segundos uma vez por quadro, com escala temporal própria de cada composição. Os motivos rápidos continuam seguindo o TAP. Estático congela a evolução após a desaceleração. Os acentos continuam sobrepostos à composição. O campo de cor atua na receita original e nas oito paletas. A densidade reduz a participação dos painéis em momentos alternados, sem alterar o dimmer dos PARs, o Master ou as memórias dos MOVEs.

#### Planos e repouso

Os painéis avançam quando os feixes recuam em pares. Na última volta do arco, o branco e a cor dos PARs assentam em um desenho da própria paleta. Painéis e feixes recuam sem apagar. Os dimmers dos PARs, os COBs, as posições e as rodas continuam na partitura. Os acentos manuais e a proteção de Ministração mantêm prioridade.

Em Normal, a primeira volta de repouso de Rupture começa aos 18 s e termina aos 20 s. Em Sanctum vai dos 42 aos 48 s. Selecionar outra composição reinicia a contagem do repouso sem zerar a fase dos movimentos ou o TAP. A contagem usa a velocidade da luz. Em Estático ela congela. Em Expressão 0% esse desenho fica desativado.

Para conferir, rode `node verificacao/validar-profundidade.cjs`. O teste compara o mesmo instante com e sem a camada, incluindo a entrada, o repouso e a retomada. A variação medida é a soma das diferenças absolutas de RGBW dos PARs, dimmer e RGBW dos painéis e dimmer dos MOVEs entre quadros. Não é uma medida de luminosidade no salão.

Teste local sem saída com `node verificacao/validar-performance.cjs` e `node verificacao/validar-evolucao.cjs` a partir de QLC Data. O segundo percorre quatro minutos por composição em passos de 40 ms. O gerador do projeto inclui as duas prévias 2D. Regenere também o [Salão 3D](sala3d/README.md) a partir do HTML Performance atualizado.

Os quatro acentos seguem o desenho espacial de cada uma das dez ressonâncias. Impacto diferencia a cauda branca, Expansão molda a frente, Suspensão escolhe as regiões de repouso e Crescendo escalona a chegada ao clímax. O TAP segue independente.
