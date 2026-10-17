# Navegação no tablet e fade dos MOVEs — 17/10/2026

Pedido final: cinco abas em linha também no Samsung Internet e fade fixo de **0,8 s** em ACENDER/APAGAR MOVEs, independente do CULTO.

- `fade.json`: seis rampas no QLC+ 5.2.2 (acender/apagar para cada uma das três seleções de fade em CULTO), quatro dimmers sincronizados, valores intermediários, fim correto e preservação dos outros canais. Mede o trecho entre a primeira amostra diferente do início e a primeira amostra do destino; latência de despacho e amostragem não são o tempo configurado do fader, que é 800 ms. Inclui reversão durante a rampa.
- `pan-tilt.json`: 19 verificações de abertura apagada, centros, nove posições Tilt por aparelho, Pan relativo, grupos, oito focos exatos e ligar/desligar. O verificador passou a aguardar a conclusão do fade em vez de esperar mudança imediata; a medição da duração é feita pela bateria específica acima.
- `abas.json`: Chromium com toque e identificadores Samsung Internet/Safari em 390×664, 800×1280, 1280×800, 1200×800 e 1920×1080. Classe is-compact forçada, cinco abas em uma linha, navegação pelas cinco páginas e dropdown oculto, sem transbordamento horizontal ou erros JS. Não é execução nesses navegadores reais.
- `alinhamento.json`: 63 inspeções de molduras/textos nas cinco páginas e ajustes locais.
- `estrutura.json`: auditoria, XSD oficial e pacote de operação íntegros.
- `calibracao.json` e `guarda-negativa.json`: checkpoint físico original preservado; tentativas de alterar memória/roteador rejeitadas. As 80 memórias foram comparadas à main antes da mudança e continuam iguais.

Os testes ocorreram sequencialmente em cópia separada com apenas Loopback interno no Universo 3, sem saída física. Não houve teste nos aparelhos, no tablet Samsung real ou no Safari real. Nenhuma configuração física, endereço ou perfil mudou.

## Instalar

Atualize o projeto pelo pacote de operação, feche/reabra o QLC+ e copie os quatro arquivos web. Abra `/operadores.html?v=tablet-fade17`.

![Tablet vertical](samsung-800.png)

![Tablet horizontal](samsung-1280.png)
