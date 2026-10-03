> **Registro histórico.** Esta console foi substituída. Para operar o projeto atual, consulte [Console reconstruída](11-console-nativa.md). Não aplique os scripts de migração antigos.

> **Revisão atual:** consulte [10-operacao-revisada.md](10-operacao-revisada.md). As instruções antigas de exclusividade, paletas, tempos e efeitos que trocam cores foram substituídas. A calibração física dos focos continua necessária.

# Operação do culto — guia rápido

[Início](../../README.md) · [Preparação](01-preparacao.md) · [Console avançada](08-console-avancada.md)

Após o upgrade, CONTROLES DETALHADOS passou a se chamar GRUPOS DE LUZ. Movimento e efeitos têm páginas próprias. A página do culto ganhou CENTRALIZAR MOVES e LIBERAR PADS; veja o guia avançado antes de usar.

## Comece por esta página

1. Abra o projeto principal no QLC+ e maximize a janela.
2. Abra **Virtual Console → OPERAÇÃO DO CULTO**.
3. Confira se o blackout está desligado e a intensidade geral está no nível desejado.
4. Clique no momento correspondente. Aguarde a transição.

O projeto abre nesta página. Os níveis abaixo são escolhas iniciais para ensaio, ainda sem avaliação de brilho no palco. As porcentagens são valores planejados do canal Intensidade, não uma medição de luz.

![Página Operação do culto — registro anterior à migração](../operacao-culto.png)

## Cenas preparadas

| Botão | PAR LED | COB | Estrobos | Moves — luz |
| --- | --- | --- | --- | --- |
| RECEPÇÃO | Branco 40% | Neutro 45% | Apagados | Branco 10% |
| LOUVOR | Azul 65% | Neutro 60% | Turquesa 15% | Branco 45% |
| PREGAÇÃO | Branco 35% | Branco 80% | Apagados | Apagados |
| ORAÇÃO | Roxo 20% | Neutro 30% | Apagados | Branco 10% |
| AVISOS | Branco 45% | Branco 70% | Apagados | Apagados |
| ENCERRAMENTO | Âmbar 45% | Neutro 50% | Apagados | Branco 15% |
| LUZ BRANCA | Branco 60% | Branco 60% | Branco 30% | Branco 30% |
| APAGAR | Zero | Zero | Zero | Zero |

Escolher um momento interrompe qualquer efeito de piscar em execução. A sincronização Pan/Tilt, se ativada, continua.

Cada botão aplica os quatro grupos simultaneamente. Escolher outro momento encerra o conjunto anterior. Clicar novamente no botão ativo desliga aquele conjunto, pois os botões são do tipo alternar.

Nenhum desses botões altera Pan/Tilt ou aciona fumaça. Nesta página não há flashes. Eles estão disponíveis em CONTROLES DETALHADOS. Os moves usam branco enquanto as faixas da roda de cores não forem conhecidas; os COB usam mistura de branco quente/frio.

## Ajustes durante o culto

- **INTENSIDADE GERAL:** ajusta o nível de todas as luzes; está disponível nas duas páginas e representa o mesmo controle global.
- **TRANSIÇÃO DO CULTO:** define a subida/descida das cenas desta página. Valor inicial: **3 s**. Faixa: **0,1 a 59 s**. Ajuste o campo de segundos; o campo de milissegundos permite frações.
- **APAGAR:** zera a intensidade dos quatro grupos, usando o tempo de transição, sem mudar Pan/Tilt nem enviar reset.
- **BLACKOUT:** bloqueia a intensidade imediatamente. Clique novamente para liberar. A cena permanece em execução; não é um comando de parada dos motores.
- **PARAR CENAS:** encerra as funções. Os controles manuais Pan/Tilt continuam disponíveis.

O tempo da página do culto é independente do controle TRANSIÇÃO da página detalhada. Mudanças são aplicadas automaticamente; para guardar valores escolhidos, salve o projeto.

## Alternar entre as páginas

Trocar para **CONTROLES DETALHADOS** não interrompe a cena do culto.

- Escolher uma cor manual substitui apenas a parte daquele grupo; os demais continuam com o momento selecionado.
- O botão do momento pode permanecer ativo após um ajuste manual, indicando o conjunto de base. Ele não garante que todos os grupos ainda estejam nos valores originais.
- Para restaurar o momento completo, desative e reative seu botão, ou selecione outro momento e depois volte ao desejado.
- O controle NÍVEL da página detalhada atua nas funções iniciadas pelos botões manuais daquele grupo. Para uma cena completa do culto, use INTENSIDADE GERAL.
- Pan/Tilt permanece na posição escolhida, mesmo quando outra cena de luz é selecionada.

## Ensaio da equipe

Antes de operar com aparelhos físicos, ensaie a sequência:

**Recepção → Louvor → Pregação → Oração → Avisos → Encerramento → Apagar**.

A pessoa que vai operar deve conseguir identificar o botão ativo, mudar o tempo, ajustar a intensidade geral, liberar o blackout e voltar à página principal sem interromper a cena.

## Quando os aparelhos chegarem

Ajuste os níveis por momento após observar o palco e a imagem das câmeras. Confira a tabela real DMX e calibre as posições dos moves antes de usar o conjunto no culto. O guia não substitui a validação física.
