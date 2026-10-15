# Correção do Tilt mínimo para 20%

Padrões dos quatro MOVEs: **Pan 40–60%; Tilt 20–50%**. Atualizados os controles nativos, fallback do roteador, fallback web, testes, manual e pacotes. A posição inicial permanece Pan 50%/Tilt 40%, com os feixes apagados. A escala continua sendo a do joystick; após a inversão, Tilt 20–50% corresponde a DMX 80–50%.

Antes de publicar, foram integradas as alterações mobile da `main` até `0447200`, preservando o tema e o layout compacto. O validador reconhece os campos numéricos web equivalentes aos novos controles nativos de limite; indicadores nativos sem saída continuam conferidos pela bateria própria de percentuais.

Validação executada em **QLC+ 5.2.2 / Qt 6.8.2**, Linux, cópia com apenas Loopback interno:

- [Motor](limites-motor.json): 11 verificações de padrões, abertura, limites dos dois eixos, pares inválidos, centralização e seguidores dos três grupos. Comprovada a nova extremidade invertida do Tilt em 52224/65280 (80%).
- [Mesa/web](limites-web.json): cinco verificações de padrões e alterações nos dois sentidos, alças e página LIMITES.
- [Layout mobile integrado](layouts-web.json): 28 layouts e seis grupos de toque/conexão, sem overflow ou erros JS.
- [Estrutura](estrutura.json): nove grupos estáticos, sete perfis XSD, 855 funções, 241 widgets, 102 scripts e pacote íntegro.
- [Preservação](preservacao.json): fontes, hashes e comparação com a versão remota integrada.
- [Captura nativa](movimento-nativo.png): imagem direta da janela em 1680×1050, padrões restaurados, página LIMITES. Manual atualizado, seis páginas; consulta rápida, uma.

Os testes anteriores de MOVEs/fades e indicadores estão em [limites desktop](../2026-10-15-limites-desktop/README.md), identificados como anteriores à correção do mínimo. Não foram repetidos nesta correção de padrão. Os perfis, fixtures, patch, saída USB e demais comandos foram preservados. Nenhum equipamento físico foi acionado; Windows/SL1000, calibração no local e celular físico permanecem pendentes.
