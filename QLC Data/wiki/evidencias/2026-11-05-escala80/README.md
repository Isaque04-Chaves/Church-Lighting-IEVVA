# Escala80% —05/11/2026

Escala visual única de80% aplicada ao app inteiro: textos, controles, ícones, espaçamentos e barras. A largura é recalculada pelo layout, preservando preenchimento e alinhamento em vez de deixar20% da tela vazio. Não é transformação com área de clique deslocada; zoomCSS participa do layout. Guias mantêm palavras inteiras e o brilho dos MOVEs continua ao final.

50 layouts Chromium, cinco telas nos dez tamanhos da bateria de alinhamento:320×640,360×740,390×664,600×960,800×1280,844×390,1024×768,1280×590,1366×768 e1680×1050. Confirmados: razão de escala0,8 em relação à escala1, largura total do app, ausência de excesso horizontal/corte de guias/quebra de palavras e linhas justificadas de cenas/comandos.

Teste adicional em390×664,844×390 e1680×1050: cabeçalho permanece fixo durante rolagem; ponto azul dos quatro pads coincide com a coordenada clicada em25%/75%, sem desvio causado pela escala. Testes executados em cópia somente Loopback, sem aparelhos físicos. Não houve teste em Safari/iPhone físico.

QXW, comandos, perfis e80 posições preservados; auditoria/XSD e checkpoint aprovados. Recursos CSS versionados como20261105-escala80. Atualizar operadores.css e operadores.html juntos. Alteração preparada sem commit/push nesta solicitação.
