## Intensidade após TODOS 100%

Com o QLC+ aberto exclusivamente na cópia de teste isolada, execute na raiz do repositório

```sh
node "QLC Data/verificacao/validar-ressonancia.cjs" COPIA_LOOPBACK.qxw 9999 --intensidade
```

O teste aciona o botão duas vezes e lê os dimmers na saída do motor antes e depois de reduzir os níveis, navegar pelas abas e alterar o geral.

## Tap BPM em Ressonância

Com Node 22+, Python e lxml, na raiz do repositório

```text
python "QLC Data/ressonancia/atualizar-motor.py" --verificar
node "QLC Data/verificacao/validar-tap.cjs"
node "QLC Data/verificacao/simular-ressonancias.cjs"
```

A primeira simulação executa os scripts do próprio QXW, mede andamento e fase e verifica a ordem dos comandos simultâneos. A segunda confere as coreografias, a óptica dos MOVEs e as transições em velocidade manual. O [guia de Ressonância](../ressonancia/README.md#manutenção-e-ensaio) descreve a bateria para a cópia apenas com Loopback e os testes no Chromium.

**Para medir a saída completa**, use uma instância exclusiva do QLC+ sem placa física conectada. Prepare a cópia de teste na pasta dos perfis e texturas, com o comando abaixo. Depois abra `loopback.qxw` no QLC+ 5.2.2 e habilite o servidor web. Confira a cópia efetivamente aberta e substitua PORTA pela porta desse servidor. Não execute ensaios na mesa da igreja.

```text
python "QLC Data/wiki/preparar-teste-loopback.py" --entrada "QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw" --saida /PASTA-DE-TESTE/loopback.qxw
node "QLC Data/verificacao/validar-ressonancia.cjs" /PASTA-DE-TESTE/loopback.qxw PORTA --tap --artnet
node "QLC Data/verificacao/validar-ressonancia.cjs" /PASTA-DE-TESTE/loopback.qxw PORTA --batidas --artnet
node "QLC Data/verificacao/validar-ressonancia.cjs" /PASTA-DE-TESTE/loopback.qxw PORTA --prioridade --artnet
node "QLC Data/verificacao/validar-culto-estavel.cjs" /PASTA-DE-TESTE/loopback.qxw PORTA /PASTA-DE-TESTE/culto-tap.json --tap
node "QLC Data/verificacao/validar-retorno-culto.cjs" /PASTA-DE-TESTE/loopback.qxw PORTA --artnet
node "QLC Data/verificacao/validar-ressonancia.cjs" /PASTA-DE-TESTE/loopback.qxw PORTA --borda --artnet
```

O receptor aceita apenas quadros ArtDMX completos do universo 0 em 127.0.0.1 → 127.0.0.2. O primeiro ensaio percorre 380 trocas com Tap ativo e retoma os controles. O segundo mede os picos dos PARs em Supernova e Voltage. O terceiro repete 32 vezes a sequência de estrobos, borda, velocidade, Supernova e Louvor para conferir se a última ação prevalece. O quarto examina a passagem de Supernova, Voltage e Glory para Louvor com a borda dos PARs ligada. Verifica a estabilidade de RGBW, temperaturas e 28 dimmers durante dez segundos após cada passagem. Esses testes excluem o trajeto USB, o cabeamento DMX, a rede Wi-Fi local de operação e a resposta física das luminárias.

O ensaio de retorno confere a interrupção dos ritmos e compara os 28 dimmers com a leitura do monitor. Rode com GERAL a 100%. O ensaio de borda percorre as cinco opções e Desligada, passa por Supernova e Louvor e observa a saída por 80 segundos após apagar. Execute um ensaio por vez. A opção `--prioridade` mantém a página nativa aberta, como faz o painel web. O ensaio completo registra separadamente intervalos acima de 100 ms ao redesenhar a aba nativa.

## Revisão de código —04/11/2026

- `verificar-checkpoint-atual.py`: valida também existência, SHA256 do ZIP e integridade/lista dos arquivos internos. `validar-backup-checkpoint.py` exercita perdas/corrupção em cópias temporárias.
- `validar-pan-relativo.cjs` e `validar-dez-focos.cjs` usam o checkpoint vigente, com supervisão de conexão e prazo máximo. Sem servidor, falham e substituem qualquer relatório antigo por erro.
- `validar-reconexao-web.py`: expectativas atuais de centroPan50%/Tilt100%, cinco abas e checagem do projeto antes de liberar controles.
- [Resultados e limitações](../wiki/evidencias/2026-11-04-revisao-codigo/README.md).

## Tablet Samsung e fade fixo dos MOVEs

Execute sequencialmente, somente em cópia separada com Loopback interno e sem equipamentos:

```text
node "QLC Data/verificacao/validar-fade-moves-800ms.cjs" COPIA_LOOPBACK.qxw 18780 /CAMINHO/fade.json
python "QLC Data/verificacao/validar-abas-tablet.py" --workspace COPIA_LOOPBACK.qxw --porta 18780 --saida /CAMINHO/abas
```

O primeiro mede seis rampas e reversão no motor e confere preservação dos outros canais. O segundo usa Chromium com identificadores de Samsung Internet/Safari, cinco resoluções, toque e classe is-compact forçada; não substitui teste nesses aparelhos/navegadores reais.

## Dez focos e preservação do mapa físico — 17/10/2026

```text
node "QLC Data/verificacao/validar-dez-focos.cjs" COPIA_SOMENTE_LOOPBACK.qxw 18780 /CAMINHO/dez-focos.json
```

A bateria compara as oito cenas com e7c9add, edite/chame as duas novas em valores distintos por aparelho, confere que editar não movimenta e que chamar preserva os demais canais. O teste restaura as16 memórias novas na cópia; não grava o arquivo. Execute sequencialmente, sem outro navegador/teste alterando a página da console.

```text
python "QLC Data/verificacao/validar-dez-focos-web.py" --workspace COPIA_SOMENTE_LOOPBACK.qxw --porta 18780 --saida /CAMINHO/dez-web
```

Os validadores antigos validar-cenas-web.py e validar-cenas-moves.cjs descrevem a configuração de oito focos; para esta revisão use as baterias de dez focos acima. A guarda estática normaliza somente a extensão autorizada em calibracao/extensao-dez-cenas.json e preserva o checkpoint original.

## Preservar a calibração física dos MOVEs

Antes e depois de alterações, execute `python "QLC Data/verificacao/verificar-calibracao-moves.py"`. A auditoria estática abaixo também executa a guarda do checkpoint e7c9add. Não sobrescreva o checkpoint para aprovar uma divergência; registre nova calibração autorizada em nova pasta, conservando a anterior. [Checkpoint e tabela](../calibracao/2026-10-17-e7c9add/README.md).

## Tilt relativo — 17/10/2026

A bateria `validar-pan-relativo.cjs` cobre Pan e Tilt relativos, nove pontos de Tilt por aparelho, centralização física170/127 (50%/100%), grupos e preservação dos oito focos. [Evidências](../wiki/evidencias/2026-10-17-tilt-relativo/README.md). Validadores anteriores que esperam Tilt absoluto são históricos.

> **Coordenadas vigentes (Pan relativo v2):** para posição/indicadores/cenas dos MOVEs, use `validar-pan-relativo.cjs`, descrito ao fim deste guia. As baterias anteriores com expectativas de Pan absoluto são históricas; a bateria de ritmos `--ritmos` continua válida.

# Verificações do projeto vigente

Execute a partir da raiz do repositório. Referência: **QLC+ 5.2.2**. Os scripts antigos de migração e os testes em pastas de evidências registram revisões anteriores; não são a bateria vigente.

## Estrutura, perfis e pacote

Requer Python com lxml e Node.js 22 ou superior. Não abre o QLC+ nem emite DMX:

```text
python "QLC Data/verificacao/auditar-projeto.py" --saida /CAMINHO/estrutura.json
```

Para validar também pelo XSD oficial da mesma versão, acrescente `--xsd /CAMINHO/fixture.xsd`. A auditoria verifica IDs/referências, modos, canais, sobreposição, sintaxe dos scripts, perfis adjacentes e integridade/atualidade do pacote. Exige que os ritmos alterem somente CH1 do dimmer e que nenhuma cena escreva nos MOVEs. Validação XML não comprova operação física.

Após alterar o projeto ou perfis:

```text
python "QLC Data/gerar-pacote-operacao.py"
```

O comando gera o pacote de operação com oito perfis e as texturas referenciadas no QXW, valida modos e tamanhos e inclui manifesto SHA-256. Sua geração é reproduzível: sem mudança no conteúdo, o ZIP mantém o mesmo hash.

## Preparar uma instância de teste

Use um computador/ambiente sem aparelhos conectados. **Não execute os testes no servidor da mesa em operação.** Eles enviam comandos de movimento, efeitos e fumaça à instância indicada. A checagem do arquivo informado não comprova qual arquivo está carregado no servidor: confira o processo e a cópia aberta.

Gere uma cópia com os perfis e texturas em uma pasta separada:

```text
python "QLC Data/wiki/preparar-teste-loopback.py" --somente-interno --entrada "QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw" --saida /PASTA-DE-TESTE/sem-saida-fisica.qxw
```

Abra a cópia no QLC+ e habilite o servidor web. A cópia conserva apenas a entrada e a saída Loopback do Universo 3.

Instale a [apresentação web](../controle-web/README.md) no diretório web do QLC+. Para os testes de navegador, instale também Playwright e Chromium. Os auxiliares Python usam `/usr/bin/chromium`; ajuste esse caminho ao usar outra instalação de testes.

## Motor, MOVEs e fades

Com a cópia sem saída física aberta, por exemplo na porta de teste 18776:

```text
node "QLC Data/verificacao/validar-moves-fades.cjs" /PASTA-DE-TESTE/sem-saida-fisica.qxw 18776 /CAMINHO/moves-fades.json
```

A bateria testa quatro pads/centros, todos os membros dos três sincronismos, curso completo, CH5–13, ACENDER/APAGAR e quatro medições de fade.

## Cores e os 28 ritmos por quadros completos

A leitura preGM da API pode observar estados intermediários durante ritmos. Para medir preservação de cor, use ArtNet **exclusivamente em loopback**, com o receptor em `127.0.0.2:6454` e a interface do plugin em `127.0.0.1`:

```text
python "QLC Data/wiki/preparar-teste-loopback.py" --entrada "QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw" --saida /PASTA-DE-TESTE/loopback.qxw
```

Copie os oito QXFs adjacentes para essa pasta. O auxiliar remove as conexões físicas, acrescenta ArtNet restrito a loopback e preserva entrada/saída Loopback do Universo 3. Abra essa cópia numa instância separada. Na porta de exemplo 18775:

```text
node "QLC Data/verificacao/validar-motor.cjs" /PASTA-DE-TESTE/loopback.qxw 18775 /CAMINHO/motor.json
node "QLC Data/verificacao/validar-motor.cjs" /PASTA-DE-TESTE/loopback.qxw 18775 /CAMINHO/niveis.json --niveis
```

A primeira bateria requer uma instância recém-aberta: confere abertura com posição limitada/feixes apagados, cenas, todas as cores, 28 ritmos, bordas e fumaça. A segunda confere níveis individuais/de grupo, GERAL e BLACKOUT. Execute uma bateria por vez em cada instância.

## Navegador

Com a cópia sem saída física e a apresentação instalada:

```text
python "QLC Data/controle-web/validar-controle.py" --workspace /PASTA-DE-TESTE/sem-saida-fisica.qxw --porta 18776 --saida /CAMINHO/web
python "QLC Data/verificacao/validar-reconexao-web.py" --workspace /PASTA-DE-TESTE/sem-saida-fisica.qxw --porta 18776 --saida /CAMINHO/reconexao-web.json
```

São 16 layouts, toque/conexão e uma regressão de reconexão com carregamento atrasado, projeto antigo incompatível, campos numéricos e centro do joystick. Rode sequencialmente: a seleção de página é compartilhada com a console do QLC+.

[Resultados da revisão de 15/10/2026](../wiki/evidencias/2026-10-15-revisao-geral/README.md) · [Pendências físicas](../wiki/revisao-comandos.md).

## Percentuais na console nativa

```text
node "QLC Data/verificacao/validar-percentuais-nativos.cjs" /PASTA-DE-TESTE/sem-saida-fisica.qxw 18776 /CAMINHO/percentuais.json
```

Confere leitura 0/50/100%, os três sincronismos por todos os pads participantes, recuperação e ausência de alterações físicas ao mexer nos indicadores. Usa exclusivamente uma cópia sem saída física.

## Cenas editáveis dos MOVEs e persistência

```text
node "QLC Data/verificacao/validar-cenas-moves.cjs" COPIA_SEM_SAIDA.qxw 18778 /CAMINHO/cenas-motor.json
python "QLC Data/verificacao/validar-cenas-web.py" --workspace COPIA_SEM_SAIDA.qxw --porta 18778 --saida /CAMINHO/cenas-web.json
```

O primeiro testa curso completo dos pads, 64 valores, edição sem movimento, oito chamadas individuais e retorno ao manual. Deixa valores na memória da **cópia de teste**. Para conferir persistência, salve essa cópia com Ctrl+S, feche, reabra e compare os 64 valores (widgets 800–863); chame um foco para verificar que usa os dados salvos. Nunca faça isso sobre o arquivo de operação conectado aos aparelhos.

O segundo confere as três áreas web, os oito focos, envio sem movimento, chamada da cena e indicação de salvar no QLC+. O validador de layouts percorre os oito conjuntos de campos e botões das áreas. Os antigos testes de limites foram arquivados junto das evidências da revisão de 20%; esses limites foram removidos por solicitação do operador.

[Resultados de cenas editáveis e ritmos](../wiki/evidencias/2026-10-15-cenas-editaveis/README.md).

## Supervisão dos ritmos

```text
node "QLC Data/verificacao/validar-supervisao-ritmos.cjs" COPIA_SEM_SAIDA.qxw 18778 /CAMINHO/supervisao.json
```

Testa acionamento pelo widget PISCA LENTO, retorno repetido do brilho, reinício após interrupção deliberada do chaser e recuperação sustentada ao parar. Somente Loopback interno; não execute em equipamento conectado.

## Limites em graus — revisão de 16/10/2026

Os testes de curso completo sem limites são históricos. O motor vigente aplica Pan −90°/+90° e Tilt −100°/0° por padrão, com centro em CH1/CH3=127. Em uma cópia isolada, recém-aberta, só Loopback:

```text
node "QLC Data/verificacao/validar-limites-graus.cjs" COPIA_SEM_SAIDA.qxw 18780 /CAMINHO/graus.json
```

O teste modifica apenas memórias da cópia isolada. A edição de limites na web foi removida em 17/10/2026; os limites do motor continuam ativos. O antigo teste do formulário foi arquivado junto das evidências desta retirada.

## Nova aba MOVIMENTOS — 16/10/2026

```text
node "QLC Data/verificacao/validar-movimentos.cjs" COPIA_SEM_SAIDA.qxw 18780 /CAMINHO/movimentos.json
```

Treze verificações de focos com a aba avançada oculta, seis combinações, retomada manual, repetição, quatro opções de CH7 e parada com escopo restrito aos MOVEs. Testa preservação de todos os demais canais. Execute somente em cópia isolada, sem saída física, sem outras baterias simultâneas. As áreas de configuração atuais são EFEITOS e POSICOES; chamar focos ocorre na quarta aba MOVIMENTOS. O validador web atual percorre cinco páginas e sete resoluções (35 layouts). Relatos anteriores de três áreas/quatro abas são históricos.

[Resultados atuais, gesto Tilt e prints](../wiki/evidencias/2026-10-16-movimentos/README.md).

## Ritmos após salvar e reabrir — 17/10/2026

```text
node "QLC Data/verificacao/validar-motor.cjs" COPIA_ARTNET_LOOPBACK.qxw 18780 /CAMINHO/ritmos.json --ritmos
```

Exclusivamente ArtNet restrito a 127.0.0.1 → 127.0.0.2. Testa os 28 ritmos, variação e retorno do brilho, piso da cauda, preservação de cores, MOVEs e outros canais e recuperação ao parar. Use a cópia salva por Ctrl+S e reaberta para verificar persistência: os 343 mapas de níveis de Interno/Ritmos devem permanecer iguais. Cenas desses passos não podem ser Hidden=True, porque o QLC+ 5.2.2 zera seus valores ao salvar.

## Pan relativo e abertura apagada — 17/10/2026

```text
node "QLC Data/verificacao/validar-pan-relativo.cjs" COPIA_LOOPBACK.qxw 18780 /CAMINHO/pan-relativo.json
```

É a bateria vigente para a coordenada Pan versão 2. Requer cópia somente Loopback, sem saída física. Verifica abertura apagada, centro 50%/50% físico170/127, Pan0/50/100%, três sincronismos, oito focos e migração precisa, edição Pan50% e ACENDER/APAGAR. Para testar reabertura, ligue os MOVEs na cópia, salve com Ctrl+S (barras255), feche e reabra a mesma cópia; execute a bateria. O teste modifica só a memória da cópia e restaura as quatro memórias de Pan editadas.

Validadores anteriores de Pan absoluto são históricos para a posição dos pads/indicadores e não devem ser usados para declarar regressão da escala relativa. Os testes de ritmos permanecem válidos. [Evidências](../wiki/evidencias/2026-10-17-pan-relativo-abertura/README.md).


## Perfis de interface

`validar-perfis-web.py --workspace COPIA --porta PORTA --saida PASTA` confere quatro abas no Operador, liberação por PIN, retorno, reset ao recarregar/reconectar e dez layouts. É uma barreira de interface para evitar acidentes, sem autorização de comandos no servidor. Os testes existentes de áreas avançadas liberam o modo Técnico antes de navegar. Evidências em `../wiki/evidencias/2026-11-08-perfis/`.


## Edição concorrente e sucessão dos MOVEs —10/11/2026

- `python validar-edicao-concorrente-web.py --workspace COPIA --porta 9999 --saida PASTA` usa dois contextos Chromium para envio parcial, conflito no mesmo campo, recarga, seleção sem salvamento implícito, indicação de foco, blackout, prisma/pisca e quatro larguras.
- `node validar-ordem-moves.cjs COPIA 9999 RELATORIO.json` testa a sucessão entre focos e controle manual nos intervalos de 35, 100 e 180 ms. Ambos os testes exigem uma cópia com Loopback como única saída.
- A guarda original continua divergindo em quatro memórias recebidas no push710f355/merge37529de. Nenhuma foi revertida ou incorporada a um novo checkpoint físico. Conferência antes/depois desta revisão protege todos os Level existentes, fixtures e saídas contra37529de. As chamadas autorizadas são normalizadas por definição exata no manifesto da extensão, preservando a conferência do roteador original. Uma alteração extra continua sendo rejeitada.
- Evidências em `../wiki/evidencias/2026-11-10-edicao-ordem-estado/`. Ensaios Linux/Qt6/software, sem saída física; não são validação Windows/SL1000 ou ensaio físico.

Abra a Virtual Console em modo de operação antes dos testes de motor. `validar-ordem-moves.cjs` lê os monitores de estado via /vc.json, sem consultar canais DMX pela API. A telemetria final usa alvos registrados no roteador, sem leituras físicas adicionais nem consultas periódicas do navegador. Ensaios iniciais encontraram travamentos nativos; não foi estabelecida uma causa única nem comprovada a falha no Windows.

### Leitura estável do espelho de iluminação

`node validar-leitura-espelho.cjs` simula o zero transitório durante a recomposição HTP, a leitura inconsistente, a mudança real, o cancelamento de zeros transitórios e o apagamento confirmado no tick seguinte. A confirmação de zero acrescenta até40ms à borda de apagamento de dimmer/RGBW; estrobo/modos discretos e BLACKOUT não são filtrados.

Com uma cópia Art-Net local preparada pelo script acima, execute `node validar-culto-estavel.cjs COPIA PORTA RELATORIO.json`. O teste observa os quadros ArtDMX completos de quatro cenas (incluindo APAGAR CULTO) por20s cada, sem iniciar Ressonância, e rejeita qualquer oscilação nos canais de PARs, COBs e estrobos após a entrada da cena. Ele não usa somente a API de monitoramento, que também pode observar valores transitórios. Não equivale a teste nos aparelhos ou na SL1000.

## Paletas e transições de Culto

Com a cópia Art-Net local descrita acima aberta em uma instância exclusiva do QLC+ 5.2.2, comece com os níveis em 100% e sem efeitos ativos.

```text
node "QLC Data/verificacao/validar-cenas-culto.cjs" /PASTA-DE-TESTE/loopback.qxw PORTA
```

O teste percorre as 56 trocas direcionais entre os oito botões de cena. Nas 42 passagens entre cenas acesas verifica se os COBs permanecem neutros e se os PARs conservam cor ou branco. Confere os canais de pisca e programa durante as trocas e os valores finais de RGBW, temperatura, brilho, gobo, prisma, uniforme e destinos de Pan e Tilt dos MOVEs em seis quadros consecutivos. A espera de 1,95 a 4,25 s inclui o processamento do comando dos MOVEs pelo roteador. Também interrompe trocas rápidas, testa cada cena após Gobo + Prisma manual e seleciona azul manual nos PARs ao final. A medição cobre a saída digital da cópia de teste.

## Paletas de Ressonância

- Execute `node verificacao/validar-paletas.cjs` na pasta QLC Data. A simulação usa o script embarcado, compara os destinos com Original, interrompe trocas e verifica a saída nas cinco velocidades.
- Execute `node verificacao/validar-paletas-artnet.cjs COPIA PORTA` somente na cópia Art-Net local descrita acima, em uma nova sessão. O teste congela Supernova, compara as nove opções, volta a Original e para. Não use o projeto de operação.
- Em outra cópia com somente Loopback, rode `python3 verificacao/validar-ressonancia-web.py COPIA PORTA --chromium /usr/bin/chromium` após instalar a web atual. O ensaio troca a paleta entre dois navegadores com Tap e testa a reconexão.
