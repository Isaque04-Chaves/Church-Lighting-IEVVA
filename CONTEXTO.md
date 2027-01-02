# IEVVA • Memória de operação e engenharia

**Referência estável de operação** — [main, base 752291a](https://github.com/Isaque04-Chaves/Church-Lighting-IEVVA/commit/752291a). O responsável confirma a estabilidade da configuração em uso. Esta revisão consolida a documentação para treinamento e manutenção. O repositório contém a versão do programa de luz, não a instalação do Windows da igreja.

| Quem está lendo | Comece por aqui | Resultado |
|---|---|---|
| Voluntário | [Guia da mesa](QLC%20Data/README.md) e [folha de consulta](QLC%20Data/wiki/11-console-nativa.md) | Conduzir um culto, fazer uma troca e recuperar a luz |
| Líder da equipe | [Roteiro de formação](QLC%20Data/wiki/08-console-avancada.md) | Treinar com exemplos e avaliar autonomia |
| Técnico | [Infraestrutura](QLC%20Data/wiki/tecnico/README.md) e [endereços](QLC%20Data/wiki/enderecos-dmx.md) | Ligar cada controle ao seu destino e diagnosticar o caminho do sinal |
| Agente de IA ou desenvolvedor | [AGENTS](AGENTS.md), [mapa dos comandos](QLC%20Data/wiki/revisao-comandos.md) e [verificações](QLC%20Data/verificacao/README.md) | Localizar a fonte, delimitar a mudança e conferir o resultado |

## Preferências no navegador

Abra as preferências no modo Operador. Escolha **Pulse**, **Studio**, **Orbit**, **Dark Piano** ou **White Piano** e toque em **Fechar**. O navegador guarda a escolha localmente quando permitido. O PIN continua reservado ao acesso técnico. A vibração opcional depende do navegador e indica o toque, sem confirmar a saída DMX.

Em Ressonância, cada cartão mantém seu símbolo ao trocar de paleta. A luz ao redor do símbolo acompanha a composição ativa. A barra segmentada representa a agitação da composição. Durante uma troca ou parada, a barra dourada indica o progresso informado por U3. O traço sob cada acento representa o gesto local e encolhe ao soltar, com duração própria para cada efeito. Confira o nome ativo e a marca de seleção. Os quatro pontos do TAP BPM acompanham o andamento informado pela mesa, com fase local estimada. Não identificam o compasso da música. A animação respeita a preferência de movimento reduzido do dispositivo.

Na web e no HTML offline, a escala, as medidas comuns e as cores dos cinco temas partem de `controle-web/operadores.css`. A grade de Ressonância usa as variáveis de cartão de `mesa.css` em cada orientação.

O monitor da web reutiliza quadros separados para os recortes de U1. A faixa de PARs e as amostras em Cores aproveitam o último quadro após a rolagem no iOS, sem alterar a frequência das consultas ou o controle RGBW em U5.

## O que existe na igreja

Visto da plateia, o telão e o púlpito marcam o centro. Uma fileira superior de **16 PARs** cria o fundo. Os quatro MOVEs ficam em dois pares laterais, em ordem 01 a 04 da esquerda para a direita. Os quatro COBs cuidam da frente e os quatro painéis de estrobo dão cor e acentos. Duas máquinas de fumaça têm comando conjunto independente. A referência visual é a foto do culto com Pregação e o foco Ministro escolhido pelo operador. O foco programado de Pregação é **Púlpito**. A foto orienta a composição, sem definir medidas em metros.

São **30 aparelhos físicos, 28 de luz e 2 de fumaça**. Ocupam 292 canais do Universo 1, com lacunas até o último endereço em uso, 376. O nome antigo “24 aparelhos” no XML é apenas uma legenda. O operador mantém uma só barra de cor e nível para os 16 PARs. Cada um tem endereço próprio para que as cenas e ondas possam distribuir a luz.

- Mesa Windows atualizada pelo operador para **QLC+ 5.3.1**, Virtual Console em Full HD e interface **SL1000 via USB, Open TX**. A frequência é configurada localmente na mesa. O arquivo versionado indica DMX USB com dispositivo `None`. A associação da interface pertence ao computador da igreja. Preservar a configuração local.
- **Compatibilidade web.** A operação, o painel, o diagnóstico e os novos ensaios usam somente QLC+ 5.3.1. O campo Creator do XML e os relatórios de versões anteriores documentam sua origem. Consulte o [relatório](QLC%20Data/verificacao/compatibilidade-531.md).
- **Tema web.** Pulse é o tema padrão. Em Preferências, White Piano oferece a versão clara do Dark Piano. A escolha fica salva por navegador em `ievva.look`. Para conferir, selecione o tema e recarregue `operadores.html`.
- **Treino offline no iPhone.** [IEVVA-Offline.html](QLC%20Data/controle-web/offline/IEVVA-Offline.html) usa os mesmos controles, artes e scripts do projeto. O ponto âmbar indica uma sessão local, sem tráfego para a mesa nem saída DMX. Mantenha a cópia em sincronia com cada entrega da interface usando o [gerador](QLC%20Data/controle-web/README.md#treino-offline-no-iphone).
- Celular e tablet acessam o servidor web do mesmo QLC+ pela rede local. A troca de aba é independente. Luz, comandos, intensidade geral, paleta e andamento são compartilhados. A engrenagem existe para evitar edição acidental.
- Universo 2 de reserva, 3 para Loopback interno de 268 canais, 4 para pads e 5 para a base de luz. Somente o 1 vai à linha física. A [ficha técnica](QLC%20Data/wiki/tecnico/03-equipamentos-dmx.md) separa índices XML, endereços de visor e canais internos.
- O desenho atende o culto presencial. Operação e programação são locais. O palco virtual e a vista 3D são recursos didáticos. O primeiro é independente do QLC+ e a segunda acompanha o projeto aberto.

## O que o operador encontra

1. **Culto** tem seis momentos, Luz Branca e Apagar Culto. Recepção apaga os MOVEs. Louvor chama Ministro. A web dispara as funções 192–199 diretamente para evitar que um Toggle ainda ativo envie desligamento. O roteador 643 registra os pedidos de óptica e foco antes das esperas de partida. Na simulação isolada de Recepção seguida de Louvor, Ministro passou a ser chamado também aos 200 e 350 ms. A confirmação no QLC+ e nos aparelhos segue pendente. Pregação e Avisos chamam Púlpito. Oração e Encerramento usam Frente do Altar. Os seis momentos usam Uniforme. Encerramento mantém luz para a despedida. O degradê segue uma única fileira, de 01/16 a 08/09. As temperaturas dos COBs variam por cena.
2. **Cores → PAR LED** reúne cor, grupo, cinco bordas, desligamento de borda e velocidade. Estrobos e COBs têm seções próprias na mesma aba. O bloco de fumaça fica abaixo do seletor. A barra Branco dos estrobos atua só em CH5. O botão Branco aplica RGBW. As duas máquinas usam CH1 para ejeção e CH2 para ventoinha.
   Na web, cada seleção de cena ou cor consulta o RGBW de U5 no momento do toque. A liberação automática exige os 64 canais manuais dos PARs ou os 16 dos estrobos. Só **Usar cena** libera uma mistura parcial do grupo escolhido.
   A roda de cor usa HSV com o vermelho no topo. Matiz e saturação mantêm o pico RGB da mistura e o canal W. A mistura só é enviada com **Aplicar RGBW**.
3. **Ressonância** apresenta dez botões, de Rupture a Sanctum, em grade responsiva. A [biblioteca](QLC%20Data/ressonancia/README.md) preserva também dez composições anteriores. São 20 no motor, 10 na operação. A simulação permite comparar as duas coleções. A sequência de 10 s é exclusiva da simulação. Na mesa os estados persistem. Em Kaleido, os PARs alternam ouro e turquesa em pares espelhados. A fase RGB avança independentemente dos ataques de branco e brilho. Após as gravações com o templo apagado, a segunda coleção recebeu ajustes de contraste e distribuição. Rupture espaça os acentos, Ignition combina um ataque curto com uma segunda onda âmbar a 76% da amplitude, mantendo o branco no primeiro pico, Echo propaga a resposta por PAR, Kaleido reduz o branco e Pendulum combina uma faixa lateral com quatro pêndulos. Gravity concentra o violeta, Rain destaca gotas ciano, Horizon estreita a borda clara, Ember reduz o branco dos PARs e Sanctum suaviza a frente. Tempos, Tap e trajetórias permanecem iguais. Validar no templo, em especial o conforto nas primeiras fileiras.

   A função 960 e as prévias compartilham `stageTransition` e `stageBlend`. Entre ressonâncias, o contraste de energia e o desenho de destino distribuem a passagem entre centro, laterais, COBs e painéis. Os cinco estilos conservam seus tempos. O trajeto dos MOVEs continua independente da luz.

   O TAP BPM original segue a revisão `02f0fc9`. Para retomar o experimento de compassos, consulte os commits `944050e` e `706982b` na referência `bfef32b`.
4. **Movimentos** apresenta 11 memórias, quatro coreografias contínuas e Aleatório, quatro cores simples e quatro pares, combinações ópticas e brilho conjunto. **Movimento Avançado** guarda pads, sincronismos, brilho individual, efeitos e edição das posições. São cinco páginas nativas, quatro abas na web de Operador e uma quinta com acesso técnico.
5. **Parar efeitos** devolve a base estática, interrompe ritmos e movimentos contínuos. Em Movimentos, **Padrão óptico** recupera a óptica, **Parar movimento** segura a direção e **Apagar MOVEs** fecha o brilho. **Blackout** zera os dimmers e mantém a ressonância em andamento. Ao liberar, as cores voltam na fase atual. Na web, o botão usa a função 967 da mesa para permitir retomar de outra aba ou aparelho mesmo quando o botão local só monitora o estado. A fumaça tem comando próprio. Não há botão Blind, cena Cantata, cenas de formatura, marcação A/B ativa nem botão independente Parar na aba de ressonâncias.

## Decisões que protegem a operação

- **Recepção e MOVEs.** O roteador 643 recebe brilho, óptica e cor pelos atributos 2, 5 e 6 do EFX interno 992. Isso evita que o reaparecimento de um pedido antigo no Loopback reacenda os MOVEs. Na recuperação do roteador, o próximo toque invalida qualquer pedido de brilho que ainda aguardava a partida. O ensaio `validar-recepcao.cjs` monitora os quatro dimmers e shutters após Louvor, comando manual e Luz Branca. Conferido no QLC+ 5.3.1 em cópias isoladas. A validação no salão continua necessária.
- **Seleção de botões.** O estado das nove famílias vem dos atributos internos mapeados em `operacao/selecoes.json`. O roteador publica no banco 45 para os monitores do desktop e da web. O banco 44 permanece reservado, sem interferir na última seleção. No navegador, os indicadores invisíveis renovam o estado sem redesenho. A leitura de U1 depende da aba e da abertura da fumaça. Preserve a leitura de U5 entre abas para o RGBW manual.
- **Voltar à composição.** Ao invalidar a leitura da memória, desabilite o retorno imediatamente junto com a proteção de ministração. O toque só volta a ficar disponível quando a nova leitura confirmar um destino válido.
- **Retorno de brilho.** O botão Todos 100% libera Blackout, para ritmos, põe os dimmers no máximo e aceita a próxima intervenção. Desde 752291a, os sincronizadores fazem pulsos finitos. Em abas inativas o QLC+ não entrega o retorno do Loopback. Barras nativas podem conservar a posição anterior. Na web o pedido atualiza os controles diretamente. Preservar a independência de ajustes posteriores e a distinção entre brilho e cor.
- **Segurança visual.** Há pessoas sensíveis a flashes. Priorizar luz contínua, transições e acentos moderados. Os painéis participam de todos os estados, inclusive quando não há pisca. Sem estrobo manual dos MOVEs. Evitar varrer a plateia, o telão ou rostos. A fumaça fica fora das ressonâncias.
- **Focos.** As composições automáticas de Ressonância usam somente Laterais Cruzadas, Laterais, Teto e Frente do Altar. A segunda coleção usa os dois últimos. Excluir Igreja, Músicos, Fundo da Igreja e Corredor Central dessas trajetórias. A escolha manual e o Aleatório da aba Movimentos são independentes dessa regra. O Aleatório percorre as onze memórias e pode apontar para o público.
- **Pedido de foco.** A função 643 lê o atributo 6 de 1100. Cada cena pede o destino diretamente. Um valor antigo no banco 41 não pode reativar o foco anterior. Os oito percentuais de cada memória continuam no U3 e as referências finas foram mantidas. O roteador confirma zeros nos canais HTP e distingue o retorno dos pads de uma intervenção manual ao trocar de página. Veja [MOVEs](QLC%20Data/marcacao/README.md).
- **Posições.** Pan relativo 0/50/100% equivale a 210/170/130. Tilt relativo 0/50/100% equivale a 17/72/127. O centro físico é 170/127, na interface 50/100%. Apenas Pan se espelha nos grupos. Preservar bytes finos e memórias individuais. O centro editável em Movimentos e o centro fixo no avançado têm funções distintas.
- **Tempo.** A luz tem relógio próprio. O motor solicita uma espera de 40 ms entre ciclos. Os 30 Hz do Open TX são da transmissão. Focos manuais e acender/apagar levam 700 ms. Aleatório usa 438 ms mais 625 ms após a chegada. Transições de cores, viagens protegidas e ritmos têm tempos próprios. O Tap vale para ressonâncias, de 45 a 200 BPM.
- **Concorrência.** Um operador por vez conduz o culto. A web filtra `VC_PAGE` para não reconstruir o desktop a cada toque. O painel descarta leituras de /vc.json de conexões encerradas e repete somente a consulta se ela falhar. O roteador 643 e o motor 960 são persistentes. Só o 960 escreve a composição final das 28 luzes. A saída é diferencial e a base tem proteção contra leituras transitórias de zero.
- **Operação web.** No celular, Tab e Shift+Tab mantêm o foco acima da barra de abas. A área técnica volta a ficar bloqueada ao perder a conexão. Em Ressonância, Expressão e Transição seguem os comandos publicados pela mesa. A abertura e a reconexão leem o estado publicado em U3. O asterisco só aparece enquanto falta confirmação. A barra de entrada acompanha o percentual sem pesquisar novamente a grade a cada quadro.

## Onde a versão está gravada

**Interface web.** Preferências e Diagnóstico mostram a mesma revisão de 12 caracteres. O instalador calcula esse código pelo conteúdo da interface. A versão do QLC+ aparece separadamente em Diagnóstico. Para comparar a instalação com a pasta do projeto sem gravar, use `python instalar-controle.py --verificar --web-dir PASTA` em `QLC Data/controle-web`. Apenas fonte e artes usam o cache de recursos locais. A cada conexão, o painel volta a consultar a mesa.

O [QXW de operação](QLC%20Data/infraestrutura-iluminacao-igreja-univ1.qxw) é autônomo. Mantê-lo com os oito QXF e as texturas nas pastas corretas. O [pacote de operação](QLC%20Data/pacote-operacao-ievva.zip) leva esse conjunto. A [interface web](QLC%20Data/controle-web/CONFIGURACAO.md) tem instalação separada. Atualizar ambos pela mesma revisão. Salvar no QLC+ persiste o arquivo local, sem enviar nada ao GitHub.

Na manutenção, preservar o último QXW salvo pelo responsável. Verificar o diff por ID antes de regenerar. O operador confirmou os 268 canais de Loopback no salão. A guarda confere o banco 47, o mapa portátil de `59d8600` e o backup histórico separadamente. O ensaio `--loopback` verifica os 20 indicadores no QLC+ 5.3.1, inclusive Rupture em U3/267 e Ignition em U3/268. Consulte o [guia de verificação](QLC%20Data/verificacao/README.md).

## Memória de decisões e retorno

Por orientação do responsável, corrija bugs confirmados, valide e faça commit e push sem perguntar. Peça confirmação apenas para criar ou alterar funcionalidades quando ainda não houver autorização. Cada etapa concluída recebe commit e push próprios, com a ponta remota conferida antes da próxima etapa. A regra permanente está em [AGENTS.md](AGENTS.md#entrega-por-etapas).

| Referência | Significado |
|---|---|
| `calibracao/2026-11-04-bcb3326` | Dez focos confirmados pelo operador. As edições posteriores no QXW são preservadas. |
| `calibracao/2026-11-15-software-2a168a4` | Referência de software. O Corredor usa mais oito valores. |
| Tag `ponto-de-regresso` em `8de91ba` | Marco anterior às ressonâncias, após retirada da formatura. Voltar a esse marco é uma restauração ampla. |
| Tag `baseline-artistica-v1` em `26a3f7a` | Comparação artística após alinhar Encerramento e Oração. |
| `5c553d4` | Primeira coleção refinada e separação das paletas. |
| `818fa5b` e `659d65d` | Retirada de Blind e da cena sazonal Cantata. |
| `25fae35` | Segunda coleção e grade reversível. Para mostrar as duas, ver [restauração dos botões](QLC%20Data/ressonancia/README.md#como-restaurar-os-botões). |
| `752291a` | Liberação dos dimmers após intensidade máxima na mesa e na web. |

O [registro cronológico anterior](https://github.com/Isaque04-Chaves/Church-Lighting-IEVVA/blob/752291ad74f3e6494e2113f42471479a35f4812b/CONTEXTO.md) está preservado em Git. Para leitura local, use `git show 752291a:CONTEXTO.md`. Eventos, testes datados e mapas substituídos explicam a origem das decisões. O estado vigente é o descrito acima.

**Como manter este documento.** Ao mudar uma regra ou controle, substitua a descrição correspondente. Registre a razão, os arquivos de referência e como reproduzir a verificação. Mantenha o treinamento e a folha de consulta coerentes com os nomes que aparecem na tela.

## Ensaio artístico • série palco-v1

A referência 00 é c159d55. As referências locais 01–08 permitem comparar [as etapas do ensaio](QLC%20Data/wiki/ensaio-palco.md). O QXW 06–08 é idêntico. O monitor representa 14 × 25 m, sem levantamento de altura. Variações de dimmer dos MOVEs são exclusivas das dez partituras novas. Somente a função 960 foi alterada. As receitas alternativas são compartilhadas. A configuração original continua disponível na referência 00. Execute os testes de impacto e direção separadamente dos testes de tempo real. Não substitua medidas de campo por métricas DMX.

## Performance na web

A Web 2.5 traz contexto de palco nas quatro abas. O escudo lê a proteção da mesa pelo banco existente em U3. Em Ressonância, o interruptor só aceita um comando após confirmação atual. A animação do cartão ativo, as trajetórias e os acentos são locais. Cores apresenta amostras por equipamento da leitura de U1. O instalador atualiza a web separadamente, sem alterar o QXW.

O motor 960 preserva os quatro COBs e fixa os MOVEs 2 e 3 na memória Ministro (800–807) quando a proteção está ativa. Apenas os eixos centrais saem da coreografia. A entrada e a saída fecham os feixes durante o deslocamento. Comandos 1152 e 1153 gravam o estado no banco 1151. O bit alto de U3/248 confirma a proteção, os sete bits baixos continuam identificando a memória anterior. Atualizar juntos o projeto e o controle web.

O motor 960 memoriza a composição anterior da sessão em `memoria.js`. U3 247–248 publica os ajustes e a identidade da composição anterior. O botão de retorno usa um único pedido por destino. A cena, o andamento e a energia orientam uma sugestão visual local sem disparo de comandos. O retorno preserva o geral e um TAP ativo.

Nas dez ressonâncias da grade, os PARs seguem a mesma fase da partitura em Original e nas oito paletas. Os PARs da grade usam curvas OKLCH pré-calculadas em `ressonancia/paletas/trajetorias.py` com 80 aberturas em `compor.js`. O teste `verificacao/validar-contraste-espacial.cjs` compara a dispersão RGB normalizada dos 16 PARs, sem estimar fotometria. A calibração por par de ressonância e paleta conserva o desenho do TAP e da evolução orgânica. O branco de Kaleido é um reflexo curto e o de Ember acompanha as brasas. A troca de paleta preserva os dimmers dos PARs e os eixos dos MOVEs.

Em `ressonancia/colecao.js`, `depthProfiles` define o intervalo, a força e o eixo do repouso das dez composições de operação. A seleção marca a origem no relógio de luz em 960 e nas prévias. Painéis e pares de MOVEs alternam o destaque. No repouso, a cor e o branco dos PARs se estabilizam sem modificar seus dimmers. A frente dos COBs, os eixos e a óptica permanecem na programação anterior. Conferir com `verificacao/validar-profundidade.cjs` e comparar presencialmente em Normal, Expressão 100%.

A escada de agitação luminosa de Rupture a Sanctum usa faixas de dimmer dos PARs por partitura em `stageBalance` e ajustes de resposta do branco nas paletas de Rupture e Ignition. A variação entre quadros depende também da duração de cada ataque. Confira com `node verificacao/impacto.cjs` em QLC Data. A ordem é medida em janelas de 40 segundos, com Expressão a 100%. Não use os percentuais dos cartões como níveis de dimmer ou metas fotométricas.

A curva de movimento vai de Rupture a Sanctum, na ordem da grade. Ignition tem dois ataques de brilho nos MOVEs e maior percurso acumulado que Echo. No TAP, a proteção de velocidade dos MOVEs usa um limiar comum às dez ressonâncias. A medição do BPM, os períodos de luz, os limites dos eixos e as memórias permanecem iguais. A comparação em software usa os comandos de 16 bits.

A aba Ressonância mantém a operação direta e usa grade compacta permanente, Expressão, quatro acentos temporários, cinco transições e controles de fumaça compartilhados com Cores. Consulte o [guia](QLC%20Data/controle-web/README.md#performance). As dez ressonâncias principais combinam a distribuição de 96 s com ciclos orgânicos independentes em `colecao.js`. Expressão regula a profundidade. A camada preserva os dimmers dos PARs e usa os relógios existentes, sem novos canais ou quantização por compasso. Ignition, Echo e Rain passam a usar Teto nos MOVEs externos. Conferir presencialmente. As funções internas 1100–1150 não ampliam o Loopback. O diagnóstico lê U3 180 e 207–212, compara o estado do motor com pedidos de ressonância do mesmo navegador e registra eventos locais. Os ensaios de integração em Linux usam cópia com Loopback interno, sem saída física. Verificados os dez estados, Expressão, acentos, transições, Blackout, intensidade, TAP e reconexão. O atributo 5 do EFX 1100 é o deslocamento Y e deve iniciar em zero para a transição Suave. A validação presencial segue pendente.

Impacto sustenta o branco RGBW enquanto pressionado nos PARs e painéis antes do master. COBs e MOVEs seguem a composição. Validar o conforto no templo começando com o geral baixo.

Expansão e Crescendo modulam intensidade e movimento sobre as cores da composição ou paleta ativa. O branco desenha a frente da Expansão e cresce até o clímax do Crescendo. Os PARs preservam RGB e os painéis chegam a RGB pleno antes de ativar W.

Os acentos do painel e do simulador iniciam no contato. Soltar antes de 200 ms completa o pulso original via 1122–1125. Segurar mantém o efeito, com movimento cíclico em Expansão e Crescendo. Funções 1131–1134 iniciam, 1135 solta e 1136 renova a cada 300 ms. Ao segurar Expansão, Suspensão ou Crescendo, o segundo dedo pode acionar Impacto independentemente no atributo 4 de 1100 (1137 inicia, 1138 completa o toque, 1139 solta e 1140 renova). Sem renovação por 1,1 s o motor inicia o retorno. Atualize juntos o QXW e a web. Em tablets deitados, TAP fica à esquerda e os acentos à direita.

As cinco transições usam curvas próprias de luz, com a mesma proteção da viagem dos MOVEs. A paleta guarda o quadro anterior aos acentos. Uma troca durante o Impacto não arrasta o branco para a composição seguinte. Suspensão recua as laterais, Expansão desenha dois reflexos e Crescendo alterna os arcos dos pares.
