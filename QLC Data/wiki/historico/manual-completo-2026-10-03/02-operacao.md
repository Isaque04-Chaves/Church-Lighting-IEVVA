# Cores e intensidade

[Índice](../../../README.md) · [Operação do culto](05-operacao-culto.md) · [Movimento](09-ritmos-focos.md)

## Entender as barras

A barra deslizante é chamada **fader**. Ela controla o brilho, não a cor nem o endereço DMX.

| Controle | Alcance |
| --- | --- |
| PAR 01–10, em PAR LED | Apenas o PAR identificado |
| TODOS OS PAR, em PAR LED | O conjunto dos dez PARs |
| 01–04 de COB, ESTROBOS ou MOVES | Apenas o aparelho daquela coluna |
| GRUPO, em cada coluna de OUTRAS LUZES | Apenas aquele grupo |
| NIVEL no quadro GERAL, em CULTO | Todas as luzes |

Um controle de grupo reduz o brilho do conjunto sem reposicionar as barras individuais. Para procurar uma luz apagada, confira aparelho, grupo, GERAL, cor selecionada e BLACKOUT.

## PAR LED: uma cor por aparelho

Cada cartão mostra o número e o endereço de um PAR. As opções são **BRANCO, AMBAR, AZUL, ROXO, VERMELHO, VERDE, ROSA e APAGAR**.

1. Identifique o PAR desejado.
2. Escolha uma cor no cartão.
3. Ajuste sua barra de intensidade.
4. Para apagar somente esse PAR, use APAGAR no mesmo cartão.

Mudar PAR 01 não deve alterar PAR 02. A escolha manual substitui a cor que aquele aparelho recebeu da cena de culto. Ao selecionar outra cena de culto, as cores de todos são reaplicadas.

**Exemplo de ensaio:** PAR 01 em VERMELHO e PAR 02 em AZUL. Apague PAR 01; PAR 02 deve continuar azul. Depois escolha LOUVOR para voltar à composição da cena.

Na ligação de dois PARs documentada, PAR A usa **001 / 10 CH** e PAR B usa **011 / 10 CH**. O cabo em série não obriga os dois a terem a mesma cor.

## OUTRAS LUZES

| Coluna | Botões de cor/luz | O que observar |
| --- | --- | --- |
| COB | QUENTE, NEUTRO, FRIO, APAGAR | Misturas de emissores quentes e frios; não há RGB no perfil recebido |
| ESTROBOS | BRANCO, AZUL, ROXO, APAGAR | Cor contínua e intensidade; o nome do aparelho não significa que ele esteja piscando |
| MOVES | BRANCO, APAGAR | Luz separada da posição; outras cores da roda aguardam documentação |

A escolha de cor desta coluna aplica-se ao grupo. As quatro barras numeradas equilibram cada aparelho; a barra GRUPO ajusta o conjunto.

## Valores gravados no projeto

| Controle | Valor inicial aproximado |
| --- | --- |
| PARs individuais | 70% |
| COBs individuais | 80% |
| Estrobos individuais | 50% |
| Moves individuais | 39% |
| Quatro grupos e GERAL | 100% |

Esses valores são referências do arquivo, não níveis aprovados para o templo. A sessão aberta pode ter outros ajustes. Confira sempre antes de selecionar uma cena.

## Boas práticas

Faça uma alteração por vez e observe o resultado. Não use a Mesa Simples ou o editor de canais durante a operação normal: controles diretos podem competir com a console. Se alguém os utilizou, peça ao responsável para liberar os controles antes de continuar.

Para luz contínua, use as cores/cenas e as barras. Ritmos exigem o [ensaio específico](06-sincronizacao-efeitos.md). Não há botão de emissão de fumaça.
