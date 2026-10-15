# Controles de fumaça — 12/10/2026

QLC+ 5.2.2 oficial em Linux/Qt 6.8.2. Oito verificações específicas em emissao.json: zero inicial, pulsos independentes de 2 segundos, encerramento automático, parada das duas, APAGAR LUZES, duas ventilações independentes e encerramento após desconexão do cliente. Medição por quadros ArtDMX completos exclusivamente no loopback. validar-fumaca.cjs registra o roteiro cloud, dependente dos caminhos locais e da porta 18765. Nunca executar contra a mesa com saída física.

Pulsos usam Chasers SingleShot, com etapa de emissão DMX 80 por 2000 ms e etapa zero por 200 ms. Scripts curtos iniciam os temporizadores e aguardam entrega dos comandos. PARAR FUMACA cancela temporizadores e reaplica cenas zero. Parar uma cena Effect sem reposição explícita conserva o último valor do canal; a implementação evita esse resultado. A ventilação começa em zero e é independente.

web/ registra 16 layouts Chromium, controles por toque e conexão, um cartão PAR, 19 faders e quatro pads. Servidor separado sem Input/Output/Feedback. Prints reais do QLC+ sem saída em wiki/imagens/console/. Equipamentos, perfis, patch, USB e monitor preservados; funções de iluminação anteriores preservadas, exceto APAGAR LUZES estendido à fumaça.

O perfil descreve ventilação/emissão, mas não detalha faixas físicas. Valor DMX 80 não comprova percentual de volume. Confirmar resposta, aquecimento e líquido nos aparelhos. Nenhuma fumaça física foi acionada.

iluminacao.json registra a regressão completa: 42 verificações, incluindo os 35 ritmos e preservação de níveis, cores, apagar e centralização. A sequência de fumaça não integra ritmos de iluminação.
