# Ressonância

## Segunda coleção · guia para o louvor

**Ensaio da segunda coleção.** A mesa e a web exibem somente os dez botões de Rupture a Sanctum. A primeira coluna da tabela indica a referência da coleção anterior. O simulador mantém as vinte opções para comparação. Escolha **Original** para ouvir a música e comparar as composições sem recoloração. A porcentagem identifica a agitação. A velocidade e a intensidade geral continuam independentes. **Parar efeitos** devolve a cena estática. [Abrir a simulação local](simulacao/index.html).

**Prévia sem DMX.** O [palco virtual](simulacao/index.html) abre pausado em Rupture. **Iniciar** mantém a seleção em execução. **Sequência · 10 s** percorre a coleção em ciclo, a partir da seleção atual. Tocar em uma miniatura encerra a sequência e mantém a escolha. Para comparar, alterne entre **Novas** e **Anteriores** na mesma posição da grade. Há pulsos de luz. Com a reprodução pausada, **+0,5 s** avança por etapas. O desenho do palco é ilustrativo e o tempo de dez segundos vale só para a prévia.

| Referência | Nova opção | Energia | Motivo em Normal | Tap | O que observar |
|---|---|---|---|---|---|
| Supernova | Rupture | 100% | 2 s | 4 tempos | A linha se divide em oito fragmentos rubi e violeta. O leque dos MOVEs se desfaz em trajetórias independentes e volta ao eixo. |
| Voltage | Ignition | 90% | 2,6 s | 4 | O vermelho se abre em âmbar. Cada facho ganha brilho após o anterior, com pico de 100% e base de 17% antes do geral. |
| Pulse | Echo | 82% | 2 s | 4 | Um ataque rosa e azul atravessa quatro setores. A resposta perde força e a direção muda com a frase. |
| Prisma | Kaleido | 76% | 3,2 s | 8 | Ouro e turquesa em reflexos espelhados. Os externos em âmbar se opõem aos internos brancos. Prisma giratório em 128 e foco em 127, sem troca de gobo. |
| Vortex | Pendulum | 65% | 2,7 s | 8 | Quatro pêndulos percorrem grupos de quatro PARs em verde e azul. A diferença de 4% entre frequências vizinhas desfaz e recompõe o alinhamento. |
| Tidal | Gravity | 50% | 4 s | 8 | Duas faixas índigo e violeta convergem. O branco marca a suspensão central e os fachos voltam às laterais. |
| Aurora | Rain | 40% | 3 s | 4 | Gotas azuis com caudas ciano, reflexos brancos nos painéis e pequenas quedas em Tilt. |
| Eden | Horizon | 32% | 6 s | 16 | Uma borda clara viaja entre azul e âmbar. Externos azuis no Teto, internos âmbar na Frente do Altar. |
| Nebula | Ember | 25% | 4 s | 8 | Brasas em ritmos independentes. COBs quentes, fachos externos âmbar e acentos pequenos nos painéis. |
| Glory | Sanctum | 10% | 6 s | 16 | Branco perolado sobre um fundo de tons frios e quentes. Os quatro fachos brancos abrem arcos em Pan no Teto. |

As posições de referência são **Frente do Altar** em Rupture até Rain e em Ember, **Teto** em Sanctum e ambas em Horizon. As trajetórias partem das memórias individuais e respeitam a margem disponível em cada eixo. A foto orientou a composição, com os MOVEs 01/02 de um lado e 03/04 do outro. A prévia é ilustrativa, sem escala física.

**Primeiro ensaio sem público.** Comece com intensidade reduzida, em Normal. Compare Gravity e Horizon para conferir o centro da fileira e a altura dos externos. Veja se os fachos atingem o telão, rostos ou a plateia, especialmente durante as trocas. Teste Pendulum, Kaleido e Rupture apenas depois dessa conferência. Os painéis usam luz contínua e acentos pelo dimmer. Ainda há pulsações luminosas. Confira o conforto visual, reduza a intensidade ou troque de estado se necessário.


## Etapa 07 · balanço e ensaio

[Apresentação dos resultados e roteiro presencial (PDF)](resultados.pdf)

Ajustamos a média do dimmer frontal em Supernova, Voltage, Prisma e Vortex, conservando o contraste da etapa 06. As oito paletas distribuem tons diferentes ao longo da fileira. A onda de cor acompanha a velocidade da luz e para em Estático. O branco dedicado entra nas cristas de cada ressonância. Nas mais suaves, o destaque é gradual e tem pico menor. Os painéis de Eden, Nebula e Glory sustentam a cor da paleta. Para manter o fundo branco dessas três composições, escolha **Original**. O PDF registra a etapa anterior a esse ajuste.

Para reproduzir a comparação, execute `node verificacao/comparar-artistica.cjs` em `QLC Data` com o histórico Git disponível. A saída traz os motores de 26a3f7a e da versão de trabalho com as mesmas memórias atuais, em Normal, sem Tap, usando as cores nativas. São 3.000 quadros por estado em passos de 40 ms, em regime contínuo. Os gráficos mostram comandos DMX. A avaliação de brilho, sincronismo físico e conforto depende do ensaio no local.

Use **Parar efeitos** para voltar à iluminação estática anterior em 2,6 s.

## Como trocar as cores

Na mesa, use a faixa de botões entre os estados e as velocidades. O número no indicador **Paleta** identifica a opção escolhida. Na web, abra **Paleta** perto de **Parar efeitos** para comparar cinco tons de cada opção. A luz só muda ao escolher uma paleta. A escolha vale para todos os operadores conectados. Atualize o projeto e [instale o painel web da mesma versão](../controle-web/CONFIGURACAO.md).

1. Escolha uma ressonância. A mesa inicia com **0 Original**, que conserva as cores próprias de cada estado.
2. Experimente outra paleta durante a música. A cor muda em 1,4 s. O andamento, a posição, o movimento e o ajuste de intensidade continuam. A troca pode ser interrompida por outra seleção. Os MOVEs reduzem o feixe se precisarem mudar a roda.
3. Troque de ressonância ou pressione **Parar efeitos**. A seleção fica guardada até outra escolha ou reinício do motor. Com a ressonância parada, selecionar uma paleta apenas prepara a próxima entrada. As cenas de Culto permanecem independentes.

[Console desktop](../wiki/imagens/paletas/desktop.png) · [Painel web](../wiki/imagens/paletas/web.png) · [Celular](../wiki/imagens/paletas/celular.png)

## Curvas de luz · etapa 03

Em **Ressonância**, a intensidade entra e sai com uma curva própria de cada família. A duração das trocas, o Tap e as velocidades continuam iguais. O controle geral continua direto. As cenas nativas de Culto mantêm os fades já validados.

Exemplo de uma subida de dimmer de 0 a 255, com o tempo expresso em porcentagem do fade. Os números são valores DMX calculados, sem medição de iluminância.

| Família | Expoente | 10% | 25% | 50% | 75% | 90% |
|---|---:|---:|---:|---:|---:|---:|
| Curva anterior | 1 | 7 | 40 | 128 | 215 | 248 |
| PAR | 1,18 | 4 | 29 | 113 | 209 | 247 |
| COB | 1,04 | 6 | 37 | 124 | 214 | 248 |
| Painel estrobo | 1,26 | 3 | 25 | 106 | 206 | 246 |
| MOVE | 1,22 | 3 | 26 | 109 | 207 | 246 |

Em `curvas.js`, a interpolação do dimmer aplica a curva S entre os níveis elevados a 1/γ e reconverte o resultado com γ. Os coeficientes são iniciais. A mistura RGBW dos PARs usa um progresso comum para preservar as proporções das primárias. Os COBs mantêm os pares quente e frio. Os painéis mantêm RGB pleno quando o branco está ativo. Pan e Tilt aceleram e freiam suavemente, com a mesma velocidade máxima normalizada da curva anterior. As trocas protegidas de óptica mantêm a janela de feixe fechado.

Execute `node verificacao/validar-curvas.cjs` a partir de `QLC Data`. Para validar na igreja, comece com o geral baixo. Observe a entrada dos PARs perto do escuro, os rostos sob os COBs e os picos nos painéis. Alterne Supernova e Glory nos dois sentidos, interrompa uma troca com outra e confira se a roda dos MOVEs termina de girar antes de o feixe reaparecer. Teste também Parar e o retorno ao Louvor.

## Composição espacial · etapa 04

Os 16 PARs continuam em uma única linha e marcam o tempo. Os quatro COBs sustentam a luz frontal nos intervalos. Os quatro painéis respondem em momentos diferentes do mesmo ciclo, com CH6 em zero. O Tap mantém as proporções da frase. A distribuição considera a numeração dos aparelhos. Confira presencialmente se 01 a 04 seguem a ordem visual esperada.

| Estado | O que observar nos painéis em relação aos PARs |
|---|---|
| Supernova | A expansão chega aos extremos depois do centro. |
| Voltage | 02 e 04 respondem mais cedo que 01 e 03 em seus respectivos lados. |
| Pulse | 02 e 04 mantêm o contratempo original. 01 e 03 prolongam a resposta. |
| Prisma | O centro abre primeiro e os extremos completam o leque. |
| Vortex | A onda dos painéis é mais compacta que a dos COBs. |
| Tidal | A crista dos PARs passa primeiro e os painéis formam uma segunda onda. |
| Aurora | A camada dos painéis atrasa mais a cada aparelho de 01 a 04. Nos COBs, a ordem dos atrasos é inversa. |
| Eden | O par central responde antes dos extremos na camada de branco. |
| Nebula | Os atrasos se intercalam entre aparelhos vizinhos. |
| Glory | O branco aparece em camadas suaves, com maior atraso nos extremos. |

Para ensaiar, use **Original** e **Normal** com o geral baixo. Compare Supernova, Tidal e Glory. Observe a estabilidade nos rostos e a separação das ondas. Experimente entrar e sair do Tap em Tidal. Se as duas ondas estiverem em oposição, a variação do painel diminui no meio da mistura de 0,7 s e retorna ao completar a troca.

Os valores de `resonanceLayers` em `estados.js` são frações do ciclo. O fator `depth` comprime a variação do dimmer dos COBs em torno de `base`. A sustentação pode aumentar a luminosidade média. Execute `node verificacao/validar-camadas.cjs` em `QLC Data` para comparar os quadros com e sem essa composição.

## Coreografias dos MOVEs · etapa 05

A numeração segue a vista da plateia. Os externos são 01 e 04, os internos são 02 e 03. Os desenhos partem das memórias de cada aparelho. O espelhamento é relativo a cada foco. A margem de cada eixo continua limitando a excursão.

| Estado | Desenho a observar |
|---|---|
| Supernova | Os pares abrem em sentidos opostos e viajam com meio percurso de intervalo. Na seção extra, os internos sustentam a frente e os externos vão às Laterais e voltam. |
| Voltage | Diagonais alternadas com uma pequena curva antes da troca para Laterais Cruzadas. |
| Pulse | Os pares abrem em oposição. O par interno tem mais movimento vertical. |
| Prisma | Leque de diagonais retas em dois tamanhos, com Pan espelhado. |
| Vortex | Elipses em sentidos opostos que se achatam e voltam a abrir. |
| Tidal | Onda de 01 a 04 com crista arredondada e uma segunda ondulação vertical. |
| Aurora | Cortina que estreita e alarga antes da viagem ao Teto. |
| Eden | Os externos desenham um arco horizontal no Teto. Os internos fazem órbitas estreitas na frente. |
| Nebula | Pequenas curvas defasadas, com dois ritmos sobrepostos no Tilt. |
| Glory | Os externos iniciam a abertura. Os internos respondem um quarto de ciclo depois, com 45% da amplitude nominal. |

Em **Original**, **Normal** e com intensidade geral baixa, observe pelo menos 35 segundos de Supernova após a entrada. Confira o revezamento e a volta extra dos externos. Compare Prisma e Vortex e termine com Glory. Na calibração atual, o Teto está no limite vertical e o desenho ocorre pelo Pan. Verifique no local a direção dos feixes, a acomodação mecânica antes da reabertura e a incidência sobre o público. O teste em software verifica os comandos enviados.

**Teste de regressão.** Em `QLC Data`, execute `node verificacao/simular-ressonancias.cjs` e `node verificacao/validar-formacoes.cjs` para testar os limites, as variações e as trocas interrompidas. Para medir a saída, abra uma cópia descartável criada por `wiki/preparar-teste-loopback.py` com Art-Net exclusivamente local e servidor web ativo. Rode `node verificacao/validar-rotas-artnet.cjs COPIA.qxw PORTA`. O ensaio chama as dez posições manuais em sequência, confere Pan e Tilt nos cinco quadros finais de cada chamada, verifica os demais canais e depois observa 72 segundos da Supernova para conferir as trocas de óptica. As cenas manuais são exercitadas fora das ressonâncias. Nunca use o projeto de operação para este ensaio.

## Musicalidade · etapa 06

Os acentos acompanham o relógio da velocidade fixa ou o **Tap BPM**. Com o Tap, comece a marcar no primeiro tempo que quiser destacar. A mesa segue seus toques e não reconhece a estrutura da música. Pode trocar de ressonância no meio da música. Em **Estático**, a camada musical para junto com a coreografia.

| Ressonância | O que observar |
|---|---|
| Supernova | Os PARs reduzem luz e branco meio tempo antes da expansão. No terceiro tempo começa uma resposta menor das pontas para o centro. |
| Voltage | No Tap, o lado oposto devolve um acento entre batidas. A força dessa resposta alterna a cada volta. |
| Pulse | Pares e ímpares invertem a resposta nos tempos 2 e 4. |
| Prisma | As extremidades destacam o segundo tempo e o centro responde no quarto. |
| Vortex | Acentos percorrem a linha em rotações de dois tempos. |
| Tidal | Uma onda de branco retorna e se transforma em duas ondas que convergem. Os painéis continuam desenhando a crista original. |
| Aurora | Duas cortinas se sobrepõem. O branco cresce onde se encontram. |
| Eden | A onda de branco e a resposta dos painéis se alternam. |
| Nebula | Pequenas variações alternadas entre vizinhos deixam a luz difusa. |
| Glory | Dois movimentos coletivos de branco se sobrepõem à respiração de 16 tempos. |

Em `musicalidade.js`, a resposta se soma à composição antes da mistura entre os dois relógios e antes da aplicação das paletas. Os COBs respondem com pequenas variações de temperatura e mantêm a curva de intensidade anterior. Os painéis usam a luz contínua. Os MOVEs mantêm as trajetórias e a divisão de tempo protegida da etapa 05.

Para ensaiar na igreja, use **Original**, comece com o geral baixo e marque quatro toques a 120 BPM. Em Supernova, observe a preparação seguida da expansão a cada dois segundos. Troque para Voltage sem marcar novamente e confira a alternância dos lados. Compare Tidal e Glory durante a mesma música. Volte a **Normal** e confira a saída gradual do Tap.

Para testar em software, rode `node verificacao/validar-musicalidade.cjs` e `node verificacao/validar-tap.cjs` em `QLC Data`. Para medir os picos no QLC+ em cópia Art-Net exclusivamente local, rode `node verificacao/validar-ressonancia.cjs COPIA.qxw PORTA --artnet --batidas`.

## Estados e velocidade

Abra **Virtual Console → Ressonância** no QLC+ ou a aba **Ressonância** em `/operadores.html`. Os botões seguem a ordem de maior para menor agitação. A porcentagem no botão descreve o caráter da composição. Escolha a velocidade com um toque. O projeto abre em **Normal 100%**.

- **Estático 0%** desacelera até congelar os ciclos. Uma transição de cena em andamento termina normalmente. Toque em outra velocidade para retomar do ponto em que parou.
- **Suave 40%** e **Moderada 70%** reduzem a cadência da luz e do movimento.
- **Normal 100%** mantém a cadência original.
- **Intensa 130%** acelera os PARs, COBs e estrobos. Os MOVEs continuam no máximo a 100% da cadência original para preservar o tempo de deslocamento e troca de óptica.

As mudanças de velocidade levam cerca de 0,7 s. A seleção é compartilhada e permanece ao trocar de ressonância. Confira **Manual (%)** no console ou o botão destacado na web. **Intensidade Geral** continua independente. Atualize o QXW e o painel web juntos.

Na web, o botão escolhido recebe destaque e a barra superior informa a transição e mostra **Parar efeitos**. No QLC+, o indicador ao lado de cada botão mostra 0 (inativo), 1 (em transição) ou 2 (ativo). Mantenha `ressonancia/texturas/` junto ao QXW para exibir as texturas no desktop. Para a web, execute [o instalador do painel](../controle-web/CONFIGURACAO.md), que usa as mesmas artes embutidas no CSS. Ao editar os SVGs, rode `python "QLC Data/controle-web/incorporar-texturas.py"` para atualizar a versão web.

## Tap BPM

1. Em **Ressonância**, toque quatro vezes em **TAP BPM** no ritmo da música. Comece no primeiro tempo do compasso. Pode marcar antes de escolher uma coreografia ou enquanto ela toca.
2. Confira a leitura **BPM** ao lado do botão. O primeiro toque prepara a medição, o segundo já sincroniza e os seguintes refinam a estimativa. **Toques** conta até quatro. Na web, o botão acende no segundo toque válido. A indicação muda para **Sincronizado** ao confirmar os quatro toques.
3. Troque de ressonância à vontade. O andamento continua o mesmo. Se a banda mudar de ritmo ou as luzes saírem do tempo, volte a marcar de quatro a oito batidas regulares. Para marcar uma música nova, espere dois segundos antes de tocar novamente.
4. Para sair do Tap, escolha qualquer velocidade fixa. **Estático** pausa os ciclos, **Normal** recupera a velocidade original. **Parar efeitos** encerra a coreografia e mantém o andamento disponível para a próxima entrada.

O Tap mede de **45 a 200 BPM** e vale apenas para as vinte ressonâncias. O BPM no topo do QLC+ é independente. Com o Tap ativo, a leitura **Manual (%)** fica em zero. A intensidade geral continua disponível. O sistema abre em Normal 100%.

Um operador de cada vez deve marcar o ritmo. O desktop e os navegadores usam o mesmo relógio na mesa, inclusive após uma reconexão. Um toque isolado não muda a velocidade e a indicação de espera desaparece em cerca de 1,8 s. O painel não escuta o áudio. O Wi-Fi, o instante em que o QLC+ recebe cada comando e a regularidade da banda influenciam o resultado.

| Ressonância | Como acompanhar a música |
| --- | --- |
| Supernova | O branco parte do centro a cada quatro tempos. |
| Voltage | Os lados alternam a cada batida e completam o ciclo em duas. |
| Pulse | Chamada e resposta em contratempo dentro de quatro tempos. |
| Prisma | O foco central se recompõe em quatro tempos. |
| Vortex | A rotação principal ocupa oito tempos. |
| Tidal | A crista luminosa percorre o palco em quatro tempos. |
| Aurora, Eden e Nebula | A cortina, a luz de fundo ou a nuvem acompanha uma frase de oito tempos. |
| Glory | A respiração branca se distribui por dezesseis tempos. |

As luzes entram no ritmo e saem dele gradualmente em cerca de 0,7 s. As ondas dos MOVEs acompanham frases de quatro ou oito tempos, dobradas quando necessário para preservar a cadência mecânica de Normal. Os percursos longos e as trocas de óptica conservam sua sequência. A duração das transições entre estados independe do BPM.

## Variações automáticas dos MOVEs

Escolha a ressonância normalmente. Não é preciso acionar outro botão. A cada oito ondas dos MOVEs, duas mantêm o desenho original, duas introduzem a variação, duas a sustentam e duas trazem o desenho inicial de volta. O ciclo acompanha o andamento dos MOVEs, inclusive com Tap. Ao trocar de estado, o relógio continua. Em Estático, o desenho para junto com o restante da luz.

| Ressonância | O que observar |
| --- | --- |
| Supernova | Leque aberto e cruzado se alternam a cada bloco de oito ondas. |
| Voltage | Diagonais cruzadas passam de um aparelho ao seguinte. |
| Pulse | Pares internos e externos se cruzam com respostas verticais opostas. |
| Prisma | Leque com abertura maior nos extremos e alturas opostas por par. |
| Vortex | Órbitas em sentidos opostos com um quarto de volta de defasagem. |
| Tidal | Uma onda percorre os quatro fachos e muda de amplitude a cada crista. |
| Aurora | O centro sobe mais que as laterais na passagem da onda. |
| Eden | Os externos abrem no teto enquanto os internos ondulam na frente do altar. |
| Nebula | Pequenas órbitas se misturam à trajetória original. |
| Glory | Um leque discreto acompanha os fachos no teto. |

Em **Supernova, Voltage, Prisma e Aurora**, cada par alterna o desenho original e duas variações nas visitas ao segundo foco. Na primeira variação os externos recebem gobo com prisma giratório e os internos recebem prisma fixo com Uniforme. Na próxima, os papéis se invertem. Os pares podem chegar em momentos diferentes. A troca acontece com o dimmer fechado durante o deslocamento já previsto. Os outros seis estados mantêm sua óptica contínua.

Para ensaiar, deixe **Prisma** em Normal por cerca de 50 segundos, sem Tap, e observe os dois pares. Comece com brilho reduzido e sem público. Verifique o tempo de acomodação da roda e o alcance dos fachos antes de usar no culto. O [simulador](simulacao/index.html) ilustra a sequência e não mede a direção real do feixe.

## Como restaurar os botões

Feche o QLC+ e execute na pasta `QLC Data` do repositório.

```sh
python ressonancia/botoes.py todas
python gerar-pacote-operacao.py
```

Use `novas` no lugar de `todas` para voltar ao ensaio. O comando altera a grade da aba e a contagem de controles da auditoria. Os botões e indicadores anteriores ficam em `botoes-originais.xml`. A versão web atual acompanha a grade carregada pelo QLC+ ao recarregar a página.

## Primeira coleção

Os tempos abaixo são de um motivo principal com Velocidade a 100%. O relógio da versão anterior foi preservado. Os movimentos têm ciclos próprios de aproximadamente 1,54 a 2,12 s, e as trajetórias entre dois focos reservam tempo adicional para que o aparelho se desloque com o feixe apagado. Camadas com defasagens e períodos diferentes evoluem continuamente.

| Estado | Família · agitação | Motivo | Luz e movimento |
| --- | --- | --- | --- |
| **Supernova** | Explosiva · 100% | 2,51 s | Vermelho e violeta abrem do centro para fora. Os PARs sobem o branco em sequência, os COBs reforçam o pico e os estrobos respondem com acentos de painel inteiro. Os pares de MOVEs alternam entre Frente do Altar e Laterais com um intervalo entre os pares de 50% do percurso. Em uma seção extra, os internos sustentam a Frente do Altar enquanto os externos vão às Laterais e voltam. Depois a sequência conjunta recomeça. A pré-contração antecede a expansão. Na ida às Laterais o prisma passa aos internos. |
| **Voltage** | Explosiva · 90% | 2,31 s | Âmbar e azul alternam em cortes espaciais com rampas. O intervalo entre os lados varia ao longo da frase. Um lado inicia a descarga e o outro responde com um eco mais baixo. Os estrobos acentuam os lados em fases diferentes. MOVEs percorrem Frente do Altar e Laterais Cruzadas em tempos defasados. Prisma nos internos. |
| **Pulse** | Cinética · 83% | 4,00 s | Batimento em magenta e azul. PARs ímpares e pares se respondem com intervalo de 0,4 s. Os estrobos reforçam a resposta e os COBs sustentam a frente. Os pares de MOVEs abrem e fecham em oposição na Frente do Altar. |
| **Prisma** | Cinética · 76% | 2,70 s | Leques simétricos abrem em dourado e recompõem em azul. O branco se acumula no ponto em que as duas fases se encontram. MOVEs espelham o Pan e alternam Frente do Altar e Laterais. Prisma nos quatro, com gobo nas Laterais. A abertura dos pares ocorre em revezamento e o painel branco reforça a convergência. |
| **Vortex** | Cinética · 65% | 2,89 s | Verde e violeta formam uma sequência circular com órbitas opostas entre os pares. A luz percorre os grupos com uma cauda branca; o Tilt em quadratura com o Pan aproxima uma órbita na Frente do Altar. Prisma nos externos. |
| **Tidal** | Fluida · 50% | 2,89 s | Cristas brancas percorrem o azul e o ciano. Uma segunda onda de branco viaja em sentido oposto. Os MOVEs respondem em fases diferentes perto da Frente do Altar. |
| **Aurora** | Fluida · 40% | 3,09 s | Ciano e lavanda se misturam em camadas. Uma cortina de branco sobe enquanto outra desce; os COBs respondem com variação de temperatura. MOVEs revezam Frente do Altar e Teto com gobo e prisma no alto. |
| **Eden** | Fluida · 32% | 3,09 s | Verde-sálvia, mel e champanhe. COBs variam a temperatura sob pontos de branco nos PARs. MOVEs externos em âmbar no Teto e internos brancos na Frente do Altar. Painéis em luz contínua, dimmer de 16 a 28. |
| **Nebula** | Fluida · 25% | 2,89 s | Roxo e lavanda pouco saturados atrás de branco difuso. Ondas pequenas com defasagens individuais se sobrepõem à variação térmica dos COBs. MOVEs fazem microvariações na Frente do Altar. Os estrobos mantêm um branco difuso, com dimmer entre 14 e 24 em DMX. |
| **Glory** | Atmosférica · 10% | 3,28 s | Branco dedicado dos PARs e COBs sustenta a cena, com traços de âmbar e branco frio. Ondas pequenas e frequentes passam pelos aparelhos. Os MOVEs usam a memória Teto com microvariações de Pan e Tilt limitadas pela margem de cada eixo. O branco dos estrobos acompanha a respiração da cena, com dimmer entre 7 e 13 em DMX. |

Os MOVEs acendem a 100% com o GERAL no máximo. Em Supernova, os externos vermelhos dão lugar aos internos azuis durante o revezamento. Voltage alterna internos azuis e externos em âmbar. Pulse usa vermelho nos externos, Prisma e Eden usam âmbar nos externos e Tidal usa azul nos externos. Os demais fachos ficam brancos. As trocas de roda, gobo e prisma ocorrem com dimmer fechado. O gobo usa CH9 em 48, como em GOBO + PRISMA da mesa. Pan e Tilt usam as memórias atuais em 16 bits e se afastam delas em até ±10 pontos percentuais, reduzidos conforme o estado e os limites de cada aparelho. Nos trajetos maiores, o dimmer fecha antes do deslocamento e abre após a chegada. O prisma usa CH10 em 128 para giro ou 64 para prisma fixo. O foco CH11 fica em 127 nos dois casos. Os quatro estrobos participam de todos os estados em luz contínua. O dimmer faz os acentos ou sustenta o branco suave conforme a coreografia. Quando o branco dedicado deles sobe, RGB já está em 255 para iluminar o painel inteiro. A ordem dos efeitos acompanha a numeração dos aparelhos. Confirme a direção percebida no local.

Em **Supernova**, **Voltage**, **Pulse**, **Prisma** e **Vortex**, o branco dos PARs e estrobos fica concentrado nos acentos com rampas suaves. Entre pulsos, os COBs mantêm um branco de fundo mais baixo para dar espaço às cores.

### Evolução e focos

A 100% de velocidade, a amplitude evolui em cerca de 24,5 s e a terceira cor atravessa a cena em 26,4 s. Esses ciclos coexistem com o pulso rápido e os percursos intermediários. No Tap, os acentos seguem o andamento marcado e as camadas de cor continuam evoluindo em paralelo.

As únicas memórias de destino das coreografias são **Frente do Altar, Laterais, Laterais Cruzadas e Teto**. Igreja, Músicos, Fundo da Igreja e Corredor Central permanecem disponíveis manualmente e ficam fora das vinte coreografias. As posições que já estavam ativas no controle manual podem ser o ponto de partida da transição.

## Operação e transições

- A ressonância escolhida segue ativa continuamente. Chamar outra inicia uma transição a partir do último quadro composto, mesmo quando interrompe uma transição em andamento. O relógio segue entre estados; cada estado o interpreta com seus próprios períodos.
- A entrada inicial leva 2,8 s. Nas trocas, as cores entram em 440–840 ms. Os MOVEs usam 1,2 s em movimento contínuo e até 2,6 s na trajetória protegida. PARs e COBs sustentam a luz durante a mudança. MOVEs com o mesmo foco e a mesma óptica podem interpolar Pan/Tilt em 16 bits com o feixe aceso. Nas outras trocas, o feixe escurece para fazer a trajetória e a mudança de óptica. O RGB dos estrobos e seu branco dedicado usam uma curva contínua compatível com a regra de painel inteiro.
- **Intensidade Geral** compartilha o GERAL da aba **Culto**. Em 0% as luzes apagam e o estado continua. **Parar efeitos** retorna à iluminação estática anterior. **Blackout** corta a saída e encerra a Ressonância. Comandos manuais das outras abas retomam o controle. A fumaça continua em Outras Luzes.

## Manutenção e ensaio

O Universo 5 guarda o espelho dos controles manuais sem conexão física. A função 960 continua sendo a única a escrever os canais físicos das luzes que compõem a Ressonância. As vinte receitas compartilham o relógio e o intervalo de 40 ms. O motor escreve somente os canais alterados. As funções 961, 962, 974, 963, 964, 970, 971, 975, 972 e 973 continuam chamando a primeira coleção. As funções 1060–1069 chamam a segunda, de Rupture até Sanctum. O monitor usa 1–20 para estados ativos, 21 para a saída e 22–41 para entradas. Os dez novos indicadores usam os índices internos livres 266, 267, 176, 178, 182, 183, 184, 186, 187 e 245 do Universo 3. Atualize QXW, pasta de texturas e painel web juntos.

Para conferir 120 segundos de cada estado com as posições gravadas, execute `node "QLC Data/verificacao/simular-ressonancias.cjs"`. O teste valida destinos, limites, óptica, branco dedicado, canais de estrobo e continuidade dos fachos. Não mede a geometria ou a velocidade mecânica dos aparelhos.

O botão 2700 chama a função 981. A função 982 é um EFX sem aparelhos que guarda os pedidos de estado e andamento nos atributos 3 e 5. O atributo 6 guarda o instante do toque no relógio da mesa, e o atributo 4 informa o BPM ao monitor 2701. O contador 2702–2707 usa o índice 9 do banco interno 46. Não há novo universo nem pulsos de rede por batida. A função 960 ajusta uma reta aos últimos oito toques válidos, usa o BPM inteiro exibido e corrige a fase progressivamente.

O atributo 3 conserva a última solicitação. A primeira coleção mantém os códigos 1–10 com alternância de 16. A segunda usa 33–42 e 65–74 com alternância de 32. Os valores 0 e 16 devolvem o controle manual. O pedido 11 da função 965 continua reservado à parada interna de serviço. O botão **Parar efeitos** usa 377.

O atributo 1 da mesma função guarda a borda dos PARs. O seletor 899 e o indicador leem a última ordem dos botões 627–632. Assim, uma leitura intermediária do Loopback durante a mistura dos canais não pode recolocar uma borda que o operador já desligou. A abertura do projeto inicializa a borda desligada.

Após editar `colecao.js`, `musicalidade.js`, `curvas.js`, `estados.js`, `tap.js`, `paletas/compor.js`, `paletas/biblioteca.json` ou `motor.js`, execute

```text
python "QLC Data/ressonancia/atualizar-motor.py"
python "QLC Data/ressonancia/atualizar-motor.py" --verificar
node "QLC Data/verificacao/validar-tap.cjs"
```

Em uma cópia isolada, carregada no QLC+ sem saída física, execute o ensaio das 380 trocas e o teste do painel

```text
node "QLC Data/verificacao/validar-ressonancia.cjs" COPIA_LOOPBACK PORTA --colecao
node "QLC Data/verificacao/validar-ressonancia.cjs" COPIA_LOOPBACK PORTA --tap
node "QLC Data/verificacao/validar-ressonancia.cjs" COPIA_LOOPBACK PORTA --batidas
python "QLC Data/verificacao/validar-ressonancia-web.py" COPIA_LOOPBACK PORTA
```

Para testar quadro a quadro a volta para Louvor, use a [cópia com Art-Net local](../verificacao/README.md#tap-bpm-em-ressonância). O monitor WebSocket pode ler valores intermediários enquanto o QLC+ compõe os canais. Um valor isolado de zero nessa API precisa ser comparado com os quadros efetivamente transmitidos.

O ensaio no local deve verificar cobertura de fachos, trajetória real durante a entrada e os ciclos, resposta mecânica a ±10 pontos e a leitura das diferenças de intensidade no palco. A tag `ponto-de-regresso` aponta para a versão de operação anterior à primeira Ressonância.

## Desenvolvimento artístico

[Biblioteca, catálogo e receitas DMX](paletas/README.md).

## Direção ao vivo — troca entre estados

A linha de 16 PARs recebe a fase espacial de stagePhase em estados.js. Os painéis respondem com deslocamento de 0,42 ciclo, o COB varia a mistura quente/frio e o relógio dos feixes modula vales e respostas. As receitas de paletas/compor.js passam por dominante, secundária, transição, sombra e destaque. As posições calibradas e a óptica permanecem nas rotas anteriores.

| Estado | Leitura no palco | Luz em ms | Dispersão RGB anterior → nova |
|---|---|---:|---:|
| Supernova | Núcleo abre para as pontas | 440 | 53,6 → 80,8 |
| Voltage | Laterais em oposição | 460 | 56,6 → 76,3 |
| Pulse | Pares e ímpares respondem | 480 | 54,6 → 79,6 |
| Prisma | Faixas espelhadas em leque | 520 | 49,2 → 66,4 |
| Vortex | Giro com frente deformável | 560 | 54,4 → 64,5 |
| Tidal | Contracorrente sob a crista | 620 | 50,7 → 63,6 |
| Aurora | Cortinas sobrepostas | 680 | 50,2 → 63,4 |
| Eden | Simetria atravessada por reflexos | 720 | 45,4 → 58,5 |
| Nebula | Deriva difusa entre planos | 780 | 46,0 → 54,7 |
| Glory | Halo central sobre branco | 840 | 23,2 → 48,1 |

Em QLC Data, executar node verificacao/validar-direcao.cjs. A coluna mede a raiz da soma das variâncias RGB dos 16 PARs, média de 90 instantes e oito paletas, antes do dimmer. O ensaio anterior usou o script decodificado da função 960 antes da reformulação como argumento. A métrica não inclui branco, fotometria nem percepção humana.

stageFadeMs em motor.js controla a luz. Os MOVEs usam 1,2 s nas rotas compatíveis ou 2,32–2,56 s com proteção. O indicador acompanha a conclusão dos MOVEs. Primeira entrada 2,8 s, Parar efeitos 2,6 s. O ensaio isolado no QLC+ 5.2.2 recebeu 1.864 quadros Art-Net, intervalo máximo 50,5 ms, sem apagamento simultâneo dos três dimmers monitorados (PAR 01/02 e COB 01) nem violação dos limites coarse dos MOVEs, shutter, automático ou reset. Não mede o USB.

Na igreja, compare da plateia com brilho moderado e depois no nível usual. Use Supernova → Glory → Voltage para observar a leitura do primeiro tempo e a reabertura. Em Pulse confirme a separação de pares e ímpares. Em Tidal e Aurora confira a direção das ondas. Em Eden, Nebula e Glory confira rostos, branco e saturação. Repita com Tap e com uma troca antes do término da anterior. Registre paleta, estado, brilho e posição do observador.
