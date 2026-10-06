# Holyrics → QLC+ — IEVVA

Módulo para Holyrics **2.29.1**, QLC+ **5.2.2** e Windows 10, com os dois programas no mesmo PC. Aciona as funções existentes de CULTO por WebSocket. Não escreve diretamente em DMX nem muda brilho ou direção.

## Instalar ou atualizar

1. Use inicialmente a cópia sem DMX do [pacote de teste](holyrics-teste-sem-dmx.zip). Extraia tudo na mesma pasta e mantenha os cinco `.qxf` junto de `ievva-teste-sem-dmx.qxw`. Não restaure saídas nessa cópia.
2. No QLC+, abra a cópia e vá a **Ações → Rede → Configuração do servidor** (`Actions → Network → Server setup`). Selecione **Web server** e clique **Start server**. A porta padrão é **9999**. Confira a Virtual Console em modo de operação e a ausência de entradas/saídas.
3. Abra `http://127.0.0.1:9999` no navegador do PC. No Holyrics, mantenha/crie o receptor WebSocket genérico **QLC_IEVVA**, com destino `ws://127.0.0.1:9999/qlcplusWS`.
4. No editor do módulo **IEVVA — Iluminação**, substitua todo o código por `culto.js` e salve. Inclua `info()`, `settings()`, `actions()` e as demais funções. Atualize o módulo existente, mantendo seu ID; não mantenha cópias duplicadas ativas.
5. Clique em **CONFIGURAÇÕES**, selecione seu receptor WebSocket e confira os títulos/cenas dos seis momentos. Depois clique em **CONEXÃO / TESTE**. A consulta não aciona uma cena.
6. O módulo inicia em **MANUAL**. Teste os botões de cena e depois o roteiro de `ENSAIO.md` antes de usar o automático durante um culto.

A interface de configuração usa a estrutura oficial de módulos. Os novos campos, indicador e evento de títulos ainda precisam ser conferidos visualmente no Holyrics Windows; o teste automatizado adapta a API `h` em Node.

Caso precise escolher uma porta diferente, feche a instância anterior e configure um atalho do Windows: em **Propriedades → Destino**, acrescente `--web --web-port 9999` depois do caminho do executável entre aspas. Troque 9999 pela porta desejada e atualize o receptor.

## Manual, automático e conexão

- **MANUAL:** suspende gatilhos e invalida um envio automático que ainda esteja em validação. Não altera a cena atual. Um comando já enviado ao QLC+ não pode ser desfeito pelo botão de modo.
- **AUTOMÁTICO:** passa a aceitar as próximas entradas em momentos conhecidos. Ativar o modo não envia uma cena imediatamente nem reaplica o momento atual. Ao reiniciar/recarregar o módulo, ele volta a MANUAL.
- **Botões de cena:** assumem modo MANUAL e enviam a cena indicada. Para retomar os momentos, clique explicitamente em AUTOMÁTICO.
- **CONEXÃO / TESTE:** consulta o mapa de funções. O indicador mostra ONLINE, FALHA ou NÃO VERIFICADO. Uma consulta de monitoramento ocorre a cada 5 segundos e não aciona luzes. Informação com mais de 12 segundos ou de outro receptor fica NÃO VERIFICADO.
- **CONFIGURAÇÕES:** permite selecionar o receptor e associar cada momento a uma das sete cenas existentes, sem editar JavaScript.

Há somente um acionamento em andamento, com intervalo mínimo de 350 ms após envio. Um acionamento concorrente é descartado e registrado, sem fila. Se assumir manual enquanto um automático ainda está em validação, espere a consulta terminar e pressione a cena novamente caso o primeiro clique tenha sido descartado. O modo manual vale imediatamente para bloquear novos gatilhos.

Cada envio confere nomes/IDs do projeto e o tipo Script da cena escolhida. A API não confirma conclusão; “comando enviado” exige conferir a resposta no QLC+. Timeout de 5 segundos. Não há reenvio por reconexão. O monitor registra falhas estáveis somente na primeira ocorrência/mudança.

## Momentos do culto

O módulo acompanha o evento documentado **`displaying / any_title_subitem`**: quando um item de uma seção da programação é exibido, o Holyrics informa seu título em `evt.title`. Ele compara o título inteiro às configurações, ignorando acentos, caixa e espaços nas extremidades.

| Título padrão da seção | Cena padrão |
| --- | --- |
| RECEPÇÃO | RECEPCAO |
| LOUVOR | LOUVOR |
| PREGAÇÃO | PREGACAO |
| ORAÇÃO | ORACAO |
| AVISOS | AVISOS |
| ENCERRAMENTO | ENCERRAMENTO |

Crie/use seções de título na programação com esses nomes, ou configure os nomes reais da igreja no módulo. Entre em um item dentro da seção para gerar o evento. Apenas selecionar/editar um título não é tratado como início do momento. A existência dos eventos de títulos é documentada; o procedimento visual de criação/exibição da seção deve ser conferido na instalação Windows.

Ao entrar em um momento, a cena correspondente é enviada uma vez. Os outros itens na mesma seção não repetem a cena. Um título desconhecido não envia nada e encerra a identificação do momento anterior. Título vazio nas configurações desativa aquele momento; títulos repetidos impedem ativar AUTOMÁTICO.

Não existe listener de música, de slide de música nem detecção de música por nome. O evento de seção pode acontecer ao exibir qualquer subitem dentro dela; a decisão é pelo **título do momento**, independentemente do conteúdo desse subitem.

Uma entrada que falhar ou for descartada por operação em andamento não fica pendente. Os próximos subitens do mesmo momento não fazem uma tentativa automática. Use um botão de cena, ou reative explicitamente AUTOMÁTICO e entre novamente no item do momento, para uma nova tentativa.

## Cenas e limites

| Cena | Função QLC+ | Botão nativo |
| --- | ---: | ---: |
| RECEPCAO | 192 | 9 |
| LOUVOR | 193 | 12 |
| PREGACAO | 194 | 15 |
| ORACAO | 195 | 18 |
| AVISOS | 196 | 21 |
| ENCERRAMENTO | 197 | 24 |
| LUZ BRANCA | 198 | 27 |

O mapeamento configurável vale para os momentos automáticos. Os botões manuais mantêm suas cenas nominais. ENCERRAMENTO é uma cena, não APAGAR LUZES. Apagar, BLACKOUT, ritmos, fumaça e movimentos automáticos continuam fora do módulo. As saídas USB, perfis e o arquivo de operação não foram alterados.

Use o projeto desta branch: a conferência de nomes/IDs não comprova que outro arquivo tem conteúdo de funções equivalente. Autenticação Web do QLC+ não foi integrada. `127.0.0.1` limita o destino do cliente ao PC, não a escuta do servidor. Para o celular, use o IPv4 do PC com porta 9999 na mesma rede; mantenha 127.0.0.1 no receptor Holyrics.

## Ensaio, evidências e reprodução

- `ENSAIO.md` descreve o ensaio de um culto completo, sem aparelhos. `ensaio-culto.json` é o roteiro reproduzível de seis momentos; não é a programação oficial da igreja.
- `python preparar-teste.py` gera a cópia e o ZIP com biblioteca padrão Python. O Windows não precisa de Python para usar o pacote pronto.
- Com Node 24, Python 3 e um QLC+ iniciado **sem Input/Output**, execute `node validar.cjs --port PORTA --workspace teste-sem-dmx/ievva-teste-sem-dmx.qxw`. Informe o arquivo realmente carregado. A API não comprova o caminho aberto no processo; o teste verifica o XML indicado.
- `validacao.json` registra os testes de falha, modo/configuração, sete cenas no motor e ensaio completo. `ensaio-resultado.json` detalha a sequência. O teste executa o próprio módulo com adaptação da API `h`, contra o motor real Linux. Não executa Holyrics nem testa aparelhos.
- O usuário confirmou os testes básicos da versão anterior no Holyrics Windows: cenas/repetição, brilho/direção e perda/retomada. A versão ampliada requer conferência dos novos recursos no Windows. O ensaio físico aguarda montagem dos equipamentos.

Após montagem, o responsável deve ensaiar no arquivo vigente com a saída USB existente. Não substitua o arquivo de operação pela cópia sem DMX. Ritmos mantêm sua pendência de validação.

Fontes oficiais: [módulos e eventos](https://github.com/holyrics/JSCommunity/tree/main/src/modules), [exemplo de módulo](https://github.com/holyrics/JSCommunity/blob/main/src/modules/example/example.js), [InputParam](https://github.com/holyrics/Scripts/blob/main/InputParam.md), [StatusView](https://github.com/holyrics/Scripts/blob/main/StatusView.md), [h.ws](https://github.com/holyrics/jslib#wsreceiver-cacheid-modeltocreate), [TitleInfo](https://github.com/holyrics/jslib#titleinfo). Protocolo QLC+ conferido nos fontes 5.2.2 preservados em `QLC Data/wiki/qlc-5.2.2-source/`.
