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
