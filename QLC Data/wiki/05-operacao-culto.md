# CULTO — cenas e brilho geral

[Guia dos operadores](../README.md)

![Tela CULTO da Virtual Console](imagens/console/culto.png)

## Escolha a cena

![Paletas aproximadas dos PARs e painéis por cena](imagens/console/paletas-culto.svg)

| Momento | PARs e painéis | Quatro MOVEs |
| --- | --- | --- |
| Recepção | Cobre nas laterais e âmbar mais claro no centro. | Apagados |
| Louvor | Azul, violeta e magenta nos PARs. Os painéis dos estrobos completam o fundo em azul e violeta contínuos. | Ministro |
| Pregação | Fundo discreto, com azul acinzentado nas pontas e uma faixa quente no centro. | Púlpito |
| Oração | Índigo e lavanda com pouco branco e menos brilho no fundo. | Frente do Altar |
| Avisos | Azul-petróleo e ciano com branco suave. | Púlpito |
| Encerramento | Turquesa nas pontas e verde-jade mais claro no centro. | Frente do Altar |
| Cantata | Verde-esmeralda nas pontas até verde-lima no centro. Painéis em vermelho contínuo. | Onda em âmbar |

Nas sete cenas, os 16 PARs formam uma única fileira. O degradê é simétrico, das pontas (01 e 16) até o centro (08 e 09). O brilho e os focos usam **0,7 s**. A cor acompanha o momento. Nas seis cenas anteriores a Cantata, o par central dos COBs fica um pouco mais próximo do neutro nas cenas com temperatura marcada. Em Cantata os quatro COBs usam somente branco quente.

| Cena | Branco dos COBs | Transição de cor |
| --- | --- | --- |
| Recepção | Quente | 1,25 s |
| Louvor | Frio | 0,88 s |
| Pregação | Neutro | 1,08 s |
| Oração | Quente | 1,65 s |
| Avisos | Levemente frio | 0,92 s |
| Encerramento | Levemente quente | 1,45 s |
| Cantata | Quente | 0,70 s |

**Cantata** inicia a coreografia Onda. Para encerrar o movimento, use **Parar efeitos** ou chame outra cena de Culto. Ao sair de Ressonância, aguarde a passagem de **2,6 s**.

## Operar esta tela

| Controle na imagem | O que fazer |
| --- | --- |
| Botões RECEPCAO, LOUVOR, PREGACAO, ORACAO, AVISOS, ENCERRAMENTO, CANTATA e LUZ BRANCA | Escolha a cena combinada para o momento. Os MOVEs acendem a 100% exceto em Recepção |
| Barra NIVEL no quadro GERAL, à direita | Ajuste o brilho de todas as luzes aos poucos |
| APAGAR CULTO | Apague PARs, COBs, estrobos e os quatro MOVEs |
| BLACKOUT, no alto à direita | Suspenda a luz temporariamente; ela pode voltar ao liberar |
| PARAR EFEITOS, no alto | Encerre um ritmo e confira a volta da luz contínua |

Os MOVEs acendem e apagam com fade de **0,7 s**. Luz Branca mantém a posição atual. Todas as cenas de Culto aplicam **Uniforme** e retiram gobo e prisma, mesmo após um ajuste manual. Recepção e Apagar Culto fazem isso com os MOVEs apagados. Cantata seleciona âmbar. As demais cenas mantêm a cor atual dos feixes até o operador escolher outra em Movimentos. Para mudar o foco manualmente, use MOVIMENTOS. Para alterar os destinos das cenas, ajuste as posições em MOVIMENTO AVANÇADO e salve o projeto.

**Ritmos:** os sete botões na metade inferior aguardam liberação do responsável. BLACKOUT não é desligamento elétrico nem parada dos motores.
