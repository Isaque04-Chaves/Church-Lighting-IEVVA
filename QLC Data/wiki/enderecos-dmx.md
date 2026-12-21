# Endereços DMX — modos oficiais

**[Consulte os mapas oficiais dos canais](canais-oficiais.md).** Configure cada aparelho no modo indicado, mantendo os endereços.

Os canais 161–200 ficam livres no projeto. Os quatro PARs de reserva foram retirados da programação.

| Aparelho | Visor | Modo | Intervalo |
| --- | --- | --- | --- |
| PAR LED 01 | **A001** | 10 canais | 001–010 |
| PAR LED 02 | **A011** | 10 canais | 011–020 |
| PAR LED 03 | **A021** | 10 canais | 021–030 |
| PAR LED 04 | **A031** | 10 canais | 031–040 |
| PAR LED 05 | **A041** | 10 canais | 041–050 |
| PAR LED 06 | **A051** | 10 canais | 051–060 |
| PAR LED 07 | **A061** | 10 canais | 061–070 |
| PAR LED 08 | **A071** | 10 canais | 071–080 |
| PAR LED 09 | **A081** | 10 canais | 081–090 |
| PAR LED 10 | **A091** | 10 canais | 091–100 |
| PAR LED 11 | **A101** | 10 canais | 101–110 |
| PAR LED 12 | **A111** | 10 canais | 111–120 |
| PAR LED 13 | **A121** | 10 canais | 121–130 |
| PAR LED 14 | **A131** | 10 canais | 131–140 |
| PAR LED 15 | **A141** | 10 canais | 141–150 |
| PAR LED 16 | **A151** | 10 canais | 151–160 |
| MOVE 01 | **A201** | 14 canais | 201–214 |
| MOVE 02 | **A221** | 14 canais | 221–234 |
| MOVE 03 | **A241** | 14 canais | 241–254 |
| MOVE 04 | **A261** | 14 canais | 261–274 |
| FUMACA 01 | **A281** | 2 canais | 281–282 |
| ESTROBO 01 | **A283** | 10 canais | 283–292 |
| ESTROBO 02 | **A298** | 10 canais | 298–307 |
| ESTROBO 03 | **A313** | 10 canais | 313–322 |
| ESTROBO 04 | **A328** | 10 canais | 328–337 |
| FUMACA 02 | **A343** | 2 canais | 343–344 |
| COB 01 | **A345** | 8 canais | 345–352 |
| COB 02 | **A353** | 8 canais | 353–360 |
| COB 03 | **A361** | 8 canais | 361–368 |
| COB 04 | **A369** | 8 canais | 369–376 |

## Ocupação do universo 1

São **292 canais ocupados**. A conta é 16 × 10 dos PARs, 4 × 14 dos MOVEs, 2 × 2 das máquinas, 4 × 10 dos painéis e 4 × 8 dos COBs. A ocupação termina em 376. O último número inclui intervalos vazios.

**Intervalos livres** — 161–200, 215–220, 235–240, 255–260, 275–280, 293–297, 308–312, 323–327, 338–342 e 377–512. Total de 220 canais livres. Preserve as lacunas e os endereços na manutenção.

Para achar um canal no monitor, some ao endereço inicial o número do canal menos um. No COB 01, CH2 e CH3 são 346 e 347, CH4 e CH5 são 348 e 349. No MOVE 02, CH6 é 226. Os [bancos internos](tecnico/03-equipamentos-dmx.md) não ocupam esta linha.

[Voltar ao guia](../README.md)
