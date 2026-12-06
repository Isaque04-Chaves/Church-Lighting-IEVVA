# Leitura do espelho — 06/12/2026

QLC+ 5.2.2 em cópia isolada. Saída Art-Net de127.0.0.1 exclusivamente para127.0.0.2, sem aparelhos.

Antes da correção, Louvor apresentou quedas curtas de cor/temperatura nos quadros completos, sem iniciar Ressonância. A leitura de `preGMValue` pode coincidir com o reset HTP anterior à mistura dos faders. O motor replicava esses zeros.

A correção exige leituras completas consecutivas iguais e confirma quedas a zero de dimmer/RGBW na iteração seguinte. Zeros estáveis continuam permitidos, sem alterar estrobo/modos discretos, posições ou BLACKOUT. Há uma iteração nominal de40ms a mais na borda de apagamento de dimmer/RGBW. A primeira tentativa, apenas com snapshots iguais, passou nas cenas estáticas, mas ainda falhou em CH286 no ensaio de ritmos; a confirmação temporal foi acrescentada e o ensaio completo repetido.

`ritmos.json`:28 ritmos aprovados, incluindo preservação de cores, escopo, piso de Cauda e recuperação dos níveis. `auditoria.json`: auditoria estática e pacote íntegros, calibrações preservadas. `culto-estavel-ensaio-inicial.json`: três cenas com1.000 quadros estáveis cada; a última asserção exigia indevidamente dimmer zero mesmo com RGBW apagado e barras manuais em173. O teste foi corrigido para conferir ausência de luz (dimmer ou todas as fontes em zero), sem alterar a iluminação do projeto. `apagamento.json` registra a repetição dessa verificação.

A confirmação com SL1000 e aparelhos físicos permanece pendente; nenhum ensaio físico foi executado pelo agente.
