# Grupo único de PARs e CAUDA — 12/10/2026

Motor oficial QLC+ 5.2.2 em Linux/Qt 6.8.2. Projeto com 34 aparelhos, 360 canais ocupados e 618 funções. Equipamentos, endereços, USB, perfis e posições/calibrações anteriores preservados.

- ritmos.json: 42 verificações, incluindo 35 ritmos (cinco CAUDAS), em quadros completos ArtDMX apenas de 127.0.0.1 para 127.0.0.2. Todos os quadros observados preservam canais ópticos/direção; CAUDA mantém dimmers ligados acima de zero, modula cada alvo e recupera níveis ao parar. Teste de grupo PAR confirma cor e apagar nos 20 aparelhos, barra conjunta e preservação das cores ao mudar intensidade.
- movimento.json: quatro verificações de movimento/geral.
- formatura.json: sete verificações das duas cenas com os 20 PARs, retorno ao culto e apagar. Não comprova cores físicas nos COBs quente/frio.
- web/: 16 layouts Chromium, um cartão PAR, 17 faders e quatro pads; toque, cor conjunta, controles gerais e desconexão/retomada. Servidor separado sem Input/Output/Feedback.

Capturas nativas reais sem Input/Output atualizadas em wiki/imagens/console/. Manual de seis páginas e consulta rápida de uma folha regenerados.

CAUDA usa dimmer em 100%, 80%, 60%, 40% e piso 20% do nível ajustado, passos de 180 ms. Não acende aparelhos com nível zero, emissores apagados ou BLACKOUT. Nenhum teste em aparelhos físicos foi executado pelo agente.
