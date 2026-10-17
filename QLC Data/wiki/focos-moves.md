# Focos dos MOVEs — configuração no projeto

[Guia dos operadores](../README.md)

Em **MOVIMENTO AVANÇADO → AJUSTES DOS MOVEs → POSICOES**, selecione o destino e ajuste Pan/Tilt de cada aparelho (0–100%). Para digitar valores exatos, use EDITAR POSIÇÕES na página web de operadores. Na aba MOVIMENTOS, chame o destino para testar. Salve o projeto no QLC+ para preservar os oito pares de cada destino.

| Foco | Conferir no local |
| --- | --- |
| Ministro | Posição de quem ministra |
| Igreja | Área da plateia |
| Músicos | Posições dos músicos |
| Púlpito | Posição do púlpito |
| Laterais Cruzadas | Posição gravada pelo operador |
| Laterais | Laterais do palco |
| Teto | Área escolhida do teto |
| Frente do Altar | Posição gravada pelo operador |

**Os indicadores superiores e o editor usam a mesma porcentagem.** Depois de chamar a cena, os valores devem coincidir quando a posição estiver dentro dos limites (por exemplo, Pan50% e Tilt50% no meio da faixa nas duas áreas). Editar uma cena ou selecionar outro destino não move os equipamentos; os indicadores continuam mostrando a posição atual até chamar o foco. Se o valor gravado exceder os limites, a saída e o indicador ficam na borda permitida; a memória não é sobrescrita.

As oito posições físicas calibradas foram preservadas. O editor usa escalas relativas: Pan 50% = DMX170; Tilt 0/50/100% = DMX17/72/127. O zero físico do Tilt continua DMX127, representado em 100%. Os [limites em graus](limites-graus.md) são aplicados também aos focos. O controle manual inverte somente Pan em torno de 170; os percentuais não são ângulos. As memórias de Pan foram convertidas à escala relativa, preservando os alvos físicos dentro de Pan130–210; Tilt permanece em17–127. As cenas de foco liberam os grupos sincronizados e alteram somente posição, mantendo luz e efeitos. Os seis antigos slots CALIBRAR continuam vazios apenas por compatibilidade; os controles ativos são os oito focos editáveis.
