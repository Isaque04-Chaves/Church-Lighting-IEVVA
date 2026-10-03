> **Registro histórico.** Esta console foi substituída. Para operar o projeto atual, consulte [Console reconstruída](11-console-nativa.md). Não aplique os scripts de migração antigos.

> **Revisão atual:** consulte [10-operacao-revisada.md](10-operacao-revisada.md). As instruções antigas de exclusividade, paletas, tempos e efeitos que trocam cores foram substituídas. A calibração física dos focos continua necessária.

# Controles detalhados

[Início](../../README.md) · [Preparação](01-preparacao.md) · [Mapa DMX](03-equipamentos-dmx.md)

Esta página documenta **GRUPOS DE LUZ**, nome atual da antiga CONTROLES DETALHADOS. Pan/Tilt e sincronização foram movidos para MOVIMENTO; piscar está em EFEITOS E PALETAS. Veja o [guia atualizado](08-console-avancada.md). Trocar de página mantém as funções em execução.

## Cores e intensidade

As quatro colunas superiores controlam **PAR LED**, **COB**, **ESTROBOS** e **MOVES — LUZ**.

1. Clique numa cor do grupo desejado.
2. Ajuste **NÍVEL** para a intensidade desse grupo.
3. Use **INTENSIDADE GERAL** para reduzir ou elevar todo o conjunto de luzes.

O controle NÍVEL atua nas funções iniciadas pelos botões manuais daquele grupo. Para reduzir uma cena completa iniciada na página do culto, use INTENSIDADE GERAL.

Cada grupo aceita uma função de cada vez. Selecionar outra cor encerra a função anterior daquele grupo. Os outros grupos continuam independentes.

- **BRANCO:** usa o canal Branco, com intensidade plena.
- **BRANCO SUAVE:** intensidade de aproximadamente 39% antes dos controles de nível.
- **ÂMBAR:** mistura Vermelho e Verde; não há canal âmbar dedicado.
- **ROXO / TURQUESA:** misturas RGB.
- **APAGAR GRUPO:** intensidade zero e emissores apagados; não altera posição nem envia reset.
- **CORES SUAVES:** alterna Azul → Roxo → Turquesa → Verde → Âmbar, em ciclo.

Os itens RGBW acima se aplicam a PAR e ESTROBOS. O estrobo usa o modo real de 15 CH; efeitos internos ficam em zero nas cenas comuns. Os botões de piscar alternam intensidade pelo software.

**COB:** os botões foram substituídos por NEUTRO, NEUTRO SUAVE, QUENTE, FRIO e quatro misturas. São dois emissores quentes e dois frios, sem cores RGB. VARIAR BRANCOS alterna cinco misturas de quente/frio.

**MOVES:** BRANCO, BRANCO SUAVE, níveis 25/40/55/70/85/100%, APAGAR e PULSO BRANCO. As faixas da roda de cores ainda não foram fornecidas; nenhuma cor foi inventada. O shutter abre em 255 conforme perfil do pastor. Valide branco, gobo aberto e foco no aparelho.

## Transição e sequência

À direita há dois controles de tempo. Eles controlam as cenas e sequências manuais dos quatro grupos. As cenas do culto têm um controle TRANSIÇÃO DO CULTO próprio.

| Controle | O que altera | Valor inicial |
| --- | --- | --- |
| TRANSIÇÃO | Tempo de subida/descida das cenas e da troca de cores | 1 segundo |
| SEQUÊNCIA · intervalo | Duração dos passos RGBW, misturas COB e pulso branco dos moves | 6 segundos |

Selecione o campo de segundos e use suas setas ou o controle circular. O campo de milissegundos permite frações de segundo: **500 ms = 0,5 s**. A mudança é aplicada automaticamente; não há botão Aplicar neste painel.

- Transição: 0,1 a 59 segundos.
- Intervalo da sequência: 0,1 a 59 segundos por passo.
- Mantenha a transição menor que o intervalo para que a cor tenha tempo de se estabelecer. Exemplo: transição de 1 s e intervalo de 6 s.
- Os ajustes não comandam a velocidade dos motores Pan/Tilt.
- A mudança afeta também as próximas execuções. Para guardar os valores escolhidos, salve o projeto pelo QLC+ depois da operação.

## Pan e Tilt dos quatro moves

Os quatro pads inferiores controlam a posição de cada move separadamente.

- **Pan:** deslocamento horizontal.
- **Tilt:** deslocamento vertical.
- Arraste o ponto dentro da grade ou use os controles de posição inferior/direito.
- As barras de limite superior/esquerda restringem a área do pad; não são intensidade.
- O centro inicial é o meio da faixa DMX, aproximadamente 128 de 255. Isso não define a direção física do feixe.

Cor e posição são independentes. As cenas de luz não gravam Pan/Tilt, para preservar a posição escolhida. Há três modos de sincronização que seguem o pad mestre; veja [Sincronização e efeitos](06-sincronizacao-efeitos.md). Ainda não existem trajetórias automáticas, calibração de limites, inversão por montagem ou posições físicas gravadas.

## Parar e apagar

- **BLACKOUT:** corta os canais de intensidade; clique novamente para liberar a luz. As sequências continuam contando tempo e Pan/Tilt pode continuar mudando.
- **PARAR CENAS:** encerra as funções de cenas/sequências. Os pads manuais continuam disponíveis; não é um comando de parada mecânica.
- **APAGAR GRUPO:** apaga apenas a coluna selecionada.

As máquinas de fumaça estão cadastradas em 2 CH: ventilador e fumaça. Não têm botões de emissão até validar as faixas configuradas no FreeStyler; veja [fontes e pendências](07-fontes-infra-real.md).

## Rotina sugerida

1. Antes da operação, confira os tempos, os níveis e as posições.
2. Selecione uma cor em cada grupo necessário.
3. Faça mudanças graduais pelo nível e pela transição.
4. Ao encerrar, pare as cenas e apague a luz conforme a rotina da equipe.

## Sincronização e efeitos de piscar

Os três botões de sincronização e os quatro efeitos aleatórios estão na faixa inferior do painel. Veja o [guia específico](06-sincronizacao-efeitos.md) para escolher o pad mestre, voltar ao controle individual e interromper os efeitos.
