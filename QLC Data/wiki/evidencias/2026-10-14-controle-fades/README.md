# Três velocidades de fade — 14/10/2026

Rápido 800 ms, Padrão 1600 ms (abertura), Lento 3200 ms. Botões nativos na aba CULTO, disponíveis também pelo navegador. Aplicam FadeIn/FadeOut das 356 cenas de cores e formatura; não mudam passos/hold dos ritmos, motores ou fumaça.

Implementação: SpeedDial nativo interno oculto 616, ligado por Loopback ao canal interno 42 (Universo 3). Scripts 844–846 e botões 617–619. Pulso intermediário garante repetição da mesma escolha. Não altera perfis ou patch físico.

`validar.cjs` usa uma cópia com somente Loopback e mede a rampa real de azul do PAR 01 pela API do QLC+ 5.2.2. Verifica default, três escolhas, repetição e retorno ao padrão. Resultados em `resultado.json`; cinco rampas chegaram a DMX 250 nos tempos esperados, com tolerância de 300 ms para quadro/polling. Não comprova resposta física dos aparelhos.

Uso: `node validar.cjs /caminho/copia-sem-saida-fisica.qxw 18772`. A cópia indicada precisa corresponder à instância de teste nessa porta.

`validar-web.py` confirmou quatro cliques reais no Chromium (três escolhas e retorno ao padrão). Dezesseis layouts passaram em `web/validacao-web.json`. Guia impresso com seis páginas e consulta rápida com uma.
