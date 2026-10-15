# MOVEs — tabela ilustrativa de 16 canais

O usuário solicitou aplicar esta tabela em 12/10/2026 (America/Sao_Paulo): CH1/2 Pan grosso/fino, CH3/4 Tilt grosso/fino, CH5 velocidade, CH6 dimmer, CH7 shutter/strobo, CH8 cores, CH9 gobo, CH10 rotação gobo, CH11 prisma, CH12 rotação prisma, CH13 foco, CH14 zoom, CH15 macros e CH16 controle/reset. Ela substitui a revisão anterior em que CH5 era luz; não é uma tabela confirmada do fabricante.

Apenas CH1–4 e CH6 recebem comandos. Nenhuma faixa de shutter, cores, gobos, macros ou reset foi inventada. A seleção BRANCO libera o dimmer, mas não abre shutter nem escolhe cor. Endereços dos MOVEs permanecem 201/221/241/261; ocupam 16 canais cada. Universo tem 34 aparelhos/360 canais ocupados, último endereço 376, sem sobreposição; quatro canais ficam livres após cada MOVE. USB, monitor e aparelhos restantes foram preservados.

`movimento.json`: seis verificações no QLC+ 5.2.2 Linux, sem saída física, incluindo pads com bytes finos, centralização independente, quatro barras em 0/77/255 somente no CH6, apagar/liberar dimmer e GERAL. `iluminacao.json`: regressão pelo motor real medindo somente quadros ArtDMX completos em 127.0.0.1 → 127.0.0.2:6454. Scripts vigentes: `../../validar-movimento-nativo.cjs` e `../../validar-console-nativa.cjs`. Clientes executados sequencialmente.

Cinco perfis passaram pelo XSD oficial. Manual regenerado com seis páginas e ZIP Holyrics sem Input/Output atualizado. Sem nova bateria web, sem novo teste no Holyrics real e sem ensaio físico. Instalar perfil e projeto juntos no Windows; selecionar modo de 16 canais nos aparelhos. Faixas e resposta física precisam ser confirmadas antes de liberar funções adicionais.
