# Ressonância

Abra **Virtual Console → Ressonância** no QLC+ ou a aba **Ressonância** em `/operadores.html`. Os botões seguem a ordem de maior para menor agitação. A porcentagem no botão descreve o caráter da composição. A barra **Velocidade** controla a cadência em todos os estados e em 0% pausa os ciclos.

Na web, o botão escolhido recebe destaque e a barra superior informa a transição e mostra **Parar**. No QLC+, o indicador ao lado de cada botão mostra 0 (inativo), 1 (em transição) ou 2 (ativo). Mantenha `ressonancia/texturas/` junto ao QXW para exibir as texturas no desktop. Para a web, execute [o instalador do painel](../controle-web/CONFIGURACAO.md), que usa as mesmas artes embutidas no CSS. Ao editar os SVGs, rode `python "QLC Data/controle-web/incorporar-texturas.py"` para atualizar a versão web.

## Oito coreografias

Os tempos abaixo são de um motivo principal com Velocidade a 100%. O relógio da versão anterior foi preservado. Os movimentos têm ciclos próprios de aproximadamente 1,54 a 2,12 s, e as trajetórias entre dois focos reservam tempo adicional para que o aparelho se desloque com o feixe apagado. Camadas com defasagens e períodos diferentes evoluem continuamente.

| Estado | Família · agitação | Motivo | Luz e movimento |
| --- | --- | --- | --- |
| **Supernova** | Explosiva · 100% | 2,51 s | Vermelho e violeta abrem do centro para fora. Os PARs sobem o branco em sequência, os COBs reforçam o pico e os estrobos respondem com acentos de painel inteiro. Os pares de MOVEs alternam entre Frente do Altar e Laterais com a defasagem original entre os pares. Em uma seção extra, os internos sustentam a Frente do Altar enquanto os externos vão às Laterais e voltam. Depois a sequência conjunta recomeça. Prisma nos externos. |
| **Voltage** | Explosiva · 90% | 2,31 s | Âmbar e azul alternam em cortes espaciais com rampas. Um lado inicia a descarga e o outro responde com um eco mais baixo. Os estrobos acentuam os lados em fases diferentes. MOVEs percorrem Frente do Altar e Laterais Cruzadas em tempos defasados. Prisma nos internos. |
| **Prisma** | Cinética · 76% | 2,70 s | Leques simétricos abrem em dourado e recompõem em azul. O branco se acumula no ponto em que as duas fases se encontram. MOVEs espelham o Pan e alternam Frente do Altar e Laterais. Prisma nos quatro. |
| **Vortex** | Cinética · 65% | 2,89 s | Verde e violeta formam uma sequência circular. A luz percorre os grupos com uma cauda branca; o Tilt em quadratura com o Pan aproxima uma órbita na Frente do Altar. Prisma nos externos. |
| **Tidal** | Fluida · 50% | 2,89 s | Cristas brancas percorrem o azul e o ciano. Uma segunda onda sustenta os vales luminosos. Os MOVEs respondem em fases diferentes perto da Frente do Altar. |
| **Aurora** | Fluida · 40% | 3,09 s | Ciano e lavanda se misturam em camadas. Uma cortina de branco sobe enquanto outra desce; os COBs respondem com variação de temperatura. MOVEs em ondas suaves na Frente do Altar. |
| **Nebula** | Fluida · 25% | 2,89 s | Roxo e lavanda pouco saturados atrás de branco difuso. Ondas de amplitudes reduzidas se sobrepõem. MOVEs fazem microvariações na Frente do Altar. Os estrobos mantêm um branco difuso, com dimmer entre 14 e 24 em DMX. |
| **Glory** | Atmosférica · 10% | 3,28 s | Branco dedicado dos PARs e COBs sustenta a cena, com traços de âmbar e branco frio. Ondas pequenas e frequentes passam pelos aparelhos. Os MOVEs usam a memória Teto com pequenas variações de Pan e Tilt fixo no ponto calibrado. O branco dos estrobos acompanha a respiração da cena, com dimmer entre 7 e 13 em DMX. |

Os MOVEs acendem a 100% com o GERAL no máximo. Supernova usa vermelho nos externos, Voltage usa azul nos internos, Prisma usa âmbar nos externos e Tidal usa azul nos externos. O outro par fica branco. Vortex, Aurora, Nebula e Glory usam branco nos quatro. A roda de cores só muda durante a transição protegida pelo dimmer. Pan e Tilt usam as memórias atuais em 16 bits e se afastam delas em até ±10 pontos percentuais, reduzidos conforme o estado e os limites de cada aparelho. Nos trajetos maiores, o dimmer fecha antes do deslocamento e abre após a chegada. Onde há prisma, o CH10 usa 128 e o foco CH11 usa 127. Os quatro estrobos participam de todos os estados em luz contínua. O dimmer faz os acentos ou sustenta o branco suave conforme a coreografia. Quando o branco dedicado deles sobe, RGB já está em 255 para iluminar o painel inteiro. A ordem dos efeitos acompanha a numeração dos aparelhos. Confirme a direção percebida no local.

Em **Supernova**, **Voltage**, **Prisma** e **Vortex**, o branco dos PARs e estrobos fica concentrado nos acentos com rampas suaves. Entre pulsos, os COBs mantêm um branco de fundo mais baixo para dar espaço às cores.

## Operação e transições

- A ressonância escolhida segue ativa continuamente. Chamar outra inicia uma transição a partir do último quadro composto, mesmo quando interrompe uma transição em andamento. O relógio segue entre estados; cada estado o interpreta com seus próprios períodos.
- As entradas e trocas levam de 2,8 a 3,43 s. PARs e COBs sustentam a luz durante a mudança. MOVEs com o mesmo foco e a mesma óptica podem interpolar Pan/Tilt em 16 bits com o feixe aceso. Nas outras trocas, o feixe escurece para fazer a trajetória e a mudança de óptica. O RGB dos estrobos e seu branco dedicado usam uma curva contínua compatível com a regra de painel inteiro.
- **Intensidade Geral** compartilha o GERAL da aba **Culto**. Em 0% as luzes apagam e o estado continua. **Parar** volta à luz de serviço com PARs brancos, COBs neutros, MOVEs e estrobos apagados. **Blackout** corta a saída e encerra a Ressonância. Comandos manuais das outras abas retomam o controle. A fumaça continua em Outras Luzes.

## Manutenção e ensaio

O Universo 5 guarda o espelho dos controles manuais sem conexão física. A função 960 continua sendo a única a escrever os canais físicos das luzes que compõem a Ressonância. As oito receitas compartilham o mesmo relógio, a entrada do operador e o intervalo de 40 ms; somente os canais que mudam são escritos. Os indicadores do desktop usam o banco interno 47 e são atualizados ao trocar de estado ou condição. As funções 961–964 e 970–973 solicitam os estados. A função 965 solicita a parada.

Após editar `estados.js` ou `motor.js`, execute:

```text
python "QLC Data/ressonancia/atualizar-motor.py"
python "QLC Data/ressonancia/atualizar-motor.py" --verificar
```

Em uma cópia isolada, carregada no QLC+ sem saída física, execute o ensaio das 56 trocas e o teste do painel:

```text
node "QLC Data/verificacao/validar-ressonancia.cjs" COPIA_LOOPBACK PORTA
python "QLC Data/verificacao/validar-ressonancia-web.py" COPIA_LOOPBACK PORTA
```

O ensaio no local deve verificar cobertura de fachos, trajetória real durante a entrada e os ciclos, resposta mecânica a ±10 pontos e a leitura das diferenças de intensidade no palco. A tag `ponto-de-regresso` aponta para a versão de operação anterior à primeira Ressonância.
