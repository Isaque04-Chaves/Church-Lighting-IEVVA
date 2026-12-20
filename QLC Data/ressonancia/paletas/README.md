# Paletas de ressonância

[Catálogo visual](catalogo.html) · [Tabela DMX para impressão ou planilha](receitas.csv) · [Fonte das receitas](biblioteca.json)

![Oito paletas para os PARs](paletas.png)

**Original** preserva a composição nativa das vinte ressonâncias. O motor usa as receitas incorporadas ao QXW. O catálogo é independente e não envia comandos. As receitas são pontos de partida para avaliação presencial.

## Cor e destaques

As oito paletas usam o branco dedicado dos PARs nos acentos. A curva de CH5 acompanha o piso e a crista de cada estado. A cor permanece sob o branco durante o pico. Fora dele, uma onda distribui a dominante, a transição e a secundária entre os PARs. Supernova e Prisma trabalham do centro para as laterais. Nas demais, a onda percorre a fileira.

Para comparar, experimente **Majestade** em Supernova e **Presença** em Tidal. Em Glory, alterne **Santidade** e **Original** para comparar o azul com destaques perolados e a composição branca nativa.

## Como ler os seis componentes

| Componente | Papel na composição |
| --- | --- |
| Dominante | Estabelece a cor de base. |
| Secundária | Responde à dominante em outro grupo de equipamentos. |
| Profundidade | Sustenta os vales de intensidade entre os acentos. |
| Destaque | Marca uma expansão ou acento musical. |
| Branco | Define uma referência própria de branco, sem obrigar o uso permanente. |
| Transição | Oferece uma tonalidade intermediária para ligar as duas cores principais. |

A ordem das colunas é fixa. Os componentes são referências de cor e não uma sequência de seis passos. A coreografia continuará definindo o brilho, o ritmo e a distribuição espacial.

## Canais por família

- **16 PARs em uma linha** usam CH2–5 em RGBW. Na prévia, cada cor de tela é uma aproximação da soma de RGB com branco, limitada a 255 e corrigida com expoente 0,66. Essa conversão serve apenas para a tela.
- **Quatro painéis de estrobo** usam receitas próprias de CH2–5. Quando CH5 é positivo, os três canais RGB ficam em 255. A interpolação completa o RGB antes de subir o branco e reduz o branco antes de recolorir. Nenhuma receita aciona pisca.
- **Quatro COBs** usam CH2 e CH3 para quente e CH4 e CH5 para frio. Cada valor de `cobFrio` corresponde aos dois canais frios. Os dois quentes recebem 200 menos esse valor, seguindo a escala de mistura do motor. O total digital constante não garante a mesma luminosidade física. A temperatura de cada cena de Culto continua independente.
- **Quatro MOVEs** usam somente posições confirmadas da roda CH8. Branco 0, vermelho 20, azul 55 e âmbar 110. O branco original permanece branco. Azul, âmbar e vermelho da coreografia são associados a secundária, destaque e dominante. A roda muda com o feixe fechado, com rampas de 360 ms e espera programada de 320 ms antes da reabertura. Confirmar esse tempo com os aparelhos. As receitas não incluem movimento, prisma ou reset.

## Avaliação na igreja

1. Compare cada paleta com Original na mesma ressonância e com o mesmo brilho e andamento. Comece com intensidade baixa e sem público.
2. Observe as duas pontas e o centro da linha de PARs. Verifique se a dominante permanece reconhecível e se os painéis deixam as cores dos PARs visíveis.
3. Confira a legibilidade da frente com os COBs e se o branco dos painéis não domina os acentos. Observe as trocas da roda dos MOVEs separadamente.
4. Anote paleta, componente, aparelho e ajuste necessário. Priorize corrigir a receita do equipamento que destoou.

## Manutenção

Edite apenas `biblioteca.json` para ajustar cores. Nesta pasta, execute `python3 gerar.py` para validar os valores e gerar novamente o HTML e o CSV. Para atualizar a imagem com Chromium e Playwright instalados, execute `python3 conferir.py`. Essas ferramentas não são necessárias na mesa.


## Integração no QLC+

O gerador também atualiza as cinco amostras por paleta em `controle-web/operadores.js`. Reinstale o painel web após mudar as receitas. Rode também `python3 ressonancia/atualizar-motor.py` e `python3 gerar-pacote-operacao.py` a partir de QLC Data. O motor 960 recebe uma única seleção compartilhada pelo atributo 2 da função interna 982. As funções 983 a 991 acionam as opções. A função 992 não tem aparelhos e informa a seleção ao monitor 2719.

A camada cromática usa o contraste da composição nativa para escolher profundidade, dominante, transição e secundária. A intensidade e o branco da coreografia controlam os acentos e a mistura. COBs usam as proporções quente e fria das receitas sem substituir os dimmers. As trocas partem das últimas cores compostas e a passagem entre estados continua sob controle do motor. O relógio do Tap, a trajetória e a barra geral não recebem comandos da paleta. O tempo de troca independe da velocidade musical, inclusive em Estático.
