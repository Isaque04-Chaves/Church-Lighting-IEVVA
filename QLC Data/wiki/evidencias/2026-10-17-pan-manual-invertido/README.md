# Pan manual invertido — 17/10/2026

Apenas controle manual invertido em torno de 170 no roteador 643: Pan físico = 340 − Pan solicitado, respeitando a faixa 130–210. Tilt, centro 170/127 e limites mantidos. Nenhuma flag Reverse/InvertedAppearance adicional, evitando dupla inversão. Mesma regra para desktop e web.

Cenas não recebem essa inversão: os 64 valores e seus destinos físicos foram preservados. Ao chamar foco, o pad é sincronizado à coordenada manual inversa do destino aplicado após os limites, evitando salto ao retomar. Grupos continuam espelhando somente Pan.

QLC+ 5.2.2 em cópia apenas Loopback, sem saída física: 16 verificações de quatro controles manuais/centros, três grupos, oito cenas e retorno ao manual; auditoria XSD aprovada. Destinos das cenas comparados às referências anteriores. Somente função 643 e legenda da página alteradas no QXW. Sem novo teste nos aparelhos, navegador ou capturas nesta revisão.
