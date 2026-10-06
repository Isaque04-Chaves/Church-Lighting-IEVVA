# Ensaio completo no Holyrics — sem equipamentos

Use `ievva-teste-sem-dmx.qxw`, mantenha saídas desativadas e acompanhe o monitor DMX do QLC+. Esse ensaio valida o fluxo de operação; a resposta dos aparelhos permanece pendente.

## Preparação

- Atualize o módulo completo e selecione o receptor em CONFIGURAÇÕES.
- Confira MANUAL e clique CONEXÃO / TESTE: deve ficar ONLINE sem trocar cena.
- Monte uma programação de teste com as seções RECEPÇÃO, LOUVOR, ORAÇÃO, PREGAÇÃO, AVISOS e ENCERRAMENTO, nessa ordem. Coloque pelo menos dois itens em LOUVOR e PREGAÇÃO para conferir a repetição do evento de seção. Não configure gatilhos de músicas.
- Ajuste alguns níveis diferentes e posições dos pads no QLC+ sem saída física. Anote os valores para comparação. Mantenha ritmos desativados.

## Passagem do culto

| Passo | Ação | Resultado esperado |
| --- | --- | --- |
| 1 | Clique AUTOMÁTICO | Nenhuma cena muda imediatamente |
| 2 | Exiba um item de RECEPÇÃO | Aplica RECEPCAO; mantém brilho/direção |
| 3 | Entre em LOUVOR | Aplica LOUVOR uma vez |
| 4 | Exiba outro item dentro de LOUVOR | Nenhum novo envio de cena |
| 5 | Entre em ORAÇÃO e depois PREGAÇÃO | Aplica cada cena na entrada |
| 6 | Exiba outro item dentro de PREGAÇÃO | Não reaplica a cena |
| 7 | Clique MANUAL e entre em AVISOS | Cena permanece; gatilho suspenso |
| 8 | Clique LUZ BRANCA no módulo | Aplica a cena; permanece MANUAL |
| 9 | Clique AUTOMÁTICO | Não dispara nenhuma cena imediatamente |
| 10 | Entre novamente no item de AVISOS | Aplica AVISOS |
| 11 | Entre em ENCERRAMENTO | Aplica ENCERRAMENTO; não apaga as luzes |
| 12 | No QLC+, execute o encerramento manual combinado | Confira APAGAR LUZES separadamente; fora do módulo |

## Conexão, configuração e retomada

1. Feche o QLC+. Após a próxima consulta/timeout, o indicador deve mudar para FALHA. Entre em um momento: não deve ficar um comando aguardando reconexão.
2. Reabra a mesma cópia e espere o indicador voltar a ONLINE. Nenhuma cena deve disparar sozinha. Reexibir um subitem do momento que falhou também não deve reenviar.
3. Clique na cena desejada para retomar em MANUAL. Depois reative AUTOMÁTICO e entre novamente no momento para uma tentativa explícita.
4. Nas configurações, teste temporariamente PREGAÇÃO com título “Mensagem” e cena ORACAO. Exibir um item da seção Mensagem deve aplicar ORACAO. Restaure a configuração ao terminar.
5. Se colocar dois momentos com o mesmo título, ativar AUTOMÁTICO deve falhar. Corrija a duplicidade e confira que o módulo continua MANUAL.
6. Recarregue o módulo: deve voltar a MANUAL. Clique em CONEXÃO / TESTE para nova conferência.

Se o Holyrics não emitir `any_title_subitem` ao exibir um item na sua programação, registre qual operação foi usada e o título recebido. Os botões manuais continuam disponíveis; não substitua o evento por gatilhos de música.

## Registro no PC

Data: __________ · Operador: __________

- [ ] Receptor e indicador
- [ ] Títulos e cenas configuráveis
- [ ] Seis momentos na sequência
- [ ] Subitens não repetem envio
- [ ] Brilho/direção preservados
- [ ] Manual suspende; retomada automática explícita
- [ ] Falha/reconexão sem disparo pendente
- [ ] Reinício em MANUAL
- [ ] Configuração restaurada

Ensaio físico: **pendente da montagem**. `ensaio-resultado.json` registra somente a execução automatizada no motor Linux, sem Holyrics real ou aparelhos.
