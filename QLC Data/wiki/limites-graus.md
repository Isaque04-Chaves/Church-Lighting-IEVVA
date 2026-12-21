# Pan e Tilt • referência relativa

A interface usa porcentagens da faixa útil. Os números são referências DMX do equipamento. Converter para graus exigiria a curva angular específica do modelo. O operador não precisa digitar limites.

| Eixo | 0% | 50% | 100% | Limite em 16 bits |
|---|---|---|---|---|
| Pan, CH1 + CH2 | 210 | 170 | 130 | 33280 a 53760 |
| Tilt, CH3 + CH4 | 17 | 72 | 127 | 4352 a 32512 |

Para um percentual `p`, a referência contínua antes da quantização é `210 − 0,8 × p` em Pan e `17 + 1,1 × p` em Tilt. Os bytes finos representam as frações. A posição composta é `256 × principal + fino`. Compare a posição completa ao cruzar de um valor principal para o próximo. Fino 255 seguido de 0 pode representar um único passo.

Abertura e centro fixo usam **170 / 0 / 127 / 0** em CH1–4. O centro de Pan aparece no meio do pad. O zero físico de Tilt aparece em 100%. Centro visual do intervalo de Tilt é 72. Em Movimentos, Centralizar os Quatro usa a [memória 874](focos-moves.md). O centro fixo pertence ao avançado, função 382.

## Inversão e simetria

Pan já decresce de 210 para 130. Aplique a inversão uma vez no roteador. Para obter o outro lado de um grupo espelhado use `340 − Pan` sobre a posição contínua, preservando a resolução fina e limitando ao intervalo. Tilt acompanha o valor do par. O espelho de Pan e a inversão do eixo manual são operações diferentes.

**Exemplo** — 25% de Pan e 50% de Tilt correspondem a 190 e 72. No aparelho espelhado, o resultado é 150 e 72. Evite acrescentar nova inversão no navegador ou no widget. Na manutenção, confira pad, campo de edição e saída DMX separadamente.

[Voltar ao guia](../README.md)
