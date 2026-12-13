# Etapa 01 · Paletas de ressonância

[Catálogo visual](catalogo.html) · [Tabela DMX para impressão ou planilha](receitas.csv) · [Fonte das receitas](biblioteca.json)

![Oito paletas para os PARs](paletas.png)

**Original** preserva a composição nativa das dez ressonâncias. A biblioteca ainda não está conectada ao QLC+. O catálogo é independente e não envia comandos. As receitas são pontos de partida para avaliação presencial.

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
- **Quatro painéis de estrobo** usam receitas próprias de CH2–5. Quando CH5 é positivo, os três canais RGB ficam em 255. Na futura integração, completar primeiro a passagem para RGB integral e só então subir o branco. Ao sair, reduzir o branco antes de recolorir. Nenhuma receita aciona pisca.
- **Quatro COBs** usam CH2 e CH3 para quente e CH4 e CH5 para frio. Cada valor de `cobFrio` corresponde aos dois canais frios. Os dois quentes recebem 200 menos esse valor, seguindo a escala de mistura do motor. O total digital constante não garante a mesma luminosidade física. A frente neutra no Culto continua independente.
- **Quatro MOVEs** usam somente posições confirmadas da roda CH8. Branco 0, vermelho 20, azul 55 e âmbar 110. A escolha por componente é uma sugestão discreta para a etapa 02. Não interpolar a roda nem trocar de filtro a cada pulso. As receitas não incluem movimento, prisma ou reset.

## Avaliação na igreja

1. Na etapa 02, compare cada paleta com Original na mesma ressonância e com o mesmo brilho e andamento. Comece com intensidade baixa e sem público.
2. Observe as duas pontas e o centro da linha de PARs. Verifique se a dominante permanece reconhecível e se os painéis deixam as cores dos PARs visíveis.
3. Confira a legibilidade da frente com os COBs e se o branco dos painéis não domina os acentos. Observe as trocas da roda dos MOVEs separadamente.
4. Anote paleta, componente, aparelho e ajuste necessário. Priorize corrigir a receita do equipamento que destoou.

## Manutenção

Edite apenas `biblioteca.json` para ajustar cores. Nesta pasta, execute `python3 gerar.py` para validar os valores e gerar novamente o HTML e o CSV. Para atualizar a imagem com Chromium e Playwright instalados, execute `python3 conferir.py`. Essas ferramentas não são necessárias na mesa.
