# Equipamentos e endereços DMX

[Início](../../README.md) · [Fontes e pendências](07-fontes-infra-real.md)

**Referência técnica · revisão de 12/10/2026.** O mapa abaixo corresponde ao projeto vigente, com 34 aparelhos, **376 canais ocupados** e último endereço 376, no Universo 1. A verificação do arquivo na nuvem passou; os modos e endereços físicos ainda precisam de conferência no local.

Voluntários não alteram este mapa durante a operação. Os números relativos abaixo descrevem o perfil recebido; não autorizam experimentar faixas de efeitos, reset ou fumaça.

## Mapa do projeto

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
| PAR LED 11 | 101 | 110 | SOG-1864F-1 / 10 CH |
| PAR LED 12 | 111 | 120 | SOG-1864F-1 / 10 CH |
| PAR LED 13 | 121 | 130 | SOG-1864F-1 / 10 CH |
| PAR LED 14 | 131 | 140 | SOG-1864F-1 / 10 CH |
| PAR LED 15 | 141 | 150 | SOG-1864F-1 / 10 CH |
| PAR LED 16 | 151 | 160 | SOG-1864F-1 / 10 CH |
| PAR LED 17 | 161 | 170 | SOG-1864F-1 / 10 CH |
| PAR LED 18 | 171 | 180 | SOG-1864F-1 / 10 CH |
| PAR LED 19 | 181 | 190 | SOG-1864F-1 / 10 CH |
| PAR LED 20 | 191 | 200 | SOG-1864F-1 / 10 CH |
| MOVE 01 | 201 | 220 | MOV 230W / 20 CH |
| MOVE 02 | 221 | 240 | MOV 230W / 20 CH |
| MOVE 03 | 241 | 260 | MOV 230W / 20 CH |
| MOVE 04 | 261 | 280 | MOV 230W / 20 CH |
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

Reservas: **377–512** (expansão). Nenhum aparelho virtual foi criado nas reservas.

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
| 7 | Programa automático |
| 8 | Velocidade do programa |
| 9 | Efeito de borda |
| 10 | Velocidade de borda |

### MOV 230W

| Canal | Função |
| --- | --- |
| 1 | Roda de cores |
| 2 | Shutter e strobo |
| 3 | Intensidade |
| 4 | Gobos |
| 5 | Prisma |
| 6 | Rotação do prisma |
| 7 | Efeito e macro |
| 8 | Foco |
| 9 | Pan |
| 10 | Pan fino |
| 11 | Tilt |
| 12 | Tilt fino |
| 13 | Velocidade de movimento |
| 14 | Lâmpada e reset |
| 15 | CH15 - não documentado |
| 16 | CH16 - não documentado |

Os canais 17–20 dos moves foram acrescentados como não documentados; não possuem comandos na console. Os primeiros 16 mantêm a descrição do perfil anterior, sem confirmação de sua correspondência no modo físico de 20 canais.

### COB 400W

| Canal | Função |
| --- | --- |
| 1 | Intensidade |
| 2 | LED1 quente |
| 3 | LED2 quente |
| 4 | LED1 frio |
| 5 | LED2 frio |
| 6 | Strobo |
| 7 | FX automáticos |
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
| 2 | Fumaça |

## Perfis e instalação — responsável técnico

Os cinco perfis ativos estão em **QLC Data/perfis-orcamento/**. O nome da pasta é histórico; são os perfis usados pelo arquivo vigente. Instale os `.qxf` diretamente na pasta pessoal de fixtures do QLC+ e reinicie o aplicativo. No Windows, o caminho usual é **C:\Users\<usuário>\QLC+\Fixtures**. Consulte [preparação](../01-preparacao.md).

A nuvem usa perfis junto da cópia de teste, pelo mecanismo local do QLC+. A saída física é removida dessa cópia; o arquivo de operação preserva a configuração DMX USB/FT232R do Universo 1.

## Distribuição e ligações documentadas

Os PARs 11–20 não têm posições físicas atribuídas no monitor; definir após a montagem. O plano 2D anterior representa PARs na barra 1A, moves na 1B, estrobos/fumaça na barra 2 e COBs na barra 3. Essa disposição é referência do projeto, não medição ou confirmação da montagem definitiva. Não use o desenho para definir destinos de foco.

A ligação de dois PARs foi informada como testada pelo usuário: **PC → USB → SL1000 → PAR A IN → PAR A OUT → PAR B IN**. PAR A em 001 e PAR B em 011, ambos em 10 CH. Isso registra aquele teste; não comprova a interface ou todos os aparelhos em outra máquina.

Ligação planejada do conjunto: **PC → USB → SL1000 → DMX → splitter 1/8 → linhas das barras**. O splitter replica o Universo 1. Confira a distribuição real e a terminação do último aparelho de cada linha antes da liberação técnica.

## Conferência física

| Grupo | Conferir no aparelho |
| --- | --- |
| PAR | 10 CH e endereços 001, 011, …, 191 |
| MOVES | 20 CH e endereços 201, 221, 241, 261; conferir tabela real do modo |
| COB | 8 CH e endereços 345, 353, 361, 369 |
| ESTROBOS | 15 CH e endereços 283, 298, 313, 328 |
| FUMAÇA | 2 CH e endereços 281, 343; ventilação manual, pulsos 2s e PARAR FUMACA |

Não dimensione circuitos elétricos pelos nomes comerciais dos perfis. Há divergências de potência nas fontes; confira as etiquetas físicas. As faixas desconhecidas e os canais técnicos permanecem fora da operação dos voluntários. Consulte [fontes e limitações](07-fontes-infra-real.md).
