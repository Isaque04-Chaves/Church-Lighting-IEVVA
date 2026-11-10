# Espera após pisca — 09/11/2026

QLC+5.2.2 real, cópias somente Loopback interno. Nenhum equipamento físico acionado.

- `motor-espera.json`: esperas0/1/3s, respectivamente sem etapa de pausa,992ms e2954ms observados por amostragem; posição A mantida durante a espera.
- `web.json`: quatro tempos, seletor Liberar ausente, valor5 enviado ao widget2379, tempos inválidos rejeitados e três layouts sem transbordamento.
- `perfis.json`: Operador/Técnico, PIN, reload/reconexão e dez layouts.
- `persistencia.json`: Ctrl+S nativo gravou5s na cópia isolada; reabertura recuperou5s e iniciou os MOVEs apagados. O projeto de operação continua com padrão2s.
- `auditoria.json`: XSD oficial, vínculos, pacote e guarda vigente aprovados.
- `serializacao.json`: Command agregado e fixtures reordenados aceitos apenas com código/definições exatos; alterações de memória, endereço, saída e comando não autorizado rejeitadas.

## Limitação da regressão ampla

`regressao-ampla-pendente.json` registra falha ao retomar a marcação após outra cena, antes da etapa de pad manual. As sete verificações anteriores dessa bateria passaram; o fluxo de sucessão de cenas/interrupção já apresentou problemas na revisão de09/11/2026 e não foi corrigido nesta alteração de tempo. Uma tentativa na mesma instância ficou sem resposta no monitor DMX; o teste específico da espera foi então realizado em uma instância reiniciada e passou. Não apresentar a bateria ampla como totalmente aprovada.

Posições A/B e tempos físicos1s/20s/0,1s preservados, assim como80 memórias anteriores e todos os fixtures/saídas. O controle2379 foi reaproveitado expressamente para espera0–120s, padrão2s. Checkpoints físicos antigos não foram reescritos.
