# Estado do projeto

Atualizado em **05/10/2026 (America/Sao_Paulo)** após ajuste do console para Full HD, controle web para celular e diagnóstico da medição dos ritmos. Os relatórios desta revisão têm instante UTC já em 06/10. Não houve ensaio físico.

## Objetivo

Operar a iluminação da Igreja IEVVA com QLC+ e treinar voluntários com uma documentação única, atual e imprimível. Permitir continuidade pelo repositório e ambiente cloud, sem depender de chats locais.

## Projeto vigente

- QLC+ 5.2.2; arquivo: QLC Data/infraestrutura-24-aparelhos-centralizado.qxw.
- 24 equipamentos: 22 luzes e duas máquinas de fumaça sem emissão na console.
- Universo 1, 260 canais ocupados, último endereço 376.
- Quatro páginas: CULTO, PAR LED, OUTRAS LUZES e MOVIMENTO; 390 funções no arquivo inspecionado.
- Intensidade por barras nativas de canal, controles por grupo e geral; cenas de cor separadas do brilho.
- Cenas de culto reaplicam cores e preservam barras de nível/direção dos moves. PARs têm escolha independente de cor.
- Seis padrões de ritmo para cinco alvos. Funcionamento previsto: um ritmo por vez, variando somente dimmer e recuperando níveis ao parar. A medição pela API expunha quadros intermediários. Duas baterias completas passaram lendo quadros ArtDMX finalizados no loopback; uso nos aparelhos ainda depende de ensaio e liberação local.
- Quatro pads Pan/Tilt de 16 bits, liberação manual e centralização; sincronização automática antiga foi retirada.
- Focos reservados continuam vazios e desabilitados até calibração física.
- Perfis, equipamentos, endereços e saída USB não foram alterados na revisão documental.

## Ambiente cloud e verificações executadas

QLC+ 5.2.2 compilado da tag oficial, commit 87a7cdedc00b01cf9f882176d1194d38229bcc43, com Qt 6.8.2. Dependências instaladas em /workspace/.cloud-setup, com verificação APT/TLS preservada; script de instalação reexecutado com sucesso. install_script e start_skill salvos no rascunho do ambiente. Publicação/restauração em outra tarefa não foram verificadas.

As instâncias de teste usaram cópias sem saídas físicas. Passaram os cinco perfis pelo XSD oficial, patch de 24 aparelhos/260 canais sem sobreposição, carregamento do motor, interface Web e resposta das quatro páginas. Quatro testes de movimento/geral passaram.

**Histórico de 03/10/2026:** a bateria completa pela API falhou duas vezes: após 24 verificações na primeira, em MOVES:PULSO SUAVE; após 12 na segunda, em COB:PULSO SUAVE. Ambas detectaram alteração inesperada no canal 4 (azul do PAR 01). A causa não havia sido estabelecida naquele momento; o diagnóstico posterior desta revisão está abaixo. Uma bateria isolada passou em dez verificações; 12 repetições isoladas de transição rápido→pulso preservaram a cor do PAR 01. Isso não equivale à aprovação da bateria completa.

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

1. Ensaiar e liberar os ritmos nos aparelhos; na nuvem, duas baterias completas passaram com quadros finalizados. Usar a medição por quadros nos próximos testes, pois a API preGM pode retornar valores intermediários.
2. Ensaiar fisicamente cores independentes, níveis, ritmos/recuperação, apagar e retomar; liberar cada recurso conforme resultado.
3. Conferir modos, endereços, interface USB, cabos e terminação no computador de operação.
4. Instalar/calibrar os moves e seus percursos; habilitar somente focos aprovados e incorporar calibrações ao gerador antes de regenerar.
5. Obter as tabelas completas dos canais ainda não documentados, especialmente a roda de cores dos moves.
6. Conferir o manual impresso com o responsável, treinar voluntários e preencher a ficha de liberação.
7. Instalar o controle web no computador da mesa e conferir telefone físico, navegador e rede local; revalidar restauração e inicialização do ambiente quando necessário.

## Regra de continuidade

Atualize este documento ao terminar uma alteração, distinguindo fonte documental, teste no motor, simulação e ensaio físico. Não declare calibração, treinamento ou teste físico concluído sem confirmação do operador. O gerador da console substitui cenas/controles; preserve alterações manuais e calibrações antes de usá-lo.

## Centralização do plano 2D — 05/10/2026

As posições X/Z dos 24 ícones foram deslocadas em −150 mm, compensando metade dos ícones de 300 × 300 mm: o QLC+ ancora os ícones pelo canto superior esquerdo. O conjunto permanece com as mesmas linhas, ordem e espaçamento, agora com margens simétricas na grade de 5 × 3 m. Trata-se somente do desenho do monitor; não representa levantamento físico nem altera DMX, movimentos, funções, console ou USB. Comparação XML confirmou mudanças apenas em XPos/ZPos dos FxItem. Perfis passaram pelo XSD e patch manteve 24 aparelhos/260 canais sem sobreposição. Captura real do plano 2D no QLC+ 5.2.2, numa cópia sem Input/Output, confirmou o alinhamento; as quatro margens do conjunto são de 250 mm. Não foram executadas novas baterias funcionais ou ensaios físicos. Após apresentação da captura para conferência, o usuário autorizou o commit da centralização.

## Console Full HD e controle web — revisão de 05/10/2026

- A janela de operação de 1920 × 1080 usa uma console de 1888 × 1040, descontando abas e faixa lateral em modo kiosk. Foram ampliadas geometrias e fontes, sem alterar funções, valores iniciais, calibrações, monitor 2D, perfis, patch ou saída USB. organizar-console.py dimensiona a console existente e não recria funções.
- controle-web/operadores.html reorganiza os widgets originais em layout fluido: cartões com cor e nível por PAR, grupos empilhados no celular, pads de toque e PARAR EFEITOS/BLACKOUT fixos no topo. Bloqueia controles durante desconexão, não guarda comandos offline e preserva CALIBRAR bloqueado. A instalação exige copiar os três arquivos de apresentação para a pasta web do QLC+ 5.2.2 no computador da mesa; o projeto .qxw sozinho não os instala.
- A causa das falhas anteriores é uma leitura intermediária de preGM na API enquanto a thread do universo recompõe os canais de intensidade. Uma comparação simultânea registrou divergência em uma de 500 consultas, com 504 quadros de saída mantendo as cores. O motor oficial não foi modificado.
- validar-console-nativa.cjs --artnet usa somente quadros completos enviados de 127.0.0.1 para 127.0.0.2:6454, em cópia sem outras saídas ou entradas. As asserções de cores, grupo, modulação e restauração foram mantidas e verificam todos os quadros recebidos durante cada período de observação. Duas baterias de 37 verificações passaram, incluindo os 30 ritmos. Os quatro testes de movimento também passaram. Evidências de 03/10 permanecem preservadas; as novas ficam em wiki/evidencias/2026-10-06-console-web/.
- Chromium passou nas quatro páginas em 360 × 800, 390 × 844, 768 × 1024 e 1920 × 1080: sem rolagem horizontal, 27 faders/quatro pads preservados e alvos de pelo menos 44 × 44 px. Toques em cenas, cores, níveis e pads, BLACKOUT, parada e reconexão foram conferidos numa instância sem Input/Output.
- Capturas nativas Full HD e prints web foram atualizados; o guia permanece simples para os operadores. Wi-Fi da igreja, Safari/iPhone, Windows, telefone físico, USB-DMX, calibração e percursos reais não foram validados.

- As instruções reutilizáveis install_script/start_skill foram atualizadas no rascunho: compilação do plugin ArtNet oficial, instalação da apresentação web e startup opcional --artnet restrito ao loopback. O startup atualizado foi executado e confirmou quatro páginas, recursos web e quadros completos locais. Salvar o rascunho não publica o ambiente; a ativação exige revisar/salvar e publicar nas configurações.
