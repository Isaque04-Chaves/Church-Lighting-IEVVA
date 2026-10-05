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

## Centralização do plano 2D — 05/10/2026

As posições X/Z dos 24 ícones foram deslocadas em −150 mm, compensando metade dos ícones de 300 × 300 mm: o QLC+ ancora os ícones pelo canto superior esquerdo. O conjunto permanece com as mesmas linhas, ordem e espaçamento, agora com margens simétricas na grade de 5 × 3 m. Trata-se somente do desenho do monitor; não representa levantamento físico nem altera DMX, movimentos, funções, console ou USB. Comparação XML confirmou mudanças apenas em XPos/ZPos dos FxItem. Perfis passaram pelo XSD e patch manteve 24 aparelhos/260 canais sem sobreposição. Captura real do plano 2D no QLC+ 5.2.2, numa cópia sem Input/Output, confirmou o alinhamento; as quatro margens do conjunto são de 250 mm. Não foram executadas novas baterias funcionais ou ensaios físicos. Após apresentação da captura para conferência, o usuário autorizou o commit da centralização.
