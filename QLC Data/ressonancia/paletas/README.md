# Biblioteca cromática

[Catálogo local em HTML](catalogo.html) · [Valores DMX em CSV](receitas.csv) · [Fonte das receitas](biblioteca.json) · [Guia da mesa](../../wiki/16-paletas.md)

![Menu de paletas aberto na interface web](../../wiki/imagens/formacao/paletas.png)

## Escolhas do operador

**0 Original** conserva a composição nativa de cada uma das vinte ressonâncias. As outras oito opções recolorem a composição em andamento. As amostras do menu representam as cores dos PARs. A imagem na tela é uma aproximação. A projeção na superfície, o nível ajustado e a contribuição das demais fontes influenciam a cor percebida.

| Código | Paleta | Uso visual | Compare com |
|---|---|---|---|
| 1 | Majestade | Violeta real e ouro, celebração | Kaleido em Original |
| 2 | Presença | Azul profundo e lavanda, adoração | Rain em Original |
| 3 | Glória | Champagne e âmbar, elevação | Horizon em Santidade |
| 4 | Avivamento | Rubi, fogo e magenta para o ápice | Ignition em Majestade |
| 5 | Eternidade | Azul elétrico e ciano, imersão | Gravity em Presença |
| 6 | Graça | Rosa, coral e lilás, oração | Ember em Glória |
| 7 | Esperança | Jade e turquesa, renovação | Pendulum em Eternidade |
| 8 | Santidade | Pérola e azul glacial, contemplação | Sanctum em Original |

Para treinar, use a mesma ressonância e mantenha o brilho e o andamento ao mudar a paleta. Compare fundo, painel e frente em momentos semelhantes do ciclo. Depois deixe a paleta fixa e passe para outra ressonância. Isso separa a contribuição da cor e da coreografia.

## Receita e distribuição

A ordem de cada receita é **dominante, secundária, profundidade, destaque, branco e transição**. São funções da composição. A dominante define a base. A secundária cria outra região de cor. A profundidade define os vales. O destaque prepara o acento. O branco dá luminosidade própria. A transição liga as cores. O motor mistura essas referências conforme posição e fase.

- **PARs** — `par` contém seis vetores RGBW. Nas dez ressonâncias da grade, a distância RGB entre as cores de origem recupera a posição na onda da partitura, já com TAP e evolução orgânica. O gerador `trajetorias.py` interpola sombra, centro e luz em OKLCH, usando RGB linear como aproximação dos emissores. O centro é a dominante da receita, ou a secundária em Santidade. As 33 amostras de cada curva entram no projeto antes da execução. O motor interpola amostras vizinhas, preserva a profundidade lateral e usa as dez aberturas de `paletteWidths` para cada paleta, de Rupture a Sanctum. O menu web mostra cinco pontos do percurso completo. O catálogo e o CSV documentam as receitas de base. A primeira coleção mantém a onda independente.
- **Branco de PAR** — O CH5 conserva o pulso da partitura. Os três primeiros valores do perfil em `addScore` definem o início, o fim da subida e o ganho do branco. Os picos nativos em Kaleido e Ember ficam abaixo dos antigos limiares. Os novos intervalos são 24–56 e 3–12, respectivamente. Para comparar as 90 combinações em Normal e com TAP a 110 e 141 BPM, execute `node verificacao/validar-partituras.cjs` em `QLC Data`. O ensaio mede valores DMX.
- **Painéis** — `painel` contém seis vetores próprios. A fase cromática tem deslocamento de 0,42 ciclo. No tratamento de branco do motor, o RGB chega ao máximo antes da subida de W. A volta reduz W antes da recoloração. O slider de branco manual em Outras Luzes é uma exceção intencional, limitado ao canal W.
- **COBs** — a receita `cobFrio` orienta a mistura espacial e temporal. Para uma fração fria em valor DMX `f`, CH4 e CH5 recebem `f`, CH2 e CH3 recebem `200 − f`. O brilho depende de CH1. A cena de Culto tem sua própria temperatura.
- **MOVEs** — `roda` usa somente posições conhecidas de CH8. Branco 0, vermelho 20, azul 55 e âmbar 110. O código mapeia o papel da cor original para a receita. Para trocar o filtro, reduz o feixe, seleciona discretamente a roda e recupera o nível. O passo de rampa usa 360 ms e a retenção, 320 ms. As receitas não comandam direção ou reset.

## Edição por agentes

O [compositor](compor.js) transforma o quadro já calculado pela coreografia. O relógio de paleta guarda a mistura visível como origem quando há nova escolha. A duração compartilhada é 1,4 s. Os códigos 0–8 são usados na mesa e no navegador. Conserve a ordem de `biblioteca.json`, incluindo os seis componentes por família.

Com uma alteração autorizada e em cópia de trabalho, `python ressonancia/paletas/gerar.py` a partir de `QLC Data` valida e atualiza catálogo, receitas CSV e amostras em `controle-web/operadores.js`. `conferir.py` usa Playwright e Chromium em 375, 768 e 1240 px e escreve `paletas.png`. Reincorpore as receitas no motor, na simulação e no pacote pelo [fluxo de geração](../../../CONTRIBUTING.md). Confira `node verificacao/validar-paletas.cjs`. Reinstale o painel web ao distribuir uma mudança de amostras.
