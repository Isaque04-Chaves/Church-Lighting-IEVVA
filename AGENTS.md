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

O checkpoint confirmado pelo operador está em `QLC Data/calibracao/2026-10-17-e7c9add/`. Antes e depois de editar a interface ou o projeto, execute `python "QLC Data/verificacao/verificar-calibracao-moves.py"`. Preserve as 64 memórias (widgets 800–863), os snapshots/transformações do roteador 643, perfis físicos e patch. A extensão técnica autorizada para dez cenas está delimitada em `QLC Data/calibracao/extensao-dez-cenas.json`: apenas quatro comandos do roteador e o controlador interno 38/perfil164 canais foram ampliados. O verificador desfaz essa extensão em memória e compara o conteúdo original ao checkpoint. Não sobrescreva o checkpoint para fazer a verificação passar. Uma recalibração física autorizada exige novo checkpoint datado, mantendo o anterior e registrando origem/justificativa. O arquivo original e os perfis estão no ZIP com SHA-256 em mapa.json.

O fade fixo de0,8s em ACENDER/APAGAR MOVEs está delimitado em `QLC Data/calibracao/extensao-fade-moves-800ms.json`. O verificador normaliza esse único comando de intensidade antes de conferir o roteador original; as memórias e transformações de posição permanecem protegidas.

Referência recebida em24/10/2026: o checkpointe7c9add já divergia na main0cb6382 em memórias/saídas. Preserve a referência de software com `verificacao/verificar-preservacao-atual.py`; não a confunda com nova calibração física. A extensão óptica em `calibracao/extensao-optica-2026-10-24.json` normaliza somente os dois comandos ópticos alterados, mantendo o restante do roteador protegido.

04/11/2026: a referência de software vigente é b3c3589; banco adicional39 exclusivamente interno faz a sincronização de intensidade. Verificador normaliza apenas esse banco e sua extensão de saída interna; os80 valores e transformações de posição continuam exatos; a extensão de sincronização de brilho normaliza somente os dois comandos autorizados em extensao-sync-brilho-2026-11-04.json. Slider503 fica em MOVIMENTOS.

Checkpoint de software das dez cenas: `QLC Data/calibracao/2026-11-04-bcb3326/`. Execute `verificacao/verificar-checkpoint-atual.py` para proteger80 valores e roteador completo. Não chamar de checkpoint fisicamente validado sem confirmação do operador. Não sobrescrever referências anteriores.

Confirmação do operador registrada em04/11/2026: as dez cenas do checkpoint2026-11-04-bcb3326 estão validadas fisicamente, incluindo cenas9 e10. Não alterar posições ao atualizar a interface; preservar a referência física anterior. O agente não fez ensaio físico.
