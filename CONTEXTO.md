# Estado do projeto

Atualizado em **03/10/2026** após configuração do ambiente cloud e simplificação do guia ilustrado dos operadores. Esta atualização documental não altera a iluminação nem representa ensaio físico.

## Objetivo

Operar a iluminação da Igreja IEVVA com QLC+ e treinar voluntários com uma documentação única, atual e imprimível. Permitir continuidade pelo repositório e ambiente cloud, sem depender de chats locais.

## Projeto vigente

- QLC+ 5.2.2; arquivo: QLC Data/infraestrutura-24-aparelhos-centralizado.qxw.
- 24 equipamentos: 22 luzes e duas máquinas de fumaça sem emissão na console.
- Universo 1, 260 canais ocupados, último endereço 376.
- Quatro páginas: CULTO, PAR LED, OUTRAS LUZES e MOVIMENTO; 390 funções no arquivo inspecionado.
- Intensidade por barras nativas de canal, controles por grupo e geral; cenas de cor separadas do brilho.
- Cenas de culto reaplicam cores e preservam barras de nível/direção dos moves. PARs têm escolha independente de cor.
- Seis padrões de ritmo para cinco alvos. Funcionamento previsto: um ritmo por vez, variando somente dimmer e recuperando níveis ao parar. A validação completa recente falhou; uso em ensaio até investigação/liberação técnica.
- Quatro pads Pan/Tilt de 16 bits, liberação manual e centralização; sincronização automática antiga foi retirada.
- Focos reservados continuam vazios e desabilitados até calibração física.
- Perfis, equipamentos, endereços e saída USB não foram alterados na revisão documental.

## Ambiente cloud e verificações executadas

QLC+ 5.2.2 compilado da tag oficial, commit 87a7cdedc00b01cf9f882176d1194d38229bcc43, com Qt 6.8.2. Dependências instaladas em /workspace/.cloud-setup, com verificação APT/TLS preservada; script de instalação reexecutado com sucesso. install_script e start_skill salvos no rascunho do ambiente. Publicação/restauração em outra tarefa não foram verificadas.

As instâncias de teste usaram cópias sem saídas físicas. Passaram os cinco perfis pelo XSD oficial, patch de 24 aparelhos/260 canais sem sobreposição, carregamento do motor, interface Web e resposta das quatro páginas. Quatro testes de movimento/geral passaram.

A bateria completa falhou duas vezes: após 24 verificações na primeira, em MOVES:PULSO SUAVE; após 12 na segunda, em COB:PULSO SUAVE. Ambas detectaram alteração inesperada no canal 4 (azul do PAR 01). A causa intermitente não foi estabelecida. Uma bateria isolada passou em dez verificações; 12 repetições isoladas de transição rápido→pulso preservaram a cor do PAR 01. Isso não equivale à aprovação da bateria completa.

Evidências recentes foram copiadas para QLC Data/wiki/evidencias/2026-10-03-nuvem/. Os relatórios anteriores de wiki/validacao-console-nativa.json e wiki/validacao-movimento-nativo.json permanecem preservados e identificados como históricos. Nenhum teste de USB-DMX ou de aparelhos físicos foi executado na nuvem.

## Decisões da documentação para operadores

- O material principal foi reduzido de 24 para seis páginas A4: preparação, CULTO, PAR LED, OUTRAS LUZES, MOVIMENTO e consulta rápida. A consulta rápida também tem PDF separado de uma folha.
- Quatro prints reais da Virtual Console nativa do QLC+ 5.2.2 foram capturados em Linux/Qt 6.8.2, numa cópia sem saída DMX. Captura da região da janela em 1212 × 724 pixels, sem redesenho ou anotações. Imagens e origem em QLC Data/wiki/imagens/console/.
- Os prints documentam a aparência; não constituem novos testes funcionais nem ensaios físicos. Os valores de brilho exibidos são exemplos do arquivo na abertura.
- Instruções técnicas de mapa, validação e perfis preservadas em QLC Data/wiki/tecnico/, com redirecionamento pelos nomes anteriores. Elas não integram o manual dos operadores.
- Edição completa anterior preservada em QLC Data/wiki/historico/manual-completo-2026-10-03/; versões anteriores continuam no histórico original.
- Os operadores usam instruções curtas por tela. Ritmos aguardam liberação; CALIBRAR continua desabilitado e movimento exige aparelhos liberados no local.
- gerar-manual.py reproduz os PDFs/HTML com as imagens incorporadas. Os seis capítulos selecionados são a fonte do guia impresso.
- O arquivo de iluminação, perfis e relatórios funcionais existentes não foram alterados. A liberação técnica e física continua pendente.

## Pendências

1. Investigar a divergência de cor durante ritmos e aprovar a bateria completa sem alterar asserções para fazê-la passar.
2. Ensaiar fisicamente cores independentes, níveis, ritmos/recuperação, apagar e retomar; liberar cada recurso conforme resultado.
3. Conferir modos, endereços, interface USB, cabos e terminação no computador de operação.
4. Instalar/calibrar os moves e seus percursos; habilitar somente focos aprovados e incorporar calibrações ao gerador antes de regenerar.
5. Obter as tabelas completas dos canais ainda não documentados, especialmente a roda de cores dos moves.
6. Conferir o manual impresso com o responsável, treinar voluntários e preencher a ficha de liberação.
7. Publicar o rascunho do ambiente e verificar restauração em uma nova tarefa quando necessário.

## Regra de continuidade

Atualize este documento ao terminar uma alteração, distinguindo fonte documental, teste no motor, simulação e ensaio físico. Não declare calibração, treinamento ou teste físico concluído sem confirmação do operador. O gerador da console substitui cenas/controles; preserve alterações manuais e calibrações antes de usá-lo.

## Preparação da integração Holyrics — 05/10/2026

- Branch de trabalho: `feat/integracao-holyrics`, criada localmente a partir de `work`.
- Ambiente informado pelo usuário: Holyrics 2.29.1 e QLC+ no mesmo computador com Windows 10.
- Caminho proposto para o primeiro teste: conexão WebSocket local direta. A documentação oficial do Holyrics registra receptor `ws` e `h.ws` desde 2.23.0: https://github.com/holyrics/Scripts/blob/main/InputParam.md e https://github.com/holyrics/jslib#wsreceiver-cacheid-modeltocreate. O cliente retornado permite envio de texto: https://github.com/holyrics/jslib/blob/main/doc/pt/WebSocketClient.md.
- O material do QLC+ 5.2.2 preservado em `QLC Data/wiki/qlc-5.2.2-source/` e o cliente `qlc-native-api.cjs` documentam o endpoint `/qlcplusWS`. A porta deve ser conferida na instância Windows; 18765 pertence ao cliente de teste cloud e não é uma configuração confirmada do computador de operação.
- Escopo inicial recomendado: acionamento manual das cenas de CULTO, começando por uma cena em cópia sem saída física. Depois validar comandos repetidos, troca de cenas, preservação de níveis/direção, falha de conexão e retomada manual. Ritmos continuam aguardando liberação.
- Na preparação inicial, nenhum teste com Holyrics, conexão ao Windows ou ensaio físico foi executado. A proposta de conexão direta tinha base documental. Nenhuma alteração no arquivo de iluminação foi realizada.

### Protótipo e validação na nuvem

- Implementados `integracoes/holyrics/culto.js`, guia Windows e gerador de cópia/ZIP sem Input/Output. O script usa as sete funções existentes de CULTO (192–198), confere seus nomes/IDs e o tipo Script selecionado. TESTE só consulta. APAGAR LUZES e efeitos não fazem parte do protótipo.
- Uma conexão WebSocket por acionamento; timeout de 5 segundos; logs de envio/falha; sem fila ou repetição automática. A API de acionamento não confirma conclusão: o operador deve conferir a resposta no QLC+. Comandos simultâneos de ações diferentes não foram liberados.
- `integracoes/holyrics/validar.cjs` executou o próprio script com adaptação da API `h` em Node 24, contra o QLC+ 5.2.2 Linux real na porta de teste 18767. As 17 verificações passaram: bloqueios por mapa/tipo incompatíveis, timeout, desconexão e falha de envio; comando fora do escopo; TESTE sem acionamento; cópia sem Input/Output; consulta no motor; posições Pan/Tilt distintas com bytes finos; sete cenas iguais aos botões nativos, preservando níveis/direção e aceitando repetição. Evidência em `integracoes/holyrics/validacao.json`.
- A geração preserva o DOCTYPE Workspace exigido pelo carregador QLC+. Comparação estrutural confirmou que a cópia difere do projeto somente pela remoção das associações Input/Output. Sintaxe dos dois scripts JavaScript e `git diff --check` passaram.
- O arquivo de iluminação original, perfis e USB não foram alterados. Nenhuma saída física foi usada. A execução no Holyrics 2.29.1 Windows, a configuração do receptor, falha/retomada no aplicativo real e o ensaio físico permanecem pendentes.

### Ajuste ao editor de módulos do Holyrics

- O usuário confirmou acesso à interface Web pelo navegador do PC. Ao inserir o JavaScript, relatou `java.lang.NoSuchMethodException: info`.
- O protótipo inicial fornecia `foo()` como função avulsa. O erro indica uma chamada a `info()`, exigida pelo editor de módulos; a estrutura foi conferida em https://github.com/holyrics/JSCommunity/blob/main/src/modules/example/example.js.
- `culto.js` agora declara `info()` e `actions()`, expondo TESTE e as sete cenas no módulo IEVVA — Iluminação. Cada botão passa sua cena diretamente à função, sem alterar a variável global CENA. O guia e o ZIP foram atualizados para instalação do módulo completo.
- A validação automatizada passou a chamar as ações retornadas por `actions()` e conferir os metadados de `info()`.

### Confirmação do usuário no Windows

- O usuário confirmou que, após a correção, os botões no Holyrics enviaram comandos ao QLC+. Isso confirma o funcionamento básico do módulo no ambiente informado (Holyrics 2.29.1, Windows 10, mesmo PC).
- O relato não discrimina quais cenas foram testadas, o arquivo carregado ou a presença de saída DMX. Não equivale à validação física das luzes, nem confirma preservação de níveis/direção ou falha/retomada no Windows.
- Próximo ensaio: conferir cada cena e sua repetição, preservar brilho/direção ajustados manualmente, verificar perda/retomada de conexão e controle manual. Registrar separadamente o resultado nos aparelhos. Gatilhos automáticos e ritmos continuam fora do escopo validado.

### Testes de operação confirmados pelo usuário

- O usuário confirmou a conclusão dos testes propostos no Windows: cada cena e acionamento repetido, preservação de brilho/direção, falha e retomada da conexão sem disparo automático ao reabrir o QLC+. Confirmação relatada pelo usuário, sem novos testes executados pelo agente ou evidências capturadas do PC.
- O ensaio físico permanece pendente porque os equipamentos ainda não estão montados. O funcionamento nos aparelhos, USB-DMX e a calibração física não estão validados.
- Automação por música/momento do culto pode ser desenvolvida e ensaiada sem saída física, após definir os eventos e o comportamento desejados. Nenhum gatilho automático foi implementado ou liberado nesta confirmação.

### Ampliação autorizada da integração

- O usuário autorizou modos automático/manual, indicador de conexão, configuração pela interface, gatilhos por momento, ensaio completo sem equipamentos e publicação da branch no repositório. Excluiu gatilhos por música.
- O módulo mantém `info().id = ievva.qlc.culto`. `settings()` permite escolher receptor WebSocket e seis pares título/cena. Os momentos usam exclusivamente `displaying / any_title_subitem`, comparando `evt.title` ao título inteiro configurado. Não há listeners de música/slides nem detecção por nome de música. Fonte do evento: https://github.com/holyrics/jslib#titleinfo.
- Inicialização/recarregamento em MANUAL. Ativar AUTOMÁTICO não envia cena imediatamente. Entrar em um item de um momento conhecido envia uma vez; os subitens seguintes não repetem. MANUAL cancela validação de envio automático pendente, sem desfazer comando já transmitido. Os botões de cena assumem MANUAL; retomada automática é explícita.
- Monitor a cada 5 segundos consulta somente o mapa do projeto; indicador ONLINE/FALHA/NÃO VERIFICADO, com expiração após 12 segundos. Configuração, modos e status usam APIs documentadas do Holyrics 2.29.1. Validação impede títulos ambíguos. Acionamentos concorrentes são descartados, sem fila; intervalo mínimo de 350 ms após envio. Entradas que falham não são repetidas após reconexão.
- As **28 verificações** passaram com adaptação da API `h` em Node 24 e QLC+ 5.2.2 Linux real, numa cópia sem Input/Output. Incluem falhas, modos/configuração/monitor, cancelamento manual antes do envio, sete cenas preservando brilho/Pan/Tilt com bytes finos e ensaio de seis momentos com tomada manual e retomada explícita. Evidências: `integracoes/holyrics/validacao.json` e `ensaio-resultado.json`.
- `ENSAIO.md` orienta o ensaio completo no PC. `ensaio-culto.json` contém uma sequência de teste, não a programação oficial. O ZIP inclui módulo, cópia sem saída e cinco perfis para uso sem instalar Python no Windows. Fonte original, equipamentos, endereços, USB e perfis não foram modificados.
- Pendente: conferir os recursos novos na instalação Windows, especialmente o evento de títulos da programação e o indicador visual. A confirmação do usuário no Windows aplica-se à versão básica anterior. O ensaio automatizado usa o motor Linux e não substitui Holyrics real nem o ensaio físico, pendente da montagem.
- Publicação concluída: implementação commitada em `8312c0f` e branch `feat/integracao-holyrics` enviada a `origin` com rastreamento remoto. Repositório: https://github.com/Isaque04-Chaves/Church-Lighting-IEVVA/tree/feat/integracao-holyrics. Nenhum merge na branch principal foi realizado.

## Centralização do plano 2D — 05/10/2026

As posições X/Z dos 24 ícones foram deslocadas em −150 mm, compensando metade dos ícones de 300 × 300 mm: o QLC+ ancora os ícones pelo canto superior esquerdo. O conjunto permanece com as mesmas linhas, ordem e espaçamento, agora com margens simétricas na grade de 5 × 3 m. Trata-se somente do desenho do monitor; não representa levantamento físico nem altera DMX, movimentos, funções, console ou USB. Comparação XML confirmou mudanças apenas em XPos/ZPos dos FxItem. Perfis passaram pelo XSD e patch manteve 24 aparelhos/260 canais sem sobreposição. Captura real do plano 2D no QLC+ 5.2.2, numa cópia sem Input/Output, confirmou o alinhamento; as quatro margens do conjunto são de 250 mm. Não foram executadas novas baterias funcionais ou ensaios físicos. Após apresentação da captura para conferência, o usuário autorizou o commit da centralização.
