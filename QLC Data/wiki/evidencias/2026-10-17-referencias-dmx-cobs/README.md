# Referências DMX e mapa dos COBs — 17/10/2026

Base: 83c50e0 (Inter/alinhamento preservados). Operador confirmou os pontos físicos para os quatro MOVEs: Pan mínimo 210 / zero 170 / máximo 130; Tilt zero 127 / máximo 17. Faixas numéricas Pan 130–210 e Tilt 17–127. Coordenadas manuais DMX diretas; InvertedAppearance=0, Reverse=False. Pan espelhado dos grupos solicitado anteriormente continua em torno de 170; Tilt igual. Não foram medidos novos ângulos físicos. A normalização interna antiga foi recalibrada aos pontos fornecidos, sem inverter o sinal dos valores enviados pelos pads.

Os 64 valores das cenas foram preservados; posições fora dos novos limites são restringidas na saída. Centro físico é Pan 170/Tilt 127, equivalente a aproximadamente 66,7%/49,8% de DMX absoluto (indicadores 67%/50%), não necessariamente ao centro geométrico do pad.

COBs: CH2/CH3 quente, CH4/CH5 frio, conforme correção do operador. Perfil e cópia adjacente ajustados. Índices 2/3 trocados nos FixtureVals de todos os COBs, inclusive cenas de culto e formatura. Intensidade, estrobo e endereços mantidos.

Validação QLC+ 5.2.2 em cópias somente Loopback, sem aparelhos:

- 23 verificações de referência inicial, extremos, centro, ausência de inversão no caminho de dados, grupos, limites internos e oito focos.
- Quatro gestos nativos reais via XTest: subir o slider vertical reduz o DMX de Tilt (comportamento padrão do QLC+), Pan preservado. Antes 100/0, depois 47/124 nos quatro aparelhos. As flags de inversão permanecem desligadas.
- 18 verificações de indicadores, novo centro percentual, grupos e recuperação dos marcadores.
- Nove alternâncias QUENTE/NEUTRO/FRIO nos quatro COBs, antes e depois de LOUVOR/FORMATURA AZUL, com demais canais preservados.
- Auditoria estática com sete perfis no XSD oficial; comparação dos 64 valores de cenas, fixtures, patch e comandos fora do escopo.

Os testes de referências/indicadores/gestos foram anteriores à correção dos COBs; essa correção mudou somente os mapas COB e seu perfil, mantendo o roteador testado. Sem novo teste físico, Safari ou Holyrics; pacote de teste apenas regenerado. Prints nativos e manual atualizados. Nenhum commit/push solicitado nesta tarefa.
