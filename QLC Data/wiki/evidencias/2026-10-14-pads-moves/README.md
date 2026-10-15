# Pads dos MOVEs — 14/10/2026

Relato do operador: pads não movimentam, botões sim, mesmo após liberação manual. Sem acesso ao Windows ou aparelhos, a hipótese de perfil antigo foi reproduzida no motor real QLC+ 5.2.2 em cópia sem entradas/saídas físicas.

`reproducao.json`: perfil suspenso do commit 5e34e95; CENTRALIZAR escreve Pan/Tilt, mas pad não consegue identificar e escrever os canais.

`corrigido.json`: projeto referencia perfil mapa16 v2; perfil antigo mantido disponível no ambiente. O motor carrega o novo QXF pelo fallback na pasta do projeto. Após centralização e liberação manual, o pad escreve 77/128/188/64 nos CH1–4. Log local confirma o caminho do novo QXF.

`estrutura.json`: somente os quatro nomes de modelo mudaram no QXW. Equipamentos, endereços, USB, cenas, ritmos, barras e geometria preservados. QXF adjacente idêntico à fonte do perfil.

`movimento.json`: regressão dos quatro pads, intensidade CH6, centralização independente, ajuste fino e geral. Sem teste físico.

A primeira tentativa de validação da correção falhou porque as referências no workspace ainda estavam no modelo antigo; foram corrigidas e o teste passou. Isso foi uma falha de implementação durante o trabalho, não uma segunda causa física identificada.

Scripts exigem ambiente local de teste, porta 18765 e nenhuma saída física. A hipótese reproduzida não confirma qual perfil estava instalado no Windows do operador. Instale QXW e QXF mapa16 v2 juntos e reabra o QLC+.
