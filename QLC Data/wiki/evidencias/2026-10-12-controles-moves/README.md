# Ajustes manuais dos MOVEs

Solicitação de controles genéricos em 12/10/2026 (America/Sao_Paulo). Nove barras de canal, valores DMX exatos 0–255, para os quatro aparelhos juntos: CH5 velocidade, CH7 shutter/strobo, CH8 cores, CH9 gobo, CH10 rotação gobo, CH11 prisma, CH12 rotação prisma, CH13 foco, CH14 zoom. Sem presets nomeados de cores ou faixas inventadas. Ajustes iniciam em zero; macros CH15 e reset CH16 ficam sem acionamento. Intensidade permanece CH6, Pan/Tilt CH1–4. Não houve novos comandos de função, apenas sliders nativos e reorganização visual da página MOVIMENTO.

`ajustes.json`: 11 verificações do QLC+ 5.2.2 real, pela API com valores estáveis sem ritmos, contra cópia com ArtNet restrito ao loopback. Cada ajuste foi testado em 0/77/128/255: somente seu canal nos quatro MOVEs mudou, preservando todos os outros canais. Três cenas preservaram os ajustes e a direção; macros/reset permaneceram zero. Script `validar-ajustes.cjs` usa caminhos da nuvem e porta 18765: não executar conectado aos aparelhos.

`movimento.json`: seis verificações de regressão dos pads, bytes finos, centralização, intensidade CH6 e GERAL. `web/validacao-web.json`: Chromium nos 16 layouts (quatro páginas × 360/390/768/1920 pixels), 29 faders visíveis, quatro pads, nove ajustes, toque na nova barra, controle de conexão e focos bloqueados. Navegador contra outra cópia sem Input/Output, porta 18766. A bateria de 42 verificações de ritmos está na revisão anterior de 16 canais; não foi repetida, pois funções e canal de dimmer não foram alterados nesta revisão.

Captura nativa de MOVIMENTO em 1920×1080, QLC+ 5.2.2/Qt 6.8.2 com Xvfb :100, cópia sem Input/Output na porta 18768. Sem redesenho; conferência visual mostrou os nove controles e focos bloqueados dentro da tela. Origem em `../../imagens/console/capturas.json`. Guia impresso continua com seis páginas; ZIP Holyrics regenerado.

Sem equipamentos físicos. Os controles permitem teste manual dos valores, mas não comprovam a função ou as faixas reais do fabricante. Reinstalar operadores.js/css e o perfil atualizado junto do projeto no Windows.
