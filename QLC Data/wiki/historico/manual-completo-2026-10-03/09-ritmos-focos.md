# Movimento e focos dos moves

[Índice](../../../README.md) · [Cores e intensidade](02-operacao.md) · [Mapa DMX](03-equipamentos-dmx.md)

## Antes de usar movimento

O responsável precisa confirmar a montagem, o modo de 16 canais, os endereços e o percurso permitido para cada aparelho. A posição na tela não é uma medida do templo. Se o aparelho não estiver instalado e liberado para uso, deixe o controle de movimento para o ensaio técnico.

**Pan** é o movimento horizontal; **Tilt** é o vertical. Cada pad é uma área de controle com um ponto móvel e corresponde a um dos quatro moves.

## Operação manual

1. Abra MOVIMENTO.
2. Pressione **CONTROLE MANUAL / LIBERAR FOCOS**. O comando libera posições fixas que poderiam disputar o controle.
3. Localize o pad do aparelho correto.
4. Mova seu ponto aos poucos e observe o percurso real do feixe.
5. Para outro aparelho, use o pad correspondente.

Cor e brilho ficam em OUTRAS LUZES; a posição fica em MOVIMENTO. Escolher uma cena de culto não deve alterar a direção dos moves.

Ao liberar uma posição fixa, o pad pode retomar seu valor anterior. Observe o aparelho e faça a transição em ensaio antes de adotar esse procedimento durante o culto.

## Centralização

| Botão | Alcance |
| --- | --- |
| CENTRALIZAR 01–04 | Apenas o move identificado |
| CENTRALIZAR OS QUATRO | Os quatro moves |
| CONTROLE MANUAL / LIBERAR FOCOS | Libera posições fixas para usar os pads |

A centralização solicita Pan e Tilt em **32768 de 65535**, com transição definida em **1,5 s**. São valores intermediários DMX, não uma posição física já calibrada.

**Centralizar não é reset mecânico.** O comando não aciona o canal de lâmpada/reset. BLACKOUT suspende o brilho, mas não é parada mecânica.

## Focos reservados

MINISTRO, IGREJA, MUSICOS, PULPITO, CENTRO DO ALTAR e LATERAIS aparecem com **CALIBRAR**. As cenas estão vazias e os botões desabilitados enquanto não houver calibração física.

O voluntário não deve habilitar esses controles nem tentar preencher uma posição por aproximação. Cada move precisa de seus próprios valores para apontar ao mesmo destino.

## Calibração — responsável técnico

1. Instale os quatro moves nas posições finais e confira endereços **201, 217, 233 e 249**, todos em **16 CH**.
2. Faça backup do projeto e trabalhe em cópia identificada para o ensaio.
3. Libere posições fixas; use luz branca em intensidade baixa para observar o feixe.
4. Posicione um aparelho por vez e registre Pan/Tilt grosso e fino para cada destino.
5. No gerenciador de funções, edite a cena correspondente da pasta **Calibracao**. Inclua somente Pan/Tilt dos quatro moves: canais relativos **9, 10, 11 e 12**.
6. Não capture dimmer, cor, shutter, foco óptico, lâmpada/reset, canais 15/16 ou fumaça junto da posição.
7. Teste o percurso e o retorno ao controle manual. Habilite apenas os destinos aprovados e identifique quem os validou.
8. Salve a versão aprovada, atualize CONTEXTO.md e este guia e incorpore a calibração ao gerador antes de qualquer regeneração futura.

| Destino | Move | Pan grosso/fino | Tilt grosso/fino | Responsável/data |
| --- | --- | --- | --- | --- |
| __________ | ____ | ____ / ____ | ____ / ____ | __________ |
| __________ | ____ | ____ / ____ | ____ / ____ | __________ |
| __________ | ____ | ____ / ____ | ____ / ____ | __________ |
| __________ | ____ | ____ / ____ | ____ / ____ | __________ |

Repita a ficha para cada destino. Se a instalação de um move mudar, sua calibração precisa ser refeita.
