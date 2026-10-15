# MOVEs suspensos — 13/10/2026

Mapa provisório revogado a pedido do operador. Aparelhos/endereço/reserva preservados; todos os vínculos de canal foram removidos.

- `validacao.json`: 12 verificações estruturais, perfil sem semântica de dimmer/Pan/Tilt, cenas e controles sem canais MOVE.
- `motor.json`: 21 verificações no QLC+ 5.2.2, cópia sem entradas/saídas físicas, leitura pela API interna. Valores dos 64 canais MOVE permaneceram em zero na abertura, comandos antigos, cenas, centralizações, fades e CAUDA TODOS/MOVES. Cena continuou acionando PAR 01.
- `validar-motor.cjs`: teste reproduzível no ambiente cloud local, porta 18768. Recusa cópia de teste com Output; não executar sobre instância ligada a aparelhos físicos.

Nenhuma validação física foi executada. Zero no teste não garante apagamento do aparelho real. Capturas reais das quatro páginas atualizadas em `../../imagens/console/`; PDFs regenerados. Resultados anteriores de movimento/ajustes são históricos. A única edição posterior ao ensaio no motor substituiu o texto “Moves apagados” por “MOVEs suspensos” nos cartões de formatura.
