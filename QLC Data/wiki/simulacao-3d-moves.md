# MOVEs na vista 3D

Com **Pan 170 e Tilt 72**, os quatro feixes devem sair do lado dos PARs e apontar para as fileiras dos COBs e estrobos (Z crescente). A montagem virtual foi girada 180° em torno da vertical. O teste de orientação agora verifica também essa direção.

Extraia o pacote inteiro em uma pasta nova e abra o QXW com os perfis adjacentes. Os estrobos usam a categoria Strobe e as máquinas de névoa usam Hazer. Isso também pode mudar os ícones no 2D. O QLC+ 5.2.2 usa par.dae tanto para PAR quanto para COB e não tem um modelo COB dedicado. As dimensões continuam genéricas.

A orientação visual dos quatro MOVEs foi ajustada para a referência confirmada pelo operador: **Pan170 / Tilt127, canais finos0, feixes para baixo**. O ajuste fica em Monitor/FxItem do QXW e serve tanto à representação3D quanto aos símbolos orientados da vista2D. Não altera sinais DMX, botões, inversões do controle manual, espelhamento dos grupos ou posições das cenas.

Abra **Fixtures & Functions → 3D View**. Para conferir a referência, use o **Centralizar os Quatro do Movimento Avançado**, que aplica o zero físico fixo. O botão homônimo de Movimentos chama uma memória editável e pode ter outros valores. Acenda os MOVEs para enxergar os feixes; isso não é necessário para salvar o ajuste visual. O projeto continua com a rotina de abertura apagada.

As cenas recebidas no commit76f0e72, inclusive os novos valores de Ministro e Corredor Central, foram preservadas. Para manter os ajustes que você fizer, salve o QXW normalmente.

**A simulação ainda não reproduz a igreja em escala.** A altura, distância entre aparelhos e dimensões reais não foram informadas. O perfil não declara amplitude física total: o QLC+ usa os padrões visuais360° de Pan e270° de Tilt; eles não são especificações medidas dos seus equipamentos. A distribuição atual e essas amplitudes foram mantidas. Não alteramos o patch nem aplicamos ângulos inventados às cenas para compensar diferenças do desenho.

Depois do levantamento, podemos ajustar posições e altura dos aparelhos, dimensões do ambiente, orientação de instalação e amplitude confirmada do modelo. Só então será possível conferir a coincidência dos focos com corredor, púlpito e demais pontos reais. A marcação A/B deve continuar sendo validada fisicamente.

Detalhes do ajuste: [referência de simulação](../simulacao/moves-3d.json). [Print do QLC+ e verificações](evidencias/2026-11-17-moves-3d/README.md).
