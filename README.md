# Iluminação cênica • IEVVA

Sistema de iluminação da Igreja Verbo da Vida para o culto presencial. A equipe prepara o ambiente, acompanha a banda e direciona os fachos pelo **QLC+ 5.2.2** no computador da igreja ou pelo navegador de um tablet ou celular na rede local.

**[Consulta rápida da mesa](QLC%20Data/wiki/11-console-nativa.md)** · **[Manual ilustrado em PDF](QLC%20Data/wiki/impressao/manual-voluntarios-ievva.pdf)** · **[Wiki completa](QLC%20Data/README.md)** · **[Suporte durante o culto](QLC%20Data/wiki/04-validacao-manutencao.md)**

![Painel web de Culto com Louvor selecionado e controles de intensidade](QLC%20Data/wiki/imagens/formacao/web-culto.png)

## Por onde começar

| Se você vai… | Use estes materiais |
|---|---|
| Operar pela primeira vez | [Preparação da mesa](QLC%20Data/wiki/01-preparacao.md) → [reconhecimento do palco](QLC%20Data/wiki/03-equipamentos-dmx.md) → [roteiro de um culto](QLC%20Data/wiki/10-operacao-revisada.md) |
| Treinar voluntários | [Aula de 45 minutos](QLC%20Data/wiki/08-console-avancada.md), [manual de 16 páginas](QLC%20Data/wiki/impressao/manual-voluntarios-ievva.pdf) e [folha A4 para a mesa](QLC%20Data/wiki/impressao/consulta-rapida-ievva.pdf) |
| Operar pelo celular ou tablet | [Guia ilustrado](QLC%20Data/wiki/13-interface-mobile-web.md) e [acesso à mesa web](QLC%20Data/controle-web/CONFIGURACAO.md) |
| Cuidar dos equipamentos | [Infraestrutura](QLC%20Data/wiki/tecnico/README.md), [endereços por aparelho](QLC%20Data/wiki/enderecos-dmx.md) e [mapas de canais](QLC%20Data/wiki/canais-oficiais.md) |
| Alterar o projeto ou orientar um agente de IA | [Contexto](CONTEXTO.md) → [instruções para agentes](AGENTS.md) → [contribuição](CONTRIBUTING.md) → [verificações](QLC%20Data/verificacao/README.md) |

## Da recepção ao encerramento

Em **Culto**, escolha o ambiente de partida. Ao chamar uma cena, a mesa prepara o fundo, a luz de frente e a posição dos quatro MOVEs. Para acompanhar alguém que saiu do púlpito, selecione **Movimentos → Ministro**. O restante da cena continua como estava.

| Momento | Fundo dos 16 PARs | Luz de frente | MOVEs |
|---|---|---|---|
| Recepção | Cobre e âmbar | Quente | Apagados |
| Louvor | Azul, violeta e magenta | Fria | Ministro |
| Pregação | Azul acinzentado e centro quente | Neutra | Púlpito |
| Oração | Índigo e lavanda | Quente | Frente do Altar |
| Avisos | Azul-petróleo e ciano | Levemente fria | Púlpito |
| Encerramento | Turquesa e jade | Levemente quente | Frente do Altar |

**Para voltar à luz contínua**, use **Parar efeitos** em Culto ou Ressonância. Para passar diretamente à fala, escolha a cena desejada. **Blackout** suspende a luz. Ao liberar, a iluminação pode voltar. **Parar fumaça** fica em Outras Luzes e mantém a ventilação.

[Guia de Culto](QLC%20Data/wiki/05-operacao-culto.md) · [Cor e borda dos PARs](QLC%20Data/wiki/02-operacao.md) · [COBs, painéis e fumaça](QLC%20Data/wiki/12-outras-luzes.md) · [Ritmos](QLC%20Data/wiki/06-sincronizacao-efeitos.md)

## Direção de luz durante o louvor

![Ressonância na web com os dez estados artísticos e Tap BPM](QLC%20Data/wiki/imagens/formacao/web-ressonancia.png)

A grade apresenta dez composições, da celebração à adoração. A porcentagem junto ao nome indica a energia do desenho. Velocidade e brilho têm controles independentes.

| Família | Botões da mesa |
|---|---|
| Explosiva | Rupture · Ignition |
| Cinética | Echo · Kaleido · Pendulum |
| Fluida | Gravity · Rain · Horizon · Ember |
| Atmosférica | Sanctum |

1. Comece em **Louvor**. Abra **Ressonância** e escolha um estado com a paleta **Original** em **Normal 100%**.
2. Para seguir a banda, marque quatro batidas em **Tap BPM**. Para sair do Tap, escolha uma das cinco velocidades. **Estático 0%** mantém a luz e pausa o ciclo.
3. Abra **Paleta** para ver as oito alternativas de cor. A troca de paleta conserva a coreografia. Uma ressonância continua ativa até a troca ou saída comandada.

O [simulador HTML](QLC%20Data/ressonancia/simulacao/index.html) permite estudar **as duas coleções, com 20 ressonâncias**, sem saída DMX. Baixe o arquivo pelo GitHub e abra-o no navegador. A sequência automática de dez segundos existe apenas na prévia.

[Repertório de operação](QLC%20Data/wiki/15-ressonancias.md) · [Paletas e andamento](QLC%20Data/wiki/16-paletas.md) · [Movimentos e coreografias](QLC%20Data/wiki/14-movimentos.md) · [Galeria de telas reais](QLC%20Data/wiki/imagens/formacao/README.md)

## Infraestrutura da igreja

O PC Windows executa uma única mesa. Na rede local, cada navegador escolhe a própria aba. Os comandos de luz são compartilhados. Combine quem assume antes de tocar em um controle.

| Conjunto | Quantidade | Função no palco | Modo DMX |
|---|---:|---|---|
| PAR LED | 16 | Fundo em uma fileira, com degradês das pontas ao centro | 10 canais |
| MOVE BEAM 230W | 4 | Dois pares laterais, 11 posições e quatro coreografias contínuas | 14 canais |
| COB | 4 | Frente do palco com mistura de branco quente e frio | 8 canais |
| Estrobo | 4 | Painéis RGBW de luz contínua e acentos | 10 canais |
| Fumaça | 2 | Ejeção e ventilação conjuntas, independentes da luz | 2 canais |

**30 aparelhos ocupam 292 canais no Universo 1.** A saída física usa a interface USB SL1000 em Open TX a 30 Hz. O Universo 2 fica de reserva. Os universos 3, 4 e 5 cuidam de comunicação interna, controles de posição e composição da base de luz.

[Disposição do palco](QLC%20Data/wiki/07-fontes-infra-real.md) · [Caminho do sinal](QLC%20Data/wiki/tecnico/03-equipamentos-dmx.md) · [Posições dos MOVEs](QLC%20Data/wiki/focos-moves.md) · [Diagnóstico e telemetria](QLC%20Data/wiki/estabilidade-qlc.md)

## Instalar ou atualizar a mesa

1. Preserve a pasta em uso e os ajustes gravados pelo operador. Siga o [procedimento de atualização e retorno](QLC%20Data/wiki/tecnico/04-validacao-manutencao.md).
2. Extraia o [pacote de operação](QLC%20Data/pacote-operacao-ievva.zip) completo em uma pasta própria ou use o diretório `QLC Data` do repositório. Mantenha o [QXW de operação](QLC%20Data/infraestrutura-iluminacao-igreja-univ1.qxw) junto aos oito perfis QXF e às texturas.
3. Abra o projeto no QLC+ 5.2.2. A Virtual Console tem seis páginas. O perfil Operador da web mostra cinco e o acesso técnico libera **Avançado**.
4. Para celular e tablet, [instale o painel web](QLC%20Data/controle-web/CONFIGURACAO.md) da mesma revisão. O endereço padrão na rede da igreja é `http://IP-DO-PC:9999/operadores.html`. Substitua o marcador pelo IPv4 da mesa.

## Manutenção e memória do projeto

A branch `main` reúne a versão de operação. Ao identificar uma diferença, compare a versão salva na igreja com a revisão do repositório. Use o [mapa de comandos](QLC%20Data/wiki/revisao-comandos.md) para seguir um botão até a função e o canal correspondente. Os [registros históricos](QLC%20Data/wiki/evidencias/README.md) e [originais recebidos](Info/README.md) documentam a evolução do projeto.

[Motor das ressonâncias](QLC%20Data/ressonancia/README.md) · [Roteador dos MOVEs](QLC%20Data/marcacao/README.md) · [Controle web](QLC%20Data/controle-web/README.md) · [Calibrações](QLC%20Data/calibracao/README.md)
