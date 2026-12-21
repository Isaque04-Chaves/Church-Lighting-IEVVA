# Mapas DMX de operação

[Endereços A001–A376](enderecos-dmx.md) · [Origem dos perfis](tecnico/07-fontes-infra-real.md) · [Universos e índices XML](tecnico/03-equipamentos-dmx.md)

As tabelas usam a ordem local de cada aparelho e os valores inteiros de 0 a 255. Reúnem os modos empregados no projeto e as correções do operador. O nome do canal indica sua função. Um valor alto em roda, macromodo ou reset pode disparar um efeito ou reinicialização. Evite aplicar 255 indiscriminadamente. O botão Todos 100% trata intensidade.

## PAR LED — 10CH

| Canal | Função | Comportamento |
|---|---|---|
| 1 | Dimmer | 0 apagado a 255 máximo |
| 2, 3, 4, 5 | Vermelho, verde, azul e branco, respectivamente | 0–255 por emissor |
| 6 | Estroboscópio | Controle do efeito. Base contínua em 0 no projeto. |
| 7 | Programa | 0–50 sem função, 51–100 seleção de cores, 101–150 salto, 151–200 gradual, 201–250 pulso, 251–255 som |
| 8 | Velocidade | Lento a rápido quando CH7 está em 51–250. Em 251–255 seleciona modo de som. |
| 9 | Borda | 0–3 desligada, 4–50 função 1, 51–100 função 2, 101–150 função 3, 151–200 função 4, 201–255 função 5 |
| 10 | Velocidade da borda | 0–255 |

O comando de desligamento da borda usa CH9. Mudar apenas CH10 altera o ritmo do desenho selecionado. A operação de grupo preserva os endereços individuais necessários aos degradês.

## Estrobos — 10CH

| Canal | Função | Comportamento |
|---|---|---|
| 1 | Dimmer | 0–255 intensidade geral |
| 2, 3, 4, 5 | R, G, B e W | 0–255 por emissor |
| 6 | Estroboscópio | Efeito e velocidade. Em ressonâncias, o painel recebe acentos de intensidade com CH6 em 0. |
| 7 | Programa | 0–50 sem função, 51–100 cores, 101–150 salto, 151–200 gradual, 201–250 pulso, 251–255 som |
| 8 | Velocidade | Ajusta a função de CH7 em 51–250 ou seleciona o modo de som em 251–255. |
| 9 | Círculo | 0–3 desligado, 4–50 função 1, 51–100 função 2, 101–150 função 3, 151–200 função 4, 201–255 função 5 |
| 10 | Velocidade do círculo | 0–255 do lento ao rápido |

A barra **Branco** escreve apenas CH5 dos quatro painéis, nos endereços **287, 302, 317 e 332**. O botão de cor Branco acende o painel inteiro com RGBW. O CH1 permanece o controle de nível. Evite implementar o slider copiando a receita do botão.

## BEAM 230W — 14CH

| Canal | Função | Comportamento |
|---|---|---|
| 1 / 2 | Pan principal / fino | Dois bytes de 0–255. Faixa útil do eixo de 130 a 210 no principal. |
| 3 / 4 | Tilt principal / fino | Dois bytes de 0–255. Faixa útil de 17 a 127 no principal. |
| 5 | Velocidade de Pan e Tilt | 0–255. O tempo calculado da trajetória é outra variável. |
| 6 | **Dimmer** | 0 apaga o feixe, 1–255 brilho crescente |
| 7 | Estrobo | **0 contínuo**, 1–250 pisca crescente, 251–255 contínuo. Para apagar use CH6. |
| 8 | Roda de cores | 0–127 fixas, 128–191 rotação rápida a lenta, 192–255 inversa lenta a rápida. Branco 0, vermelho 20, azul 55, âmbar 110. |
| 9 | Roda de gobos | 0–127 fixos, 128–191 rotação rápida a lenta, 192–255 inversa lenta a rápida |
| 10 | Prisma | 0–7 desligado, 8–127 ligado, 128–255 rotação crescente |
| 11 | Foco óptico | 0–255. As combinações com gobo ou prisma chamam 127. |
| 12 | Uniforme / colorido | 0–7 desligado, 8–127 homogeneização, 128–255 colorido. Uniforme padrão em 64. |
| 13 | Automação interna | 0–9 comandos dos demais canais, 10–104 automático rápido, 105–255 som. O projeto abre em 0. |
| 14 | Reinicialização | 0–249 sem reset, 250–255 por cinco segundos reinicia. Sem botão de operação. |

[Posições e escalas](limites-graus.md) · [Combinações ópticas](combinacoes-moves.md). A troca de cor usa valores discretos. Interpolar numericamente entre duas cores percorreria outros filtros.

## COB — 8CH

| Canal | Função | Comportamento |
|---|---|---|
| 1 | Dimmer | 0 apagado a 255 máximo |
| 2 e 3 | **Branco quente**, emissores 1 e 2 | 0 desligado, 1–255 intensidade |
| 4 e 5 | **Branco frio**, emissores 1 e 2 | 0 desligado, 1–255 intensidade |
| 6 | Estrobo | 0–255 velocidade |
| 7 | Programa | 0–50 controle DMX, 51–100 cores programadas, 101–150 salto, 151–200 gradual, 201–250 pulso, 251–255 pulso conforme tabela recebida |
| 8 | Velocidade da função | 0–255 |

Quente atua no primeiro par. Frio atua no segundo. Neutro mistura as duas temperaturas. Uma cena pode trabalhar proporções diferentes entre centro e pontas.

## Fumaça — 2CH

CH1 regula a ejeção e CH2, a ventoinha. Zero desliga cada canal. Valores positivos no painel percorrem as faixas de trabalho 40–100 e 180–255, respectivamente. Consulte os [controles e a parada](fumaca.md). As duas máquinas completam os 30 aparelhos e os **292 canais físicos** do universo 1.

[Voltar ao guia](../README.md)
