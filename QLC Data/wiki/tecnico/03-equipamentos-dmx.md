# Universos e bancos internos

No visor de um aparelho e no Monitor DMX os endereços começam em 1. No XML, o universo, o endereço do fixture e o índice local de canal começam em 0. Um fixture é a representação de um aparelho ou banco de dados. Seu ID é independente do endereço.

| Universo | ID XML | Configuração versionada | Uso |
|---|---|---|---|
| 1 | 0 | DMX USB, linha 0, dispositivo `None` no arquivo | 30 aparelhos físicos, 292 canais ocupados, maior endereço 376 |
| 2 | 1 | Reserva | Sem aparelhos ou saída associada |
| 3 | 2 | Loopback 1, entrada e saída na linha 0 | 9 bancos. Comandos, indicadores e diagnóstico interno até 268 |
| 4 | 3 | Interno | 4 pads, fixtures 34–37, canais 1–16 |
| 5 | 4 | Interno | 28 espelhos da luz, com os endereços de U1 e IDs físicos acrescidos de 500 |

**Total no QXW** — 71 fixtures, dos quais 41 internos. O nome “Universo 1 - 24 aparelhos” é uma legenda herdada. A quantidade física é obtida contando os fixtures de U1. A associação local da SL1000 pertence à mesa de operação. Não envie os universos internos para conectores físicos.

## Universo 1

| Família | IDs no XML | Modo | Canais ocupados |
|---|---|---|---|
| PAR LED 01–16 | 0–9 e 24–29 | 10CH | 160 |
| MOVE 01–04 | 10, 11, 22, 23 | 14CH | 56 |
| COB 01–04 | 12–15 | 8CH | 32 |
| Estrobo 01–04 | 16–19 | 10CH | 40 |
| Fumaça 01–02 | 20, 21 | 2CH | 4 |

Exemplo de rastreamento do branco do estrobo 03. O fixture 18 começa em A313. Seu CH5 aparece em **317** no monitor e no índice absoluto 316 no XML. O controle da base correspondente usa o fixture 518 do U5, índice local 4. A composição final chega ao 18 do U1.

## Universo 3 em numeração do monitor

| Endereços | Fixture | Responsabilidade |
|---|---|---|
| 001–164 | 38 | Escala, centro, pads, memórias, barras manuais de óptica e brilho |
| 165–176 | 39 | Sincronismo de intensidades |
| 177–188 | 46 | Controles e sinalização de ressonâncias, incluindo Tap |
| 189–200 | 41 | Reserva do antigo banco de posição. Pedidos atuais no atributo 6 do EFX 1100 |
| 201–212 | 42 | Estado dos MOVEs em 201–206 e telemetria em 207–212 |
| 213–224 | 43 | Corredor Central |
| 225–236 | 44 | Reserva. Seleções atuais nos EFX internos 968, 969 e 982 |
| 237–248 | 45 | Retorno das seleções |
| 249–256 | — | Intervalo sem fixture |
| 257–268 | 47 | Indicadores dos estados de Ressonância |

Há indicadores adicionais em posições compartilhadas entre bancos. Procure as atribuições no [motor](../../ressonancia/README.md) antes de reutilizar um índice. **268** descreve a extensão do Loopback até o último canal usado. Reduzi-la a 248 retira indicadores. O canal 207 do universo 3 consultado pela API é diferente do 207 do universo 1, que é CH7 do MOVE 01.

[Endereços físicos](../enderecos-dmx.md) · [Perfis](../canais-oficiais.md) · [Roteamento](../revisao-comandos.md) · [Suporte](README.md)
