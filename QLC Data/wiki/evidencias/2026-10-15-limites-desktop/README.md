# Limites Pan/Tilt na aplicação desktop

**Registro anterior à correção:** os testes abaixo usaram Tilt mínimo de 30%. O padrão vigente foi corrigido para 20%; veja [a validação da correção](../2026-10-15-tilt-minimo-20/README.md).

QLC+ 5.2.2 / Qt 6.8.2, Linux, sem saída física. **MOVIMENTO → AJUSTES DOS MOVEs → LIMITES** disponibiliza quatro controles percentuais por aparelho. A opção EFEITOS mantém os nove controles CH5–13. Não foi necessário alterar o QLC+.

Os quatro MOVEs abrem com **Pan mínimo 40/máximo 60%; Tilt mínimo 30/máximo 50%**. Os controles 600–615 armazenam porcentagens inteiras 0–100 e são compartilhados com campos/alças da página web de operadores. Instale projeto e os quatro arquivos web da mesma revisão; a página rejeita projetos com os controles antigos de 0–255.

Os limites usam a escala do pad, preservando a inversão dos dois eixos já existente. PAN/TILT ENVIADOS mostram o DMX depois dessa inversão: Tilt 30–50% no pad corresponde a 70–50% na saída. Não são ângulos físicos. Para abrir dentro da faixa, os pads passam a Pan 50%/Tilt 40%, com saída de posição `[127,128,153,0]`; os dez canais restantes continuam em zero, incluindo o dimmer. Isso substitui a abertura anterior de posição em zero. CENTRALIZAR continua levando o joystick a 50%/50%.

O roteador aplica a faixa de cada destino, inclusive seguidores. Os três modos continuam espelhando somente Pan, com Tilt igual. Um par mínimo > máximo conserva a última faixa válida até ser corrigido. Faixas diferentes por aparelho podem limitar individualmente os extremos dos seguidores; o espelhamento integral requer faixas compatíveis. A janela nativa do pad permanece de curso completo, evitando uma restrição antiga ao ampliar limites pelo desktop. O ponto do pad pode ultrapassar a faixa; a saída fica limitada pelo roteador.

## Evidências executadas nesta revisão

- [limites-motor.json](limites-motor.json): 11 verificações no motor real, incluindo abertura nova, página nativa, extremos dos quatro aparelhos, par inválido, seguidores dos três grupos e centralização.
- [gesto-nativo.json](gesto-nativo.json): evento real de roda do mouse via XTest no knob PAN MIN, alterando 40 para 41 no QLC+ nativo; padrão restaurado depois.
- [limites-web.json](limites-web.json): cinco verificações de padrões, mesa → formulário, formulário/alça → controles nativos e independência da página LIMITES desktop.
- [moves-fades.json](moves-fades.json): 24 regressões de posição, sincronismos, ajustes, intensidade e tempos de fade.
- [percentuais-nativos.json](percentuais-nativos.json): 18 regressões de leitura, isolamento e recuperação dos indicadores. Os dois testes de curso completo abrem explicitamente 0–100% e restauram os padrões ao sair.
- [layouts-web.json](layouts-web.json): 16 layouts Chromium, seis grupos de verificações de toque/conexão, sem overflow ou erros JS.
- [reconexao-web.json](reconexao-web.json): seis verificações de reconexão, compatibilidade, campos numéricos e centro.
- [estrutura.json](estrutura.json): nove grupos estáticos; 855 funções, 241 widgets, 102 scripts, sete perfis no XSD oficial e pacote atual.
- [preservacao.json](preservacao.json): somente a função 643 mudou; 39 fixtures, todos os outros comandos/cenas/ritmos/fades, perfis, patch e configuração Input/Output preservados em relação ao commit indicado.
- [MOVIMENTO / LIMITES](movimento-nativo-limites.png) e [MOVIMENTO / EFEITOS](movimento-nativo-efeitos.png): capturas diretas da janela nativa em 1680×1050, com os padrões restaurados. A captura LIMITES também está no manual. Sem montagem ou anotações.

Manual regenerado: seis páginas A4; consulta rápida: uma página. Pacotes de operação e teste Holyrics regenerados. Não foram repetidos os 28 ritmos nem o módulo Holyrics: seus comandos foram preservados. Nenhum aparelho, USB, fumaça ou reset físico foi acionado. Windows/SL1000 e calibração real permanecem pendentes.

[Como repetir](../../../verificacao/README.md).
