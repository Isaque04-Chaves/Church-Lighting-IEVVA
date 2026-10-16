# Pan padrão e Tilt invertido — 16/10/2026

Definição esclarecida pelo operador: Pan acompanha o aumento de posição/DMX; Tilt mantém a inversão. Não troca os eixos. Limites, centro físico 0°/0°, espelhamento somente do Pan e memórias preservados.

QLC+ 5.2.2 Linux, cópia só com Loopback, sem USB/aparelhos:

- `graus.json`: 23 verificações. Cada MOVE testa explicitamente que aumentar o pad aumenta Pan e reduz Tilt, dentro dos limites. Inclui extremos, centro, todas as fontes dos três grupos, faixas individuais e oito focos.
- `cenas.json`: 11 verificações de posições individuais, indicadores após limites, repetição após manual, centralização e preservação da óptica.
- `percentuais.json`: 18 verificações de leituras dos quatro MOVEs, grupos, centros, manipulação sem atuação e recuperação dos marcadores.
- `recuperacao.json`: cinco reinícios dos oito marcadores. Todos retomaram leituras sem alteração de nenhum canal físico.
- `estrutura.json`: nove grupos estáticos, sete perfis no XSD oficial e pacote atual por SHA-256.
- `preservacao.json`: fixtures, USB, sete perfis, demais funções e 64 memórias idênticos a f3c33a4. Apenas função 643 e Pan inicial dos pads alterados no QXW.

Durante a regressão, `indicadores-antes-correcao.json` registrou falha real na recuperação do Tilt do MOVE 04 após reiniciar marcadores. O QLC+ recriou o override com ID 129; o roteador assumia ID 128. A versão final procura o override correto do próprio marcador quando a escrita em 128 não repõe o valor. Não cria overrides novos nem escreve em equipamentos. O ensaio dedicado de cinco recuperações confirmou a correção. A bateria repetível `validar-percentuais-nativos.cjs` passou a incluir cinco recuperações.

`graus` e `cenas` usam a versão anterior a essa correção restrita à leitura dos marcadores, com o mesmo roteamento Pan/Tilt final. `percentuais` e `recuperacao` usam a versão final (SHA-256 em estrutura.json). As atualizações de sentido foram testadas pela API dos widgets do motor; não houve ensaio físico no Windows, USB, aparelhos ou nova bateria de ritmos. Layout da console não mudou; a captura anterior permanece com sua proveniência original.
