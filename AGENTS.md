# Instruções do projeto

## Comunicação e precisão

Responda em português. Priorize precisão, clareza e execução. Diferencie fatos documentados, inferências e hipóteses. Não invente faixas DMX nem posições físicas. Registre decisões relevantes e pendências em CONTEXTO.md. Tilt também é relativo (0%=DMX17, 50%=DMX72, 100%=DMX127); preserve os snapshots Tilt. A escala vigente de Pan é relativa (0%=DMX210, 50%=DMX170, 100%=DMX130); valide posições com QLC Data/verificacao/validar-pan-relativo.cjs e preserve os snapshots de precisão das cenas migradas.

## Fontes e versão vigente

Leia CONTEXTO.md, QLC Data/README.md e QLC Data/wiki/11-console-nativa.md antes de modificar a iluminação. O arquivo de operação é QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw; a versão de referência é QLC+ 5.2.2.

As páginas vigentes são CULTO, PAR LED, OUTRAS LUZES, MOVIMENTOS e MOVIMENTO AVANÇADO. Guias antigos e scripts de migração são históricos; não os execute sobre o projeto atual sem avaliar suas consequências.

## Alterações e validação

Preserve equipamentos, endereços, perfis e configuração USB salvo solicitação explícita para alterá-los. Trabalhe em cópias de teste sem saída física ao executar testes automáticos. As cenas de intensidade de Interno/Ritmos devem permanecer visíveis para o motor (sem Hidden=True): o QLC+ 5.2.2 salva valores de cenas ocultas como zero. Não confunda validação XML, simulação ou resultados históricos com uma nova validação no motor real ou nos aparelhos.

Regenerar a console com wiki/reconstruir-console.py substitui cenas e controles. Antes disso, incorpore ao gerador quaisquer calibrações e alterações manuais que devam ser mantidas.

Não acione fumaça, reset/lâmpada ou faixas não documentadas. Focos reservados permanecem desabilitados até calibração real. Consulte Info/ e wiki/07-fontes-infra-real.md para evidências e limitações dos perfis.

Alguns scripts dependem de instalações, caminhos e serviços locais. Verifique essas dependências antes de executar em outro PC ou na nuvem. Relate exatamente quais verificações foram executadas e quais continuam pendentes.

## Calibração física dos MOVEs

A referência vigente, confirmada fisicamente pelo operador para as dez cenas, está em `QLC Data/calibracao/2026-11-04-bcb3326/`. Antes e depois de editar a interface/projeto, execute `python "QLC Data/verificacao/verificar-checkpoint-atual.py"`. Essa guarda protege80 memórias, vínculos, limites, chamadas dos focos, roteador completo, fixtures, saídas e oito perfis; confere também o ZIP de recuperação e os hashes de cada arquivo. A auditoria principal executa essa guarda.

O checkpointe7c9add e `verificacao/verificar-calibracao-moves.py` são históricos: comparam64 memórias e um roteador anterior às extensões autorizadas. Sua divergência com a main atual já foi documentada; não restaurar o projeto antigo nem sobrescrever checkpoints para aprovar testes. Uma recalibração física autorizada exige outra pasta datada, mantendo a referência anterior e registrando origem/justificativa.

O fade fixo de0,8s em ACENDER/APAGAR MOVEs está delimitado em `QLC Data/calibracao/extensao-fade-moves-800ms.json`. O verificador normaliza esse único comando de intensidade antes de conferir o roteador original; as memórias e transformações de posição permanecem protegidas.

Referência recebida em24/10/2026: o checkpointe7c9add já divergia na main0cb6382 em memórias/saídas. Preserve a referência de software com `verificacao/verificar-preservacao-atual.py`; não a confunda com nova calibração física. A extensão óptica em `calibracao/extensao-optica-2026-10-24.json` normaliza somente os dois comandos ópticos alterados, mantendo o restante do roteador protegido.

04/11/2026: a referência de software vigente é b3c3589; banco adicional39 exclusivamente interno faz a sincronização de intensidade. Verificador normaliza apenas esse banco e sua extensão de saída interna; os80 valores e transformações de posição continuam exatos; a extensão de sincronização de brilho normaliza somente os dois comandos autorizados em extensao-sync-brilho-2026-11-04.json. Slider503 fica em MOVIMENTOS.

Checkpoint de software das dez cenas: `QLC Data/calibracao/2026-11-04-bcb3326/`. Execute `verificacao/verificar-checkpoint-atual.py` para proteger80 valores e roteador completo. Não chamar de checkpoint fisicamente validado sem confirmação do operador. Não sobrescrever referências anteriores.

Confirmação do operador registrada em04/11/2026: as dez cenas do checkpoint2026-11-04-bcb3326 estão validadas fisicamente, incluindo cenas9 e10. Não alterar posições ao atualizar a interface; preservar a referência física anterior. O agente não fez ensaio físico.

## Marcação A/B

A sequência autorizada fica na extensão `QLC Data/marcacao/roteador.js`, embarcada na função643. Dois bancos internos40/41 e Loopback200canais não alteram o patch físico. `verificar-checkpoint-atual.py` normaliza exclusivamente essa extensão documentada em `calibracao/extensao-marcacao-ab.json`, preservando as80 memórias originais. A primeira validação física de A/B foi confirmada pelo operador em09/11/2026 e está em `QLC Data/calibracao/2026-11-09-marcacao-730cf65/`; preservar as16 posições e os tempos1s/20s/0,1s. O antigo controle de liberação2379 foi substituído, a pedido do operador, pela espera após pisca0–120s (padrão2s); não reinterpretar o valor histórico1 como nova espera. O checkpoint das80 memórias anteriores permanece separado. O salvamento do operador em730cf65 reorganizou blocos Command e ordem de fixtures, sem mudar o código lógico; a guarda e o atualizador foram adaptados para comparar o código decodificado completo, independentemente da repartição em Command, e a guarda aceita a reordenação de fixtures mantendo suas definições exatas por ID. Não restaurar o arquivo antigo nem sobrescrever checkpoints para aprová-lo. Ao editar a fonte, use `marcacao/atualizar-roteador.py`, confira a guarda antes/depois, rode os testes de motor/web em cópia sem saída e regenere os pacotes.

## Revisão de15/11/2026

Preservar as80 memórias e A/B recebidos na main2a168a4. Referência adicional exclusivamente de software em calibracao/2026-11-15-software-2a168a4, sem substituir checkpoints físicos. Corredor Central acrescenta oito memórias880–887 no banco interno43, copiadas inicialmente do centro editável. Aleatório inclui todas as onze posições por solicitação explícita; exceção à antiga reserva de focos, aguardando calibração de Corredor. Não excluí-lo automaticamente.

Fade padrão fixo700ms, inclusive acender/apagar e transições de foco; preservar zeros discretos, passos próprios de ritmos e tempos A/B. Uniforme64 por padrão e MOVEs apagados na abertura. Bancos internos44/45 tratam pedidos/feedback de seleções; Loopback248, sem mudança no patch físico/USB/oito perfis. Seleções: operacao/selecoes.json; atualizar emissores com operacao/atualizar-selecoes.py e roteador com marcacao/atualizar-roteador.py, ambos idempotentes. Validar simulação validar-movimentos-aleatorios.cjs, motor validar-pan-relativo.cjs, web validar-demandas-moves-web.py e auditoria/guarda. Não confundir software/Loopback com teste físico.

16/11/2026: aleatório cerca de60% mais rápido (transição438ms, pausa625ms após chegada). Chamadas manuais continuam700ms; marcação A/B e calibrações preservadas.
