# Porcentagem dos indicadores e das cenas — 15/10/2026

O editor e os pads usam porcentagem lógica; os indicadores anteriores usavam DMX após inversão. Corrigida somente a fórmula de leitura para desfazer essa inversão. Os rótulos agora são PAN (%) e TILT (%). Não modifica a direção física, os sincronismos ou qualquer posição salva.

QLC+ 5.2.2 Linux, cópia isolada com somente Loopback interno:

- `percentuais.json`: 18 verificações dos quatro pads, extremos, valores intermediários, centros, três sincronismos, leitura dos seguidores e ausência de atuação ao manipular indicadores.
- `cenas.json`: 11 verificações; 64 memórias, oito focos, comparação dos oito indicadores às memórias em cada chamada, repetição após manual, centro e preservação dos demais canais.
- `estrutura.json`: nove grupos estáticos e sete perfis no XSD oficial; pacote íntegro e atual.
- `preservacao.json`: comparação integral com 16e4867, normalizando apenas fórmula e oito legendas; todo o restante do XML é idêntico.
- `percentuais-iguais.png`: captura direta da console nativa, com valores do exemplo do operador aplicados somente à memória da cópia de teste. Confirma 67/10, 72/12, 61/14 e 65/15 nas duas áreas. Sem retoques ou anotações. A imagem principal do guia usa os padrões 50/40 do arquivo fonte.

Os campos inferiores continuam sendo a memória da cena selecionada. Editar ou selecionar não movimenta; chamar a cena aplica os valores. Movimento manual posterior altera a leitura superior, preservando a memória inferior. Porcentagens são posições lógicas, não graus nem leitura de sensor.

Sem USB/aparelhos e sem novo teste Holyrics ou web; a web já usa a mesma referência lógica e seu código não foi alterado. Não resolve nem confirma a causa do relato independente sobre temperatura física dos COBs.
