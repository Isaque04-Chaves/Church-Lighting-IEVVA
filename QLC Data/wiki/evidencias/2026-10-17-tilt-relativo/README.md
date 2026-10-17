# Tilt relativo — 17/10/2026

Tilt0/50/100% = DMX17/72/127, em todo o mapa, sem trecho preso no limite. CENTRALIZAR e abertura preservam zero físico127 (100%), por escolha expressa do operador. Pan permanece210/170/130. Dimmers continuam apagados na abertura.

32 campos Tilt convertidos para a escala relativa, mantendo os destinos físicos exatos de fa714c7 em snapshots no roteador. Pan, perfis, fixtures e USB preservados. A edição para outro percentual usa a escala nova. Editor e indicadores arredondam ao mesmo percentual inteiro; a web também mostra decimais do pad.

- motor.json: 19 verificações no QLC+5.2.2 real, cópia somente Loopback. Inclui nove pontos de Tilt por aparelho, centro50/100, três grupos e oito cenas com seus destinos exatos.
- web.json e validar-web.py: quatro verificações Chromium em1680×1050,390×664 e844×390, incluindo editar todos os campos de um foco para50 e chamá-lo. Sem erros JS ou excesso horizontal.
- migracao.json:32 valores antigos/novos e alvos16bit.
- preservacao.json: comparação estrutural comfa714c7.
- auditoria.json: nove grupos estáticos e sete perfis no XSD oficial.

Durante a preparação, um teste no motor reutilizou a instância modificada por uma tentativa web e encontrou campos50 em vez dos valores do arquivo. Reinício da cópia e teste isolado passaram. O teste web inicial trocava só a aba HTML sem enviar VC_PAGE à mesa, impedindo sincronizar os pads nativos; corrigido o harness para executar os dois passos, como a navegação real. A bateria web final passou em instância nova. Sem alteração adicional no produto por esses erros de preparação.

Não houve teste com aparelhos físicos, Safari/iPhone ou Holyrics. Pacote Holyrics apenas regenerado.
