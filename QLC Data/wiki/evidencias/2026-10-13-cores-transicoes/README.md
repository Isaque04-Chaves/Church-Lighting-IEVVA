# Cores e transições suaves

Fade das fontes de cor: 2,5 s. Âmbar RGBW 150/65/8/105; branco acrescentado também aos tons quentes de recepção e pregação. Oito novas cores RGBW dos estrobos, com efeitos internos zerados e dimmers independentes. Sem novas faixas de roda de cores dos MOVEs ou programas internos.

PULSO SUAVE: 32 amostras de cosseno, 120 ms de interpolação por passo, sem patamar; ciclo 3,84 s. Rampas dos demais padrões prolongadas; VARREDURA/CAUDA sem patamar; cauda preserva piso 20%. A parada recupera nível manual como anteriormente, sem nova curva de saída para máscaras. Ajuste de aparência depende do equipamento; nenhum ensaio físico foi executado.

`motor.json`: 15 verificações no QLC+ 5.2.2 com quadros ArtDMX completos em loopback 127.0.0.1→127.0.0.2. Fade de azul para vermelho com muitos níveis intermediários e sem apagão, âmbar com branco nos vinte PARs, oito cores dos estrobos, retorno a cores antigas sem resíduos, recepção, pulso contínuo, restauração de brilho e limpeza ao apagar. MOVEs preservados durante o efeito.

`estrutura.json`: seis verificações, incluindo os 35 ritmos somente em dimmer, todos os pulsos com 32 passos sem hold, piso da cauda e fades das fontes. Nenhuma nova bateria funcional completa dos 35 ritmos foi executada nesta revisão.

`web/validacao-web.json`: 16 layouts e controles de toque/conexão no Chromium, numa instância separada sem saídas físicas. Não é ensaio num telefone físico.

A troca de novas cores para antigas inicialmente falhou por fontes de cor que não eram encerradas. No motor, comandos enfileirados precisam de espera antes do script terminar; a limpeza foi movida para antes da última espera. A bateria foi repetida e passou. Uma expectativa do teste foi ajustada para comparar os canais do MOVE antes/depois do efeito, evitando considerar como falha a mudança de dimmer prevista da cena RECEPCAO. O ajuste posterior de fonte dos botões é apenas visual.

Scripts dependem da cópia loopback com única saída ArtNet local, porta 18770 e ambiente cloud local. Recusam saída física. Não executar num computador conectado aos aparelhos. Alterações anteriores dos MOVEs espelhados/posição inicial foram preservadas.
