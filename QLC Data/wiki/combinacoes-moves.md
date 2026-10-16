# Referência técnica das combinações dos MOVEs

[Operação da aba MOVIMENTOS](14-movimentos.md).

Valores DMX baseados apenas nas faixas do manual fornecido. Os nomes descrevem funções, sem inventar a cor ou o desenho de cada posição. As rodas usam posições fixas 0–127; prisma 8–127 é fixo e 128–255 gira; uniforme 8–127 homogeneíza e 128–255 aplica efeito colorido.

| Botão | CH8 cor | CH9 gobo | CH10 prisma | CH12 uniforme | CH13 auto/som |
| --- | ---: | ---: | ---: | ---: | ---: |
| COR + GOBO | 16 | 16 | 0 | 0 | 0 |
| COR + PRISMA | 40 | 0 | 64 | 0 | 0 |
| GOBO + PRISMA | 64 | 32 | 96 | 0 | 0 |
| PRISMA GIRANDO | 88 | 48 | 180 | 0 | 0 |
| UNIFORME COM COR | 112 | 0 | 0 | 64 | 0 |
| COLORIDO + PRISMA | 72 | 64 | 200 | 180 | 0 |

Pisca usa somente CH7: contínua 0, lento 25, médio 90, rápido 180. As combinações não alteram CH7. PARAR EFEITOS local zera CH7/CH8/CH9/CH10/CH12/CH13, sem mover ou apagar o feixe e sem alterar os outros aparelhos. Os demais canais ficam preservados.

O roteador 643 é o único escritor destes canais: ajustes manuais usam canais virtuais próprios; botões enviam comando e sequência separados. Isso evita um preset bloquear a barra manual ou uma barra antiga desfazer a combinação. Controle virtual em 146CH; canais de comando óptico 144/145 (zero-based), sem alteração de patch físico. Barras marcadas MANUAL guardam o último ajuste manual e não são monitores do preset.

Focos são aplicados diretamente à saída mesmo com os pads avançados ocultos. Pulsos internos sincronizam os pads ao voltar ao Avançado, sem enviar a oscilação de sincronismo aos aparelhos. Verificações no motor e capturas nativas não substituem conferir as cores, desenhos e sentidos nos equipamentos reais.

ACENDER/APAGAR MOVES usam o mesmo protocolo, comandos 20/21. O roteador aplica CH6 diretamente e sincroniza as cinco barras de brilho quando MOVIMENTO AVANÇADO volta a ficar visível; a luz funciona mesmo com a aba avançada oculta.
