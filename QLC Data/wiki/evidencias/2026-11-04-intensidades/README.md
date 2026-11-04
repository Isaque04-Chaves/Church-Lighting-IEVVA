# Intensidades e COBs neutros —04/11/2026

Motor QLC+5.2.2 real, em cópia somente Loopback: cinco abas com barras previamente reduzidas passam a255 após TODOS100%;32 aparelhos de luz com dimmer255; barra PAR continua permitindo redução depois da sincronização; sete cenas de culto e duas de formatura com os quatro emissores de cada COB em255. Sincronização também conferida ao ACENDER/APAGAR MOVEs nas duas abas. Sem aparelhos físicos.

Interface Chromium: nove combinações de página/resolução (1680×1050,390×664 e844×390). Botão em CULTO; slider503 em MOVIMENTOS e ausente do avançado; sem corte horizontal/erroJS. As barras de efeitos/posição/fumaça não são elevadas.

Banco virtual39 de12 canais, exclusivamente no Universo3/Loopback interno. Cinco pares pedido/confirmação permitem atender páginas ocultas sem travar as páginas já atendidas; dois canais próprios de brilho para cada aba dos MOVEs evitam disputa com o roteador. As escritas temporárias de dimmer são zeradas após confirmação. O comando libera blackout e para ritmos de intensidade, preserva cores e posições. Uma fonte de cor apagada continua sem emissão.

Referência recebida b3c3589:80 memórias/transformações e perfis físicos preservados. Extensão de brilho documenta os dois comandos autorizados do roteador; verificador normaliza somente esses comandos e o novo banco interno para comparar com a base. Nenhum checkpoint histórico foi substituído. O checkpoint físico antigo já divergia na main antes desta tarefa.

Diagnósticos: corrigida retenção do dimmer temporário que impedia reduzir; separados sinais das duas abas dos MOVEs; cenas que antes deixavam COBs apagados agora chamam as quatro fontes neutras ao final. Baterias de navegador e motor foram executadas separadamente após uma tentativa concorrente trocar abas durante o teste. A leitura de saída aguarda estabilização do motor.

Os scripts de teste devem ser executados somente em cópia sem saída física. Não houve teste em aparelhos, Safari/iPhone real ou Holyrics; pacote Holyrics apenas regenerado.
