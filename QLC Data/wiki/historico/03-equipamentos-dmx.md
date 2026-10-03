# Equipamentos e endereços DMX

[Início](../../README.md) · [Fontes e pendências](07-fontes-infra-real.md)

Mapa migrado em 03/10/2026 a partir dos arquivos do pastor e das fotos locais. 24 aparelhos; **260 canais ocupados**, último endereço 376. Universo 1.

| Aparelho | Início | Fim | Perfil |
| --- | --- | --- | --- |
| PAR LED 01 | 001 | 010 | SOG-1864F-1 / 10 CH |
| PAR LED 02 | 011 | 020 | SOG-1864F-1 / 10 CH |
| PAR LED 03 | 021 | 030 | SOG-1864F-1 / 10 CH |
| PAR LED 04 | 031 | 040 | SOG-1864F-1 / 10 CH |
| PAR LED 05 | 041 | 050 | SOG-1864F-1 / 10 CH |
| PAR LED 06 | 051 | 060 | SOG-1864F-1 / 10 CH |
| PAR LED 07 | 061 | 070 | SOG-1864F-1 / 10 CH |
| PAR LED 08 | 071 | 080 | SOG-1864F-1 / 10 CH |
| PAR LED 09 | 081 | 090 | SOG-1864F-1 / 10 CH |
| PAR LED 10 | 091 | 100 | SOG-1864F-1 / 10 CH |
| MOVE 01 | 201 | 216 | MOV 230W / 16 CH |
| MOVE 02 | 217 | 232 | MOV 230W / 16 CH |
| MOVE 03 | 233 | 248 | MOV 230W / 16 CH |
| MOVE 04 | 249 | 264 | MOV 230W / 16 CH |
| FUMACA 01 | 281 | 282 | FOG HAZER 1500W / 2 CH |
| ESTROBO 01 | 283 | 297 | STROBO 1000W - 48+8 segmentos / 15 CH |
| ESTROBO 02 | 298 | 312 | STROBO 1000W - 48+8 segmentos / 15 CH |
| ESTROBO 03 | 313 | 327 | STROBO 1000W - 48+8 segmentos / 15 CH |
| ESTROBO 04 | 328 | 342 | STROBO 1000W - 48+8 segmentos / 15 CH |
| FUMACA 02 | 343 | 344 | FOG HAZER 1500W / 2 CH |
| COB 01 | 345 | 352 | COB 400W / 8 CH |
| COB 02 | 353 | 360 | COB 400W / 8 CH |
| COB 03 | 361 | 368 | COB 400W / 8 CH |
| COB 04 | 369 | 376 | COB 400W / 8 CH |

Reservas: **101–200** (10 PAR futuros), **265–280** (espaço liberado pela correção dos moves para 16 CH), **377–512** (expansão). Nenhum aparelho virtual foi criado nas reservas.

## Canais relativos

### SOG-1864F-1

| Canal | Função |
| --- | --- |
| 1 | Intensidade |
| 2 | Vermelho |
| 3 | Verde |
| 4 | Azul |
| 5 | Branco |
| 6 | Strobo |
| 7 | Programa automatico |
| 8 | Velocidade programa |
| 9 | Efeito borda |
| 10 | Velocidade borda |

### MOV 230W

| Canal | Função |
| --- | --- |
| 1 | Roda de cores |
| 2 | Shutter e strobo |
| 3 | Intensidade |
| 4 | Gobos |
| 5 | Prisma |
| 6 | Rotacao prisma |
| 7 | Efeito e macro |
| 8 | Foco |
| 9 | Pan |
| 10 | Pan fino |
| 11 | Tilt |
| 12 | Tilt fino |
| 13 | Velocidade movimento |
| 14 | Lampada e reset |
| 15 | CH15 - nao documentado |
| 16 | CH16 - nao documentado |

### COB 400W

| Canal | Função |
| --- | --- |
| 1 | Intensidade |
| 2 | LED1 quente |
| 3 | LED2 quente |
| 4 | LED1 frio |
| 5 | LED2 frio |
| 6 | Strobo |
| 7 | FX automaticos |
| 8 | Reset |

### STROBO 1000W - 48+8 segmentos

| Canal | Função |
| --- | --- |
| 1 | Intensidade |
| 2 | Vermelho |
| 3 | Verde |
| 4 | Azul |
| 5 | Branco |
| 6 | Cor |
| 7 | Modo RGB |
| 8 | Velocidade RGB |
| 9 | Modo branco |
| 10 | Velocidade branco |
| 11 | Strobo RGBW |
| 12 | Modo RGBW |
| 13 | Velocidade RGBW |
| 14 | Cor fundo |
| 15 | Tom fundo |

### FOG HAZER 1500W

| Canal | Função |
| --- | --- |
| 1 | Ventilador |
| 2 | Fumaca |

## Instalação

Perfis ativos: `perfis-orcamento/*.qxf`, instalados diretamente em `C:\Users\Windows\QLC+\Fixtures`. Reinicie o QLC+ para recarregar a biblioteca.

Layout frontal: PAR no fundo (1A), moves na barra 1B, estrobos e fumaça na barra 2, COB na frente (3). Fileiras centralizadas em X = 2,5 m, com margens de 0,4 m; veja [geometria atual](08-console-avancada.md). A escala 2D é esquemática.

Ligação de teste já confirmada pelo usuário: PC → USB → SL1000 → PAR A IN → PAR A OUT → PAR B IN. PAR A em 001 e B em 011, ambos 10 CH. A saída DMX USB/FT232R do Universo 1 está configurada.

Instalação completa: PC → USB → SL1000 → DMX → splitter 1/8. Saídas 1–4 para barras 1A, 1B, 2 e 3; terminador no último aparelho de cada linha. O splitter replica o Universo 1.
