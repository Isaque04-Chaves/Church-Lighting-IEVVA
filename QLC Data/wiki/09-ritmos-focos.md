# MOVIMENTO AVANÇADO — configuração dos MOVEs

[Guia dos operadores](../README.md)

![Tela MOVIMENTO AVANÇADO da Virtual Console](imagens/console/movimento.png)

1. **ACENDER / APAGAR MOVES** ficam em **MOVIMENTOS**. Aqui, as barras de **BRILHO** ajustam a intensidade. A barra **BRILHO / 4 MOVEs**, à direita, permanece disponível em todas as áreas. As cenas de foco alteram somente a posição.
2. **CONTROLE MANUAL** libera os pads com Pan invertido em torno de 170 e Tilt direto. Referências e faixas DMX: **Pan zero 170, extremos 210/130; Tilt zero 127, extremo 17**. [Detalhes dos limites](limites-graus.md).
3. **CENTRALIZAR** mantém o zero físico, com indicação **50%/100%**, e pede **CH1=170 / CH3=127**, finos zero, respeitando os limites configurados e sem reset. Nos sincronismos, somente Pan é espelhado em torno de 170; Tilt permanece igual. Qualquer pad participante comanda.
4. Em **AJUSTES DOS MOVEs → EFEITOS**, ajuste velocidade, estrobo, cores, gobos, prisma, foco, uniforme e automático. Reset não tem controle.
5. Tilt usa todo o mapa: **0%=DMX17 / 50%=DMX72 / 100%=DMX127**. O Pan usa a mesma escala relativa no editor e no pad: **0%=DMX210 / 50%=DMX170 / 100%=DMX130**. Em **POSICOES**, selecione um foco e ajuste **PAN (%) / TILT (%)** de cada MOVE. Editar esses controles não movimenta os aparelhos. No navegador, os mesmos valores podem ser digitados em EDITAR POSIÇÕES; toque ATUALIZAR POSIÇÕES.
6. Na aba **MOVIMENTOS**, chame **Ministro, Igreja, Músicos, Púlpito, Laterais Cruzadas, Laterais, Teto ou Frente do Altar** para testar. A chamada libera o sincronismo e aplica as quatro posições individuais. Depois de ajustar, use **Salvar no QLC+ (Ctrl+S)**. Fechar sem salvar perde as alterações.

As posições calibradas pelo operador estão gravadas no projeto e foram preservadas. A abertura usa Pan 170 / Tilt 127. Na abertura, os feixes ficam apagados e nenhuma cena é chamada automaticamente.

**PAN (%) / TILT (%)** usam a mesma referência dos pads e dos campos de edição das cenas. Ao chamar um foco, os indicadores mostram os percentuais aplicados para cada MOVE, após os limites; os percentuais acompanham as coordenadas do pad. Não medem ângulos reais. As cenas e ritmos de culto continuam separados dos focos. [Ficha dos focos](focos-moves.md).

[Chamar os oito focos, usar pisca e combinações em MOVIMENTOS](14-movimentos.md). Os ajustes ópticos com indicação MANUAL mostram o último ajuste feito naquela barra; movê-la assume o respectivo canal. Uma combinação pode aplicar outros valores sem deslocar essas barras.
