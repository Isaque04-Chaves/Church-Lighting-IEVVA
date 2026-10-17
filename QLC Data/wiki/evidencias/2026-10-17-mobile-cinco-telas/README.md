# Cinco telas e botões sem rolagem — 17/10/2026

Base atualizada pela main `d5b8049`. Preservados projeto e calibrações do desktop. As páginas reais são CULTO, PAR LED, OUTRAS LUZES, MOVIMENTOS e MOVIMENTO AVANÇADO; a última aba tem rótulo curto AVANÇADO no celular.

MOVIMENTOS mantém os comandos recebidos do desktop: luz dos MOVEs, cenas de posição, pisca e combinações. MOVIMENTO AVANÇADO reúne pads, posições, limites, sincronismos, edição de cenas e efeitos. Nenhuma cena ou canal foi reprogramado nesta alteração mobile.

## Navegação sem rolagem

Cada tela possui subpainéis de controles. Escolha o painel pelo seletor fixo ou pelas setas; os mesmos nós da interface nativa são movidos com seus listeners, sem clonar comandos. Grupos grandes são divididos em páginas de até quatro botões, duas barras ou um pad. Formulários longos também possuem escolha dos campos/MOVE a editar. A lista é composta a partir dos widgets do projeto atual.

O conteúdo é paginado para caber na área útil; não é recortado para esconder botões. Elementos inertes de calibração e leituras continuam inertes após a reorganização. Fora do modo mobile, os elementos retornam às posições originais da interface web.

## Verificação

402 painéis, incluindo subpáginas de formulários, conferidos nas cinco telas e em 360×600, 390×664, 390×844, 667×300, 780×300 e 844×390. Botões, campos e pads visíveis têm retângulos inteiramente dentro da viewport. Nenhum erro JavaScript. Relatório em `paineis.json`; capturas verticais/horizontais de cada tela nesta pasta.

Teste no QLC+ 5.2.2 em cópia do projeto atual sem saída física, preservando somente Loopback interno no Universo 3. Não houve ensaio em aparelho físico/Safari, medição de posição física ou liberação de controles.

A auditoria estática completa encontrou um problema anterior desta main: o QXW de `pacote-operacao-ievva.zip` difere do QXW solto recebido em `d5b8049`. O pacote não foi regenerado nem o projeto modificado neste trabalho mobile. Não declarar pacote validado para esta revisão.

Reprodução:

```sh
python 'QLC Data/controle-web/validar-paineis-mobile.py' --workspace /COPIA/SEM-SAIDA.qxw --porta 18779 --saida /PASTA/RELATORIO
```

O validador de layout contínuo anterior não comprova esta revisão paginada; use a verificação acima para os painéis mobile.
