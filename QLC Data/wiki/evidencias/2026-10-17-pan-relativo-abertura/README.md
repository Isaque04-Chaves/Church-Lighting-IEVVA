# Pan relativo e abertura apagada — 17/10/2026

Base b6215b0. Pan0/50/100% agora corresponde a DMX210/170/130 no pad, indicador e editor. Centro lógico127,5/127,5 (bolinha no meio) produz170/127 físicos; Tilt mantém sua referência anterior. Fonte/profiles/patch e funções fora do roteador preservados.

As 32 memórias Pan foram convertidas. Para preservar os destinos físicos exatos de antes da migração, o roteador inclui snapshots [valor inteiro migrado, alvo16bit] das calibrações. Manter esse valor mantém o alvo preciso, sem quantização nova; editar outro valor usa a escala relativa. Pan50% sempre170. Os32 camposTilt permaneceram iguais. Nenhum arquivo externo é necessário; snapshots persistem nas Commands do próprio QXW. UI e indicadores mostram porcentagens inteiras, enquanto o alvo físico mantém o ajuste fino.

As barras262–265/503 iniciam zero. O roteador escreve dimmer zero antes da espera inicial e sincroniza as barras ignorando valores antigos durante a inicialização. Foi acionado ACENDER em uma cópia apenas Loopback, salvo com Ctrl+S nativo (cinco barras255), fechado/reaberto o mesmo arquivo sem regenerá-lo. Os dimmers ficaram zero antes de selecionar o avançado, as cinco barras sincronizaram em zero e os mesmos testes passaram.

QLC+5.2.2 / Linux, sem aparelhos:19 verificações na abertura e as mesmas19 depois de salvar aceso/reabrir; centro visual e indicadores50/50, extremos relativos, quatro controles, três grupos, oito destinos físicos exatos, editorPan50 e acender/apagar. Comparação independente com b6215b0 confirmou alvos e32 camposTilt, fixtures/patch/sete perfis e demais funções preservados. Auditoria XSD aprovada.

Chromium em1680×1050,390×664 e844×390: quatro formulários50/50 no centro, sem overflow horizontal; editor dos quatro Pan50 e chamada do foco retornaram ao centro. Sem erros JS. O ensaio alterou apenas a memória da cópia e restaurou os campos originais. Capturas desktop/mobile e prints nativos são reais, sem redesenho. Na imagem do editor há valores dos focos migrados: escolher/editar o foco não move os equipamentos até chamar a cena.

Sem teste físico, Safari ou novo teste Holyrics; ZIP apenas regenerado. Nenhum commit/push solicitado nesta tarefa. Validadores antigos de Pan absoluto são históricos; a bateria vigente é verificacao/validar-pan-relativo.cjs.
