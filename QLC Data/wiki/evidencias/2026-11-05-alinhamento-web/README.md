# Alinhamento web —05/11/2026

Corrigido overflow-wrap:anywhere nas guias e labels. As palavras MOVIMENTOS e AVANÇADO não são divididas; OUTRAS LUZES pode quebrar somente no espaço. Cabeçalho até1400px usa navegação em largura inteira e status/comandos na segunda linha, inclusive na horizontal. Grades e comandos ocupam a largura disponível; últimas linhas de cenas/ritmos se expandem. Ícone de BLACKOUT participa do fluxo e não sobrepõe texto. Slider de brilho dos MOVEs permanece ao final.

50 layouts Chromium: cinco telas em320×640,360×740,390×664,600×960,800×1280,844×390,1024×768,1280×590,1366×768 e1680×1050. Verificações usam Range.getClientRects por palavra: nenhuma guia/botão divide palavras, nenhum texto de guia é cortado; cinco guias visíveis; sem excesso horizontal; linhas de cenas e comandos justificadas à largura do painel. Capturas em390px e MOVIMENTOS em844/1280px. Sem errosJS. Não houve teste em Safari/iPhone físico.

A primeira rodada encontrou a última linha das cenas de desktop ainda incompleta; regra também aplicada ao desktop. A conferência visual identificou acender/apagar ocupando metade da faixa em1280px; grade corrigida para duas colunas completas. Bateria final repetida com essas verificações.

Somente CSS/versão do recurso e documentação alterados. QXW, perfis,80 coordenadas e comandos preservados. Teste usa cópia com somente Loopback. Checkpoint físico confirmado pelo operador continua intacto.
