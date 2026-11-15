# Revisão de MOVEs —15/11/2026

QLC+5.2.2/Qt6 em Linux com renderização por software, sem3D; cópia de teste com somente Loopback. Chromium em dois contextos. Nenhuma saída física ou teste nos aparelhos. Capturas mostram estados de ensaio, não a inicialização.

Aprovados: auditoria estática/XSD oficial dos oito perfis; simulação do roteador com onze destinos,110 combinações sem repetição e pausa1s; regressão nativa Pan/Tilt/espelhos/dez memórias recebidas; nove cenários A/B; seleções compartilhadas/reload/aleatório/editor em dois clientes; edição concorrente; PIN/reconexão e dez layouts; cinco páginas em cinco larguras no ensaio novo; Ctrl+S nativo salvando Corredor Central sem modificar80 memórias anteriores e20 campos A/B.

A revisão corrigiu a abertura dos sliders de brilho salvos em255, sem reabrir os feixes. Os seis emissores de borda agora são scripts Version2 com espera80ms para o motor consumir a fila, chamando cenas internas que preservam os comandos DMX anteriores. A guarda rejeitou adulterações em memória, banco, saída e roteador. Atualizadores idempotentes conferidos.

Os primeiros ensaios identificaram a ausência de Version2 e da espera nos novos emissores de borda, corrigidas antes da rodada final. O teste de Pan/Tilt foi atualizado para respeitar as memórias recebidas em2a168a4 e aguardar a nova transição700ms; snapshots16bits históricos continuam exatos quando a porcentagem original é mantida.

Preservadas as80 memórias e20 campos A/B da main2a168a4, os39 fixtures anteriores, endereços físicos, oito perfis e saída USB. Três novos bancos são exclusivamente internos. A pasta calibracao/2026-11-15-software-2a168a4 registra a origem do software, sem nova confirmação física. Corredor Central começa copiando Centralizar os Quatro e está incluído no aleatório por solicitação explícita; sua calibração física está pendente.
