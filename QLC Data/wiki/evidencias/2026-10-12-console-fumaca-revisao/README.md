# Console Full HD e fumaça conjunta — revisão de 12/10/2026

O projeto tem 638 funções e 202 widgets, mantendo aparelhos, perfis, endereços, USB e vista 2D. Console nativa priorizada em 1920×1080; margens, colunas, cores e controles gerais padronizados. Quatro botões LUZ CONTINUA usam a função 377 já existente. A web segue complementar, com 29 faders e quatro pads.

## Evidências desta execução

- `ritmos.json`: 42 verificações, incluindo 35 ritmos.
- `fades-bordas.json`: nove verificações de rampas, bordas e preservação.
- `movimento.json`: seis verificações de direção, dimmer e geral.
- `ajustes-moves.json`: onze verificações dos nove ajustes manuais.
- `formatura-continua.json`: nove verificações das duas cores nos 24 aparelhos RGB, apagar, direção preservada e quatro atalhos de luz contínua. COBs são apoio quente/frio, sem RGB.
- `fumaca.json`: nove verificações de barras conjuntas, faixas, zero, parada, retomada, continuidade e reconexão; todos os quadros de partida observados respeitaram o nível solicitado, sem pico acima dele.
- `holyrics.json` / `ensaio-holyrics.json`: 28 verificações do módulo com adaptação da API h e motor QLC+ real, sem Holyrics Windows.
- `web/validacao-web.json`: 16 layouts, toque nos ajustes e nas duas barras de fumaça, parada com sincronização da ejeção, reconexão e focos bloqueados.
- `resumo.json`: totais, escopo e hashes.

Total: 114 verificações automatizadas, mais 16 layouts web. Relatórios da iluminação foram executados antes do ajuste final de arredondamento e espera inicial dos controladores de fumaça; esses controladores foram revalidados especificamente. As 632 funções anteriores de iluminação foram preservadas; somente PARAR FUMACA foi ampliado e cinco funções de fumaça adicionadas.

## Limites e repetição

QLC+ 5.2.2 Linux, cópia ArtNet somente 127.0.0.1 → 127.0.0.2:6454, Full, sem USB/entradas. Scripts `.cjs` usam caminhos/portas da nuvem e verificam essa cópia; executar clientes sequencialmente. Interface web em outra instância sem Input/Output, porta 18766; captura nativa em Xvfb :101, porta 18768, sem Input/Output. Não executar estes testes conectado aos aparelhos.

Os testes web foram ajustados para aguardar botões Toggle livres, capturar o comando do widget exato e tocar num valor diferente do já selecionado. Não foram removidas as verificações de envio; a execução final passou, incluindo fumaça.

Nenhum equipamento físico foi acionado. Faixas e mapa ilustrativo dos MOVEs não foram confirmados no fabricante. Estrobo 03 continua com diagnóstico físico pendente. [Lista completa](../../revisao-comandos.md).
