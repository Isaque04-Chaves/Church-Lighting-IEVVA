# Ritmos: ensaio e liberação

[Índice](../../../README.md) · [Cores e intensidade](02-operacao.md) · [Validação](04-validacao-manutencao.md)

## Situação atual

**Use este capítulo em ensaio acompanhado.** Na nuvem, duas execuções da bateria completa detectaram alteração inesperada de cor no PAR 01 ao selecionar PULSO SUAVE de COBs ou moves. Testes isolados passaram; a causa da divergência continua pendente. Até a liberação técnica, a rotina do culto deve usar cenas estáticas.

Os ritmos continuam disponíveis na console. Esta documentação não desabilitou os controles nem corrigiu o comportamento do motor.

## Funcionamento previsto

O ritmo varia somente o dimmer, que é o controle de brilho. Ele foi desenhado para conservar as cores, os níveis definidos pelo operador e a posição dos moves. Há seis padrões para cinco alvos: PAR, COB, ESTROBOS, MOVES e TODOS, totalizando 30 escolhas.

| Padrão | Tempo/padrão definido no projeto |
| --- | --- |
| PISCA LENTO | 650 ms aceso e 650 ms apagado |
| PISCA RAPIDO | 180 ms aceso e 300 ms apagado |
| PULSO SUAVE | Ciclo de 1,6 s com 16 passos de intensidade |
| ALTERNADO | Alterna pares/ímpares a cada 450 ms |
| DUPLO FLASH | Dois lampejos curtos seguidos de pausa |
| VARREDURA | Um aparelho por vez, 200 ms por posição |

Esses são tempos de software. A resposta visível depende dos aparelhos. VARREDURA inclui os equipamentos cadastrados, mesmo se estiverem desconectados: com dois PARs ligados, há uma pausa enquanto passa pelos outros oito.

Em CULTO, os ritmos têm alvo TODOS. Em PAR LED, têm alvo PAR. Em OUTRAS LUZES, escolha na coluna do grupo desejado.

## Regras previstas de seleção

- Um ritmo por vez: escolher outro padrão, mesmo de outro grupo, substitui o anterior.
- Fora do grupo selecionado, a iluminação deve continuar estática.
- PARAR EFEITOS deve retirar o ritmo e recuperar os níveis anteriores, sem trocar a cena.
- Trocar de cena deve atualizar as cores e manter o ritmo ativo.
- APAGAR LUZES deve encerrar os ritmos e apagar emissores/fechar shutters.
- Ritmo não deve acender uma cor que está em APAGAR nem um grupo cujo brilho está zerado.

Use PARAR EFEITOS para encerrar. Não dependa de clicar novamente no mesmo padrão: a rotina usa um comando explícito de parada.

## Ensaio acompanhado

1. Prepare o projeto, sem controles diretos da Mesa Simples concorrendo.
2. Escolha LOUVOR em intensidade baixa, combinada com o responsável.
3. Anote as cores e o brilho dos aparelhos antes do ritmo.
4. Escolha PAR → PISCA LENTO. Os PARs devem piscar com as mesmas cores; os demais grupos devem permanecer iguais.
5. Pressione PARAR EFEITOS. Confira a recuperação da luz contínua.
6. Teste outro padrão isoladamente. Registre resultado e qualquer mudança de cor.
7. Sob orientação técnica, teste trocas entre padrões e grupos, especialmente PISCA RAPIDO → PULSO SUAVE de COB e MOVES.
8. Encerre com PARAR EFEITOS e reaplique a cena. Se o resultado divergir, interrompa o ensaio e registre a sequência exata.

Um teste curto que passa não libera automaticamente as 30 combinações. A equipe deve conferir também uso prolongado e trocas de seleção.

## Movimento e sincronização

Não existem os antigos modos automáticos de sincronização entre moves na console vigente. A página MOVIMENTO oferece quatro pads independentes, centralização e focos reservados. Consulte [movimento e calibração](09-ritmos-focos.md).
