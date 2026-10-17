# Referências físicas e limites dos MOVEs

Valores DMX medidos nos aparelhos e confirmados pelo operador em 17/10/2026, válidos para os quatro MOVEs:

| Eixo | Zero físico | Extremos físicos | Faixa numérica permitida |
| --- | --- | --- | --- |
| Pan (CH1) | 170 | mínimo 210 / máximo 130 | 130–210 |
| Tilt (CH3) | 127 | máximo 17 | 17–127 |

Abertura e CENTRALIZAR usam Pan 170 / Tilt 127, com os canais finos em zero. O controle manual inverte somente Pan, uma vez no roteador, em torno de 170 (340−entrada). Tilt permanece direto. As flags InvertedAppearance=0 e Reverse=False são mantidas para evitar dupla inversão. O espelhamento solicitado dos grupos é somente no Pan e usa 170 como centro (Pan espelhado = 340 − Pan); Tilt continua igual.

**Tilt relativo:** 0% = DMX17, 50% = DMX72 e 100% = DMX127. Todo o mapa é utilizável, sem metade presa no limite. O zero físico medido (127) continua válido e aparece em 100%; o centro do mapa (50%) é o meio da faixa, DMX72. Abertura e CENTRALIZAR mantêm o zero físico Tilt127 (100% no mapa).

**Pan relativo:** 0% = DMX210, 50% = DMX170 e 100% = DMX130, no pad, na indicação e no editor das cenas. O Pan continua no sentido invertido solicitado. CENTRALIZAR coloca Pan no meio e Tilt no zero físico (50%/100%) e aplica DMX170/127.

As 32 memórias de Pan foram convertidas à escala relativa. Os destinos DMX originais aplicados foram guardados no próprio roteador para preservar a precisão dos focos já calibrados, inclusive a fração entre dois valores inteiros do editor. Enquanto o campo mantiver o valor migrado, usa esse alvo exato; ao alterar o campo, usa a nova escala. Pan50% sempre significa DMX170. As 32 memórias de Tilt também foram convertidas e seus destinos físicos exatos preservados no roteador. Os valores do editor são inteiros e os indicadores arredondam à mesma porcentagem.

Os quatro dimmers iniciam zerados, inclusive ao reabrir um projeto salvo com as luzes ligadas. ACENDER MOVES permanece disponível para ligar depois da abertura.

O motor mantém a normalização interna anterior para guardar os limites; ela foi recalibrada para esses pontos DMX. Não há novos ângulos físicos medidos nesta atualização.

## Interface web

A edição dos limites foi removida da interface web por solicitação do operador. Pan/Tilt mínimo e máximo e APLICAR LIMITES não são mais exibidos. Os limites já gravados no projeto continuam ativos no motor e valem para os pads, sincronismos e cenas.

Os campos de posição em porcentagem e o editor dos oito focos permanecem disponíveis. Remover o formulário de limites não altera as posições calibradas nem redefine os valores salvos.

**CENTRALIZAR** pede o zero físico (Pan170 / Tilt127); se uma faixa personalizada excluir zero, respeita a borda permitida. Nos grupos, o Pan é espelhado em torno da referência física e cada destino respeita seus próprios limites; Tilt não é espelhado. Faixas diferentes podem restringir um seguidor antes dos demais.

As oito cenas continuam editáveis em porcentagem. Os limites prevalecem sobre posições fora da faixa, sem alterar a memória da cena. Os destinos físicos das 64 posições foram preservados; uma posição fora dos novos limites é restringida na saída, sem sobrescrever a memória.

Atualize o **pacote completo** e os quatro arquivos web: o perfil virtual interno agora tem 146 canais para guardar os limites. Endereços e perfis dos aparelhos físicos não mudam. Preserve as calibrações salvas em um QXW local antes de substituí-lo; o repositório não contém alterações feitas somente no PC da mesa.

A inversão afeta somente o controle manual. As cenas mantêm seus destinos físicos calibrados, com as memórias de Pan convertidas à escala relativa. Ao chamar um foco, o pad recebe a coordenada manual inversa do destino aplicado para permitir retomar o controle sem salto.
