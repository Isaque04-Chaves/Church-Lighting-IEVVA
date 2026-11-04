## Calibração física protegida — 17/10/2026

As posições do commit e7c9add foram confirmadas pelo operador como mapeadas fisicamente. O [checkpoint protegido](../calibracao/2026-10-17-e7c9add/README.md) contém o projeto original, perfis, hashes e a [tabela das 64 coordenadas](../calibracao/2026-10-17-e7c9add/tabela.md). As64 coordenadas originais foram preservadas;16 novas memórias foram acrescentadas sem recalibrar os oito focos.

No seletor nativo do avançado: **5 LATERAIS CRUZADAS** substitui 5 ALTAR e **8 FRENTE DO ALTAR** substitui 8 FUNDO. Índices e vínculos permanecem. MOVIMENTOS ganhou as cenas editáveis9 **CENTRALIZAR OS QUATRO** e10 **FUNDO DA IGREJA**, independentes do comando fixo382 do avançado. Ambas estão incluídas na validação física das dez cenas confirmada pelo operador em04/11/2026; valores preservados no [checkpoint atual](../calibracao/2026-11-04-bcb3326/README.md).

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
| Centralizar os Quatro | Cena9: configurar e salvar; valores provisórios50%/100% |
| Fundo da Igreja | Cena10: configurar e salvar; valores provisórios50%/100% |

**Os indicadores superiores e o editor usam a mesma porcentagem.** Depois de chamar a cena, os valores devem coincidir quando a posição estiver dentro dos limites (por exemplo, Pan50% e Tilt50% no meio da faixa nas duas áreas). Editar uma cena ou selecionar outro destino não move os equipamentos; os indicadores continuam mostrando a posição atual até chamar o foco. Se o valor gravado exceder os limites, a saída e o indicador ficam na borda permitida; a memória não é sobrescrita.

As dez posições validadas pelo operador foram preservadas. O editor usa escalas relativas: Pan 50% = DMX170; Tilt 0/50/100% = DMX17/72/127. O zero físico do Tilt continua DMX127, representado em 100%. Os [limites em graus](limites-graus.md) são aplicados também aos focos. O controle manual inverte somente Pan em torno de 170; os percentuais não são ângulos. As memórias de Pan foram convertidas à escala relativa, preservando os alvos físicos dentro de Pan130–210; Tilt permanece em17–127. As cenas de foco liberam os grupos sincronizados e alteram somente posição, mantendo luz e efeitos. Os seis antigos slots CALIBRAR continuam vazios apenas por compatibilidade; os controles ativos são os dez focos editáveis (dez validados pelo operador).
