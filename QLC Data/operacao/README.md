# Seleções e bordas

A aba visível e o programa que está aceso são estados independentes. Esta pasta contém os dados de seleção e as partes do roteador que mantêm a indicação de qual botão foi escolhido.

| Fonte | Uso |
|---|---|
| [selecoes.json](selecoes.json) | Cada item registra widget, função, rótulo e valor do grupo. Há nove grupos. |
| [selecoes-roteador.js](selecoes-roteador.js) | Lê os pedidos, mantém a seleção corrente e publica mudanças no banco de retorno. |
| [borda-par.js](borda-par.js) | Mantém uma única cena de borda ativa e encerra as demais ao trocar o valor. |
| [atualizar-selecoes.py](atualizar-selecoes.py) | Ferramenta de transformação do projeto. Examine a revisão de entrada e os pontos de integração antes de utilizá-la. |

## Contrato

A ordem dos nove grupos é Culto, cor de PAR, temperatura de COB, cor de estrobo, ritmo geral, ritmo de PAR, ritmo de COB, ritmo de estrobo e borda. A lista `signals` em [selecoes.json](selecoes.json) associa cada grupo a um atributo interno do QLC+. Culto e as três famílias de cor usam 968. Os quatro ritmos usam 969. Em ambos os casos, os atributos são 1, 2, 5 e 6. O atributo 4 continua reservado ao nível geral. Os emissores gravam a escolha diretamente, inclusive zero para limpar uma seleção. Cada novo toque continua acionando a função correspondente. Em Culto e cor de estrobo, o bit 64 permite repetir a mesma escolha e reaplicar o branco depois de um ajuste manual.

O banco 45 do U3 publica a escolha para os monitores das cinco páginas. O antigo banco 44 permanece reservado. Seus valores transitórios não podem voltar a selecionar botões. A cor real e o nível resultante também dependem de dimmer, geral, cena em andamento e Blackout.

**Exceção da borda** — a integração vigente usa o atributo 1 de 982 para a escolha. As funções 627–632 publicam valores 1–6. O valor 1 chama a cena 892 para desligar. De 2 a 6, o seletor 899 escolhe as cenas 893–897 para Borda 1 a 5. Ele troca a cena só quando muda a seleção. A velocidade está em CH10, separada do desenho em CH9. Mantenha o indicador e o seletor ligados ao mesmo pedido.

## Como revisar uma alteração

1. Compare o botão, a função e o valor no JSON com o [mapa de comandos](../wiki/revisao-comandos.md). Considere as transformações dos emissores em `ressonancia/integracao.py`. A tabela de grupos não contém toda a lógica do projeto.
2. Se editar o trecho do roteador, revise a função 643 incorporada e o [procedimento de geração](../../CONTRIBUTING.md). Evite reaplicar um migrador histórico diretamente à mesa.
3. Em cópia, compare o indicador no navegador e o valor DMX de saída. Para a borda, percorra 1 → 5 → 2 → OFF, repita OFF e volte a uma cor. Confira o retorno após mudar de aba, o CH9 de todos os PARs e a independência de CH10.
4. Para cores e ritmos, inclua o retorno a Culto, Parar efeitos, Luz contínua e um acesso de leitura em outro dispositivo. Para intensidade, verifique redução após Todos 100%.
