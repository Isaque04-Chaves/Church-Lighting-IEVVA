## 16 PARs ativos e branco integral nos estrobos — 05/11/2026

- Retirados os PAR LEDs 17–20 (IDs 30–33), seus vínculos e cenas exclusivas. Os endereços dos demais aparelhos não mudaram. Varredura e cauda descartam os quatro passos de reserva, com continuidade da cauda entre aparelhos ativos.
- LUZ BRANCA em CULTO e BRANCO em OUTRAS LUZES acionam oito cenas de fonte atualizadas, com CH2–5 em 255 nos quatro estrobos. Dimmer e canais de programa preservados.
- Auditoria estática e guarda das 80 memórias aprovadas. A guarda aceita exclusivamente a retirada dos quatro PARs e a equivalência CRLF dos perfis. O pacote de operação foi regenerado; o autosave anterior não foi alterado. Sem acionamento físico ou teste no motor nesta revisão.

## Escala web80% —05/11/2026

- Pedido do operador: reduzir todos os componentes em aproximadamente20%. Aplicado zoomCSS0,8 em #app, com largura automática e altura mínima compensada; mantém ocupação horizontal sem espaços laterais artificiais. Uma variável central --operator-ui-scale evita reduções desencontradas de fontes/barras/botões. Cache20261105-escala80.
-50 layouts aprovados com razão0,8, app na largura total, palavras inteiras e grades justificadas. Cabeçalho fixo e coordenadas dos quatro pads conferidos em três tamanhos. Auditoria/XSD/checkpoint aprovados. QXW/perfis/comandos/calibração intactos; sem aparelhos físicos. Evidências em wiki/evidencias/2026-11-05-escala80/. Sem commit/push solicitado nesta etapa.

## Revisão de código —04/11/2026

- Validação:32 verificações no motor(19Pan/Tilt+13dez focos), cinco de reconexão, três incompatibilidades e edição inválida na web, cinco cenários de backup e reprodução original/corrigido sem servidor aprovados. Auditoria/XSD/guarda atual aprovados. Evidências em wiki/evidencias/2026-11-04-revisao-codigo/. QXW byte a byte preservado; sem aparelhos físicos.

- Reproduzido falso sucesso em validar-dez-focos sem servidor: saía0 e mantinha relatório antigo. Supervisão WebSocket compartilhada agora falha/expira explicitamente em Pan e dez focos e remove resultado antigo. Referência desses testes atualizada de e7c9add para as dez cenas confirmadas; memória/roteador operacionais intactos.
- Compatibilidade web exige também botão2290/880, brilho503 na aba MOVIMENTOS e quatro vínculos da paleta876–879. Antes aceitava projetos sem esses controles; mensagens agora especificam brilho/paleta incompatíveis.
- Editor deixou de declarar cenas9/10 pendentes; campos ocultos/desconectados não recebem refresh e valores iguais não são reescritos no editor. Ao abrir POSIÇÕES, refresh imediato preserva a edição pendente.
- Guarda atual confere ZIP existente, checksum do arquivo, nomes únicos e hashes de cada membro. Casos ausente/truncado/conteúdo alterado/entrada duplicada rejeitados sem tocar no backup original. Instruções AGENTS alinhadas à referência atual para evitar uso acidental da guarda histórica.

## Alinhamento integral da web —05/11/2026

- Corrigida quebra interna de MOVIMENTOS/AVANÇADO: removido overflow-wrap:anywhere de guias/labels e adotadas colunas com largura mínima do conteúdo. Até1400px navegação ocupa a primeira linha inteira; status e comandos alinhados abaixo, inclusive na horizontal. Mantidas cinco guias com nomes completos.
- Grades de cenas/ritmos e acender/apagar justificadas, incluindo últimas linhas; cores/pisca dos MOVEs em duas colunas balanceadas. ÍconeBLACKOUT no fluxo, sem sobrepor texto. Brilho conjunto mantido ao final. Sem mudança de QXW/perfis/comandos/calibração.
-50 layouts Chromium nas cinco telas em dez tamanhos, com teste por palavra (Range), recorte de guias, excesso horizontal e alinhamento das linhas. Evidências em wiki/evidencias/2026-11-05-alinhamento-web/. Safari/iPhone físico não testado. CacheCSS20261105-alinhamento.

## Validação física das dez cenas confirmada —04/11/2026

- Operador confirmou expressamente: “As cenas dos moves estão validadas”. Registrada a validação física das dez cenas no checkpoint2026-11-04-bcb3326, incluindo Centralizar os Quatro e Fundo da Igreja.
- Atualizados somente status, origem da confirmação e tabela.80 coordenadas, destinosDMX, hashes protegidos, QXW, perfis e ZIP de recuperação permanecem iguais. Nenhum ensaio físico foi realizado pelo agente. Referências anteriores preservadas.

## Mobile e dez focos consolidados —04/11/2026

- Mobile: tipografia mínima12px nos botões, porcentagens16px, alvos48px, cenas em duas colunas no celular em pé e três em telas mais largas. Mesmos controles juntos e com rolagem; brilho dos MOVEs mantido no final, sem nova paginação ou mudança de comandos.
- Verificação concluída em30 layouts, com teste de integridade do backup e quatro mutações rejeitadas. QXW byte a byte preservado; sem aparelhos físicos. Evidências em wiki/evidencias/2026-11-04-mobile-checkpoint/.
- Checkpoint de software2026-11-04-bcb3326 congela o QXW recebido, oito perfis,80 coordenadas e40 destinosDMX calculados. Backup ZIP/hash/tabela prontos para conferência. Nenhuma posição alterada; checkpoints anteriores preservados. Não se declara calibração física sem confirmação do operador, solicitada nesta tarefa.
- Verificador atual compara memórias/roteador integral/fixtures/saídas/perfis; auditoria executa essa guarda além da comparação de software anterior. Checkpoint físicoe7c9add permanece histórico e inalterado.

## Brilho dos MOVEs no final da web —04/11/2026

- Apenas na apresentação web, seção BRILHO DOS QUATRO MOVEs (slider503) movida para depois das combinações ópticas, ao final de MOVIMENTOS. Vinculação e comportamento preservados; projeto/console desktop não alterados. Cache do operadores.js atualizado para20261104-brilho-final.

- Validação04/11: cinco sincronizações de abas, saída dos32 aparelhos de luz e redução manual posterior; nove cenas com COBneutro e ACENDER/APAGAR nas duas abas aprovados no motor5.2.2 em cópia somente Loopback. Nove layouts Chromium, auditoria/XSD de oito perfis e preservação de80 memórias aprovados. Sem aparelhos físicos. Prints, manual e pacotes atualizados.

## Intensidade máxima e COBs neutros —04/11/2026

- Base recebida b3c3589 preservada:80 memórias e transformações de posição preservadas. Dois comandos de brilho do roteador643 ampliados para sincronizar as abas de MOVEs ao abrir e acender/apagar, conforme extensão reversível em calibracao/extensao-sync-brilho-2026-11-04.json. Nova referência de software datada mantém as anteriores; não representa nova calibração física.
- Botão2290 em CULTO chama880: libera blackout, para ritmos de intensidade e pede MOVEs100% via216. Cinco sincronizadores881–885 usam um banco virtual39 (12 canais no Universo3 interno, endereço interno164) com confirmação por página; barras de brilho ficam255 ao abrir as abas ocultas. Escritas temporárias de dimmer são zeradas depois da confirmação, permitindo reduzir manualmente. Só sliders de intensidade são sincronizados; não posição, efeito ou fumaça.
- Slider503 BRILHO/4MOVEs transferido para MOVIMENTOS, com vínculos originais preservados. Interface desktop balanceada com barra vertical lateral; mobile mostra o brilho após acender/apagar. Perfis físicos/USB/endereço físico preservados; oitavo perfil é exclusivamente interno.
- Cenas acesas de culto/formatura usam COBs neutros nos quatro emissores255. Apagar continua apagado; comandos manuais QUENTE/FRIO continuam disponíveis. Cor atual de PARs/estrobos não é trocada pelo botão de intensidade máxima; uma cor apagada continua sem emissão.

## Grupos revogados —24/10/2026

- Operador revogou a segunda etapa antes de sua publicação. Removidas as alterações locais de Pares, Ímpares, Metade1 e Metade2, seus controles, funções, documentação e pacotes gerados. Nenhuma dessas mudanças chegou à main.
- Restabelecida a operação publicada em697b3e1: PARs com controle conjunto; COBs e estrobos com controles individuais de intensidade e controle conjunto de cor/temperatura. Não foram removidos os grupos técnicos anteriores de fixtures nem os sincronismos dos MOVEs.
- Permanecem os ajustes publicados de cenas COB/estrobo em intensidade máxima, paleta e combinações dos MOVEs, foco127 ao usar gobo/prisma e a calibração recebida emfe12e70. Informação operacional mantida:16 PARs em uso,17–20 reservados no cadastro. Sem alteração de patch ou endereços.

- Integração concorrente:fe12e70 recebido antes do push. As11 memórias Pan/Tilt alteradas pelo operador e demais estado salvo foram aplicados sem substituir a óptica. Referência de softwarefe12e70 registrada separadamente; referência0cb6382 e checkpoint físico histórico preservados.

## Cenas em intensidade máxima e óptica dos MOVEs —24/10/2026

- Base recebida da main0cb6382 preservada:80 memórias/transformações, fixtures, perfis físicos e USB. Verificador históricoe7c9add já falhava em memórias e entrada/saída antes de editar. Não se substituiu checkpoint: referência separada de software0cb6382 e extensão estritamente óptica permitem conferir preservação sem alegar calibração física atualizada.
- Fontes COB/estrobo não apagadas normalizadas ao pico255, preservando proporção quente/frio ou RGBW. Apagar, ritmos, fades e faders manuais preservados; reduções manuais e BLACKOUT continuam prevalecendo.
- Combinações renovadas: Gobo Fixo, Prisma Fixo, Gobo em Giro, Gobo+Prisma, Uniforme e Uniforme+Prisma. Todas preservam cor e pisca; automático continua zero. FocoCH11=127 ao ativar gobo/prisma, inclusive manualmente.
- Paleta conjunta CH8: Branco0, Azul55, Âmbar110, Vermelho20, fornecidos pelo operador. Padrão preserva cor. Comandos30–33 via escritor único643, sem alterar perfil/patch nem posições. Primeira etapa autorizada para commit/push; grupos virão numa etapa separada sem commit.

## Abas no tablet e fade fixo dos MOVEs — 17/10/2026

- Pedido corrigido pelo operador: ACENDER/APAGAR MOVEs usam fade fixo de0,8s, independente da opção escolhida em CULTO. Apenas o comando20/21 do roteador643 passa800ms ao fader nativo Engine.setFixture; abertura apagada, brilho manual, posição e demais canais preservados. Não há temporizador no navegador nem mudança nas cenas de CULTO.
- Samsung Internet: dropdown vinha da classe automática is-compact do QLC+, que podia atuar acima do breakpoint1100px. CSS da apresentação mantém cinco abas visíveis em linha em todas as larguras, inclusive com is-compact. Não altera arquivos nativos do QLC+. Cache20261017-tablet-fade.
- Extensão de intensidade explicitada em calibracao/extensao-fade-moves-800ms.json, sem sobrescrever checkpoint físico ou extensão anterior. A guarda reverte somente esse comando em memória e continua comparando snapshots,64 memórias, fixtures/saídas/perfis à referência física. As16 memórias novas também permanecem iguais à main desta tarefa.
- Pacote regenerado. Seis rampas (acender/apagar para as três seleções de CULTO), reversão durante a rampa e preservação dos demais canais aprovadas no QLC+5.2.2 em cópia somente Loopback. Navegação aprovada em10 combinações de viewport/identificador de navegador,63 inspeções de alinhamento e19 testes da regressão de posição. Auditoria/XSD,80 memórias idênticas à main e guarda de calibração aprovados. Evidências em wiki/evidencias/2026-10-17-tablet-fade/. Sem teste no Samsung/Safari físicos.

## Dez focos editáveis e checkpoint físico — 17/10/2026

- Base física e7c9add enviada pelo operador. Checkpoint imutável em QLC Data/calibracao/2026-10-17-e7c9add: ZIP original QXW+sete QXFs, tabela dos oito focos/64 coordenadas, destinos DMX e SHA-256. Não houve nova medição física nem inferência de planta/dimensões da igreja.
- Corrigidos seletor e molduras do avançado: 5 LATERAIS CRUZADAS (antigo ALTAR), 8 FRENTE DO ALTAR (antigo FUNDO), mantendo memórias e destinos exatos.
- Pedido final substitui o botão fixo proposto por duas cenas editáveis:9 CENTRALIZAR OS QUATRO e10 FUNDO DA IGREJA. IDs908/909, funções874/875, memórias864–879, canais internos146–161 e pedidos162/163. Valores provisórios Pan50%/Tilt100%, nos quatro aparelhos; ambas aguardam calibração física do operador. Editar não movimenta, chamar aplica os quatro pares. Ctrl+S no QLC+ persiste os valores. O botão297 do avançado continua o comando fixo legado382; não é a nova cena9.
- Editor nativo com dez destinos, editor web com dez opções e MOVIMENTOS com dez botões (desktop5colunas/mobile4colunas com rolagem quando necessária), sem paginação adicional. ACENDER/APAGAR em linha própria. Recursos web20261017-focos; atualizar QXW, perfil interno e quatro arquivos web.
- Ampliação técnica estrita em calibracao/extensao-dez-cenas.json: quatro comandos do roteador643, controlador virtual38 e seu perfil passaram146→164 canais. Nenhum canal/endereço/perfil físico ou configuração USB mudou. Auditoria/verificador normalizam apenas a extensão autorizada e comparam à base original; calibração dos oito focos e snapshots mantidos. Não substituir o checkpoint para aprovar teste. Após o próximo commit de calibração das cenas9/10, criar novo checkpoint mantendo este.
- Pacote de operação regenerado com876 funções/445widgets e sete perfis. Validação em cópia somente Loopback:11 verificações das dez cenas,19 da regressão Pan/Tilt/grupos, três verificações web de dez destinos,63 inspeções de molduras, auditoria/XSD e guarda de calibração aprovadas. Três divergências simuladas (memória, roteador, endereço físico) foram rejeitadas. Evidências em wiki/evidencias/2026-10-17-dez-focos/. Sem ensaio físico ou Safari/iPhone real. Integrado o commit94b0d25 recebido durante o trabalho: mantém os mesmos focos e zera os níveis salvos dos dois controles de fumaça; essas alterações foram preservadas.

## Tilt relativo em todo o mapa — 17/10/2026

- Corrigida faixa morta: Tilt agora mapeia todo o pad 0–255 para DMX17–127, com leitura/editor 0–100%. Pan não mudou. Tilt50%=72, zero físico127=100%; abertura/centralização no zero físico170/127 (50%/100%), conforme escolha do operador, dimmers continuam apagados. Sem inversão adicional.
- Validação final:19 verificações no motorQLC+5.2.2, quatro verificações Chromium em três resoluções, preservação estrutural e auditoria/XSD aprovados em cópia somente Loopback; prints reais e pacotes atualizados. Evidências em wiki/evidencias/2026-10-17-tilt-relativo/. Sem aparelhos físicos.
- Convertidas as32 memórias Tilt; snapshots [percentual inteiro, alvo16bit] incorporados ao roteador preservam exatamente os destinos físicos anteriores de fa714c7, como já feito com Pan. Campos novos usam escala linear; chamar foco sincroniza pad pela inversa. Configuração física, USB e perfis preservados.

## Pan relativo 50% e abertura apagada — 17/10/2026

- Pan lógico 0/50/100% corresponde a DMX210/170/130; pad inicial/centro em 127,128 nos dois eixos (127,5), físico170/127. Pan normalizado também nos indicadores e nas 32 memórias de Pan; Tilt mantém os 32 valores anteriores. Header277 marca esta versão e a web exige a marca para evitar usar o projeto antigo com frontend novo.
- Migração Pan preserva os destinos físicos exatos já limitados de b6215b0: snapshots [novo valor inteiro, alvo16bit] incorporados ao roteador, sem arquivo externo. Ao campo conservar o valor migrado aplica alvo exato; edição para outro valor usa a nova escala. Pan50% sempre170. Evita mover os focos pela quantização dos campos inteiros. Ao chamar cena, pad sincroniza pela transformação inversa, sem aplicar espelho extra.
- Evidências em wiki/evidencias/2026-10-17-pan-relativo-abertura/:19 testes na abertura e19 depois de Ctrl+S aceso/reabertura, quatro verificações web em três resoluções e auditoria XSD aprovados sem aparelhos. Snapshots/alvos físicos comparados a b6215b0. Materiais, prints e pacotes atualizados.
- Barras 262–265/503 zeradas no arquivo. Roteador zera os quatro CH6 antes da espera inicial e inicia pendingPowerSync=true/powerTarget=0; ignora níveis antigos enquanto sincroniza a abertura. Isso também vale se o operador salvar com brilho255. ACENDER/APAGAR continuam pelo protocolo20/21.

## Pan manual invertido nos quatro MOVEs — 17/10/2026

- Pan manual invertido uma vez no roteador, em torno do zero físico 170 (340−Pan), tanto na mesa quanto na web. Tilt permanece direto; flags dos pads continuam desligadas para evitar dupla inversão. Centro 170/127 e limites Pan 130–210 / Tilt 17–127 mantidos.
- Teste no motor real, cópia somente Loopback: 16 verificações de quatro controles/centros, três grupos, oito cenas e retorno ao manual aprovadas; auditoria XSD e preservação das 64 memórias aprovadas. Evidências em wiki/evidencias/2026-10-17-pan-manual-invertido/. Sem teste físico.
- A inversão é do controle manual: os 64 valores e a posição física das cenas gravadas não mudam. Ao chamar foco, o roteador aplica o destino físico e sincroniza o pad à coordenada manual inversa, depois do limite, evitando salto ao retomar. Grupos continuam espelhando somente Pan.

## Correção do mapa físico dos COBs — 17/10/2026

- Evidências em wiki/evidencias/2026-10-17-referencias-dmx-cobs/: 23 verificações de referências/limites/grupos/focos, 18 de indicadores, quatro gestos nativos e nove alternâncias COB aprovadas em cópias só Loopback. Auditoria XSD e preservação das 64 memórias aprovadas; pacotes e manual atualizados. Sem teste físico nesta tarefa.
- Operador confirmou CH2+CH3 quente e CH4+CH5 frio. Trocados índices físicos 2/3 nos FixtureVals dos quatro COBs (12–15), preservando o conteúdo lógico dos dois pares de emissores, inclusive cenas combinadas e formatura. Perfil COB e cópia adjacente ajustados; identidade, 8CH e endereços 345/353/361/369 mantidos. Demais equipamentos e memórias dos MOVEs preservados.

## Novas referências físicas DMX, sem inversão adicional — 17/10/2026

- Base atualizada a 83c50e0 (inclui Inter e alinhamento mobile). Operador confirmou para os quatro MOVEs: Pan 210 → 170 (zero) → 130; Tilt zero 127 → máximo 17. Faixas numéricas Pan 130–210 e Tilt 17–127. Mantidas como coordenadas DMX diretas, sem remapear porcentagens das 64 memórias.
- Roteador 643: abertura/centro [170,0,127,0]; normalização interna dos limites recalibrada aos pontos medidos. Sem nova medição angular inventada. Mirror apenas nos grupos solicitados, Pan em torno de 170 (340−Pan); Tilt igual.
- Todos os pads InvertedAppearance=0 e Axis Reverse=False. O centro físico aparece na UI em Pan aproximadamente 66,7% / Tilt 49,8% (indicadores 67%/50%), pois os controles continuam representando DMX absoluto. Valores de cenas fora das novas faixas serão restringidos na saída; os 64 valores salvos não foram regravados.

## Inter como tipografia ativa — 17/10/2026

- Substituída Fira Code por Inter variável, conforme escolha do operador. Pesos: 400 em rótulos/textos, 500 em botões/abas, 600 em títulos/valores; percentuais e campos numéricos usam algarismos tabulares.
- Inter WOFF2 original e licença SIL OFL preservados em controle-web/fonts/Inter. Fonte incorporada no CSS para funcionar sem rede externa ou instalação no celular. Fira Code permanece apenas como fonte histórica no repositório.
- Mantidos alinhamento das molduras, controles juntos, cinco abas, áreas de toque e rolagem no avançado. Campos numéricos continuam em 16 px para evitar autozoom no Safari.
- 63 inspeções de molduras/textos aprovadas com Inter; carregamento local e pesos 500/600/algarismos tabulares confirmados no navegador. Evidências em wiki/evidencias/2026-10-17-inter/.
- Recursos próprios versionados como 20261017-inter. Atualizar os quatro arquivos habituais e abrir /operadores.html?v=inter17.

## Alinhamento geral e letras menores — 17/10/2026

- Fonte Fira Code reduzida nos rótulos/botões e títulos da interface; áreas de toque mantidas. Campos numéricos preservados em 16 px para evitar autozoom no Safari.
- Identificada causa visual de molduras sobrepostas: outlines nativos avançavam para fora das células. Substituídos por bordas no fluxo, com box-sizing, larguras mínimas e raios consistentes. Estado ativo e foco de teclado preservados.
- Branch `fix/mobile-alinhamento-tipografia`; varredura expandida a mobile, tablet e desktop, incluindo cinco telas e ajustes avançados. Nenhuma alteração no QXW/perfis/comandos.
- Nova versão dos recursos no HTML: 20261017-alinhado. Após instalar os quatro arquivos, usar /operadores.html?v=alinhado17. 63 inspeções de molduras/textos aprovadas (45 telas e 18 estados de ajustes locais), sem cortes horizontais ou erros JS. Evidências em wiki/evidencias/2026-10-17-alinhamento-fira/. Instância de teste sem saída física reiniciada durante a conferência; relatório final concluído. Safari/iPhone físico permanece pendente.

## Ritmos persistentes e retirada dos campos de limites — 17/10/2026

- Base sincronizada a 81d491f, incluindo layout contínuo e Fira Code local. Removidos formulário installMoveDegreeLimits, chamada e CSS; posição numérica, pads, editor de cenas e limites já gravados no motor preservados.
- Causa dos ritmos apagando: Scene::saveXML do QLC+ 5.2.2 salva valores de cenas Hidden=True como zero. No commit f11592e, os passos de intensidade ocultos foram zerados. Restaurados somente FixtureVals das 343 cenas Interno/Ritmos a partir de fa197f6, após comparar IDs de fixtures/canais; removido Hidden dessas cenas para persistir os níveis. Não foi executado o gerador de console nem restaurado o restante do arquivo antigo. Curvas, tempos atuais, mapas e calibrações dos MOVEs preservados.
- Evidências em wiki/evidencias/2026-10-17-ritmos-persistentes/. Após Ctrl+S e reabertura, os 28 ritmos passaram em ArtDMX restrito a localhost: variação/retorno do brilho, piso da cauda, cores, escopo e parada. Três testes de supervisão e 30 layouts web sem formulário/botão de limites aprovados; calibração, patch e perfis preservados. Sem aparelhos.
- Reproduzido antes no motor real: PISCA LENTO não retornou ao brilho. Cópia corrigida salva por Ctrl+S nativo preservou os 343 mapas de níveis, e foi fechada/reaberta para os testes de ritmos. Adicionada guarda estática para cenas internas ocultas/chasers sem variação e modo --ritmos na bateria ArtNet restrita ao loopback. Gerador histórico ajustado para não criar novas máscaras ocultas.

## Preferência corrigida: controles juntos e Fira Code — 17/10/2026

- Operador rejeitou paginação interna. Removida função installMobilePanels e suas regras de viewport fixa. Os controles permanecem juntos nas respectivas janelas; rolagem vertical permitida quando necessário. MOVIMENTO AVANÇADO restaurado ao layout contínuo com pads/posição/limites/ajustes locais anteriores.
- Grades compactas: CULTO com três colunas de cenas; PAR LED com quatro colunas e barras horizontais; MOVIMENTOS com cenas/efeitos em quatro colunas. Cinco abas principais preservadas. Ritmos iniciam expandidos.
- Fonte Fira Code aplicada a texto, controles e campos; arquivo variável e licença OFL distribuídos localmente em controle-web/fonts. A fonte foi incorporada no CSS após confirmar que o servidor não serviu o TTF separado. A pasta fonts guarda fonte/licença para reprodução. Atualização na mesa exige os quatro arquivos habituais; URL /operadores.html?v=fira17.
- Validação contínua anterior à troca de fonte passou em 30 layouts. Verificação final com Fira Code carregada também passou em 30 layouts; fonte local confirmada e comparada byte a byte com o arquivo licenciado. Evidências em wiki/evidencias/2026-10-17-continuo-fira/. A auditoria do pacote da main continua pendente pelo ZIP desatualizado; nenhum QXW, calibração ou perfil foi modificado.

## Base atual do desktop e mobile sem rolagem — 17/10/2026

- Branch mobile atualizada pela main `d5b8049`; preservados QXW, perfis e calibrações. Cinco telas: CULTO, PAR LED, OUTRAS LUZES, MOVIMENTOS e MOVIMENTO AVANÇADO. Interface usa AVANÇADO como rótulo curto da última aba.
- Paginação mobile de controles, sem exigir rolagem para apertar botões. Setas/seletor fixos dividem grupos e formulários. Os nós e seus listeners são movidos; bloqueios inertes preservados. Desktop retorna ao layout existente.
- 402 painéis/subpáginas conferidos nas cinco telas em seis áreas úteis. Botões, campos e pads dentro da viewport; sem erros JavaScript. Teste em cópia sem saída física, apenas Loopback interno. Evidências em `wiki/evidencias/2026-10-17-mobile-cinco-telas/`.
- Auditoria completa detectou pacote de operação recebido da main desatualizado: QXW do ZIP difere do QXW solto de d5b8049. Não foi regenerado, pois esta frente modifica somente a interface mobile. Não declarar auditoria/pacote aprovados para esta base.
- Safari/iPhone físico, teclado virtual e rede local ainda precisam de conferência; não houve ensaio físico nesta tarefa.

## Movimentos: nomes, cor preservada, Padrão e prévia — 17/10/2026

- Atualizado por fast-forward ao commit do operador f11592e antes de editar. Os 64 valores dos widgets 800–863 foram preservados integralmente, assim como limites, posições dos pads salvas, fixtures e mapa de saída. Cenas 859/862 e botões 904/907 apenas renomeados: CENTRO DO ALTAR → LATERAIS CRUZADAS, FUNDO DA IGREJA → FRENTE DO ALTAR; mesmos IDs e comandos.
- Apenas COR + GOBO e COR + PRISMA escrevem CH8. As quatro combinações restantes omitem esse canal e usam CH12 até 127, preservando cor por aparelho. UNIFORME COM COR agora UNIFORME; COLORIDO + PRISMA agora UNIFORME + PRISMA. CH13 continua zero.
- Botão local 2103 renomeado PADRÃO, mesma função 873: zera CH7/8/9/10/12/13, preserva Pan/Tilt, dimmer, velocidade e foco, sem reset. Web e documentação acompanham.
- Validação em cópia somente Loopback: 64 valores carregados e oito focos aplicados (nove verificações); 13 regressões de combinações/cor/Padrão/estrobo; web com 35 layouts e toque/conexão; nove grupos de auditoria estática com XSD oficial. Evidências em wiki/evidencias/2026-10-17-movimentos/. Sem aparelhos ou alteração de calibração.
- Diagnóstico da prévia: perfil BEAM possuía faixas CH7 corretas, sem presets semânticos. Acrescentados ShutterOpen/StrobeSlowToFast/ShutterOpen em 0 / 1–250 / 251–255, sem alterar DMX. Revisado código 5.2.2 (mainview3d → FixtureUtils::shutterTimings → ShutterAnimator); rotina real testada em oito valores. Isso valida interpretação do perfil, não renderização 3D completa nem hardware. Solicitar atualizar perfil junto ao QXW e reabrir o QLC+; taxas/aparência reais exigem teste físico.

## Ordem das abas — 16/10/2026

- MOVIMENTOS agora precede MOVIMENTO AVANÇADO: índices 3 e 4 (zero-based), respectivamente. Mesma ordem no painel web e nos validadores. Apenas os dois Frames raiz foram reordenados; conteúdo, funções, fixtures, perfis e configuração de saída preservados. Auditoria XSD e navegação web aprovadas em cópia somente Loopback; prints, manual e pacotes atualizados. Evidências: wiki/evidencias/2026-10-16-ordem-abas/. Commit e push autorizados.

## Acender e apagar na aba MOVIMENTOS — 16/10/2026

- Botões 258/259 movidos de MOVIMENTO AVANÇADO para MOVIMENTOS, acima das oito cenas. Vínculos 216/217 preservados; scripts agora enviam comandos 20/21 ao roteador para que CH6 responda com a aba avançada oculta. Barras sincronizadas ao retornar. Mesma mudança no painel web. Centralizar os quatro e Controle manual ampliados na aba avançada. Perfis, endereços e mapa de saída preservados. Três verificações específicas de luz/retorno às barras, 13 regressões de combinações/cenas e auditoria XSD aprovadas no QLC+ real sem saída física. Evidências: wiki/evidencias/2026-10-16-luz-movimentos/.

## MOVIMENTOS e MOVIMENTO AVANÇADO — 16/10/2026

- Pedido vigente: configuração e controle manual em MOVIMENTO AVANÇADO; nova aba MOVIMENTOS com oito focos, quatro opções de pisca e seis combinações ópticas sem Automático/Som. As 64 memórias continuam nos mesmos widgets e são salvas com Ctrl+S; nenhuma calibração física foi inventada.
- Correção efetiva do gesto Tilt: removida a segunda inversão do roteador. O slider vertical nativo já inverte o eixo; agora arrastar para cima reduz CH3, em oposição à versão 71e31db. Pan preservado. Campos e indicadores usam a mesma referência direta. Teste com gesto real XTest comparou antes/depois nos quatro sliders, monitorando DMX, sem aparelhos. Esta revisão substitui a descrição anterior de compensação/inversão numérica do Tilt.
- Centro/abertura: CH1/CH3=127, finos zero; limites mantidos Pan −90°/+90°, Tilt −100°/0°. Sincronismos espelham somente Pan. Focos permanecem em 50%/50% aguardando calibração local.
- Roteador 643 aplica focos e centro fisicamente mesmo com os pads na aba oculta; sincroniza os pads ao retornar, sem enviar pulsos privados para os equipamentos. QLC+ entrega Input somente à página visível, condição coberta pela regressão.
- Óptica usa único escritor no roteador: sliders MANUAL enviam ao controlador interno; botões enviam comando/serial nos índices 144/145. Perfil virtual 38 ampliado a 146CH; nenhum outro perfil, patch físico, USB ou vista 2D alterado. As barras mostram seu último ajuste manual; movê-las assume o canal, repetir o botão retoma a combinação.
- Scripts 863–868: seis combinações dentro das faixas documentadas de CH8/9/10/12, CH13=0; preservam Pan/Tilt, dimmer, CH5, foco, CH7 e reset. Scripts 869–872: somente CH7=0/25/90/180. PARAR EFEITOS da nova aba (873) limpa somente óptica/estrobo dos MOVEs. Identidade das cores e gobos ainda precisa ser conferida no local.
- Fonte: 874 funções, 411 widgets, 121 scripts e sete perfis. Validação QLC+ 5.2.2 em cópias somente Loopback: 13 verificações de combinações/controle manual/estrobo/escopo, 11 de focos, 18 de indicadores, 23 de graus/limites/grupos; Chromium: três de edição/chamada de foco e 35 layouts com toque/conexão. Auditoria estática com XSD oficial aprovada. Não houve ensaio físico.
- Prints reais em wiki/imagens/console/movimentos.png e movimento-avancado-{posicoes,efeitos}.png, cinco abas conferidas na abertura normal do QLC+ e por clique nativo. Inicialização --kiosk do QLC+ pode reter quatro cabeçalhos: usar abertura normal e selecionar Virtual Console; nenhum binário foi modificado.
- Evidências em wiki/evidencias/2026-10-16-movimentos/. Documentação, manual e pacotes atualizados; nenhum commit/push solicitado nesta tarefa.

## Pan padrão e Tilt invertido — 16/10/2026

- Usuário esclareceu o pedido: Pan deve voltar ao sentido padrão, mas Tilt deve permanecer invertido. Esta definição substitui a interpretação temporária de retirar a inversão dos dois eixos. Não houve commit nem push dessa interpretação temporária.
- Roteador 643: Pan acompanha aumento do pad/DMX; Tilt reduz DMX quando a posição aumenta. Mesma regra para manual e focos; indicadores compensam somente a inversão do Tilt para continuar na referência dos campos de cena.
- Centro/abertura continuam em Pan 0° e Tilt 0°, CH1/CH3=127 com finos zero. Inputs do pad 127/128. Limites Pan −90°/+90°, Tilt −100°/0°, sincronismos com espelho somente no Pan, perfis, fixtures e USB preservados.
- Na regressão, parar os oito marcadores reproduziu um indicador sem recuperação: o QLC+ recriou um override com ID 129, enquanto o roteador assumia 128. Corrigida procura do override do próprio marcador, sem escrita em canais físicos; incluído ensaio de cinco recuperações.
- Memórias do repositório permanecem em 50%/50%. Sem calibrações locais importadas, sem alteração do QLC+ ou novos campos nativos. Testes em cópia só Loopback, guias e pacotes atualizados. Evidências em wiki/evidencias/2026-10-16-pan-padrao-tilt-invertido/.

## Publicação autorizada — 16/10/2026

- Usuário optou por deixar sem campos de digitação nativos no desktop por enquanto e autorizou commit/push do estado atual. Mantidos limites em graus, painel web disponível no PC/celular e recorte das barras nativas. Nenhuma versão personalizada do QLC+ foi criada ou incluída.

## Limites em graus e pads sem barras turquesa — 16/10/2026

- Usuário confirmou correção de digitação: Tilt 127 = 0°, 30 ≈ −100°. Pan 127 = 0°, extremos −180°/+180°. Padrões por MOVE: Pan −90°/+90°, Tilt −100°/0°; abertura e centro em CH1/CH3=127, finos zero. Pan usa interpolação por lado do zero; Tilt é aproximação linear entre os dois pontos relatados, sem medição física.
- Roteador 643 limita manual, centros, oito focos e grupos por destino. Espelho do Pan calculado em graus em torno do zero real 127; Tilt permanece igual. Se limites personalizados excluírem zero, centralizar respeita a borda. Limites diferentes podem restringir seguidores individualmente.
- Barras turquesa do QLC+ nativo ocultadas por recorte em quatro quadros 2000–2003; área de operação ampliada e alinhada. Presets CENTRO internos removidos para evitar botão duplicado/cortado; quatro botões CENTRALIZAR existentes continuam. Não foi alterado o binário do QLC+.
- QLC+ 5.2.2 não oferece campos de texto nativos: limitação comunicada ao usuário antes da implementação. Digitação real em graus está em quatro cartões do painel web, utilizável no navegador do próprio PC da mesa e no celular. Fornecido atalho PAINEL-NO-PC.url (porta padrão 9999). Os mesmos limites valem na console nativa.
- Banco interno de 32 bytes + pedido de aplicação, canais zero-based 111–143 do controlador 38, que passa a 144CH. 16 ângulos inteiros codificados como grau+180 em dois bytes; widgets 2004–2035 guardam os bytes e 2036 aplica. Nomes e endereços dos equipamentos físicos, USB, 2D e demais seis perfis preservados.
- Memórias dos oito focos ainda sem calibração no repositório passam de 50%/40% para 50%/50% como referência aproximada próxima do novo centro. Campos de cena continuam percentuais; limites prevalecem sem sobrescrever posições salvas. Não foram importadas calibrações feitas somente no PC do usuário.
- Testes QLC+ 5.2.2 em cópias só Loopback: 23 verificações de graus/limites/grupos/focos, 11 de cenas, 18 de indicadores e 23 de MOVEs/fades aprovadas. Navegador: cinco verificações de 16 campos, desktop 1680×1050 e mobile 390×844, gravação de -30/+45 e -60/-10, rejeição de inválidos e ausência de erros JS. Ctrl+S nativo, fechar/reabrir preservou os oito bytes personalizados; saída na reabertura respeitou Tilt máximo -10°. Captura nativa inspecionada e guias/pacotes atualizados; sem USB/aparelhos ou nova bateria dos 28 ritmos.
- Evidências: wiki/evidencias/2026-10-16-limites-graus/. Pacote completo e quatro arquivos web precisam ser atualizados juntos por causa do novo modo virtual; preservar alterações locais antes de substituir QXW. Nenhum commit/push solicitado nesta alteração.

## Mesma referência percentual no editor e nos indicadores — 15/10/2026

- Operador apontou complementos (67/10 no editor, 33/90 nos indicadores). Causa: memórias/joysticks em porcentagem lógica, indicadores lendo DMX após inversão. Roteador 643 agora desfaz a inversão somente no cálculo dos indicadores, com rótulos PAN (%) e TILT (%).
- Roteamento, DMX físico, inversão dos sliders, sincronismos Pan espelhado/Tilt igual, 64 memórias e posições de todas as cenas preservados. Ao chamar um foco os percentuais superiores correspondem aos campos salvos; editar/selecionar um foco continua sem movimentar nem substituir a leitura da posição atual.
- QLC+ 5.2.2, cópia só Loopback: 18 verificações de indicadores e 11 de focos aprovadas. As oito chamadas comparam os oito indicadores diretamente às memórias, incluindo 0/100%. Captura nativa com exemplo do operador 67/10, 72/12, 61/14, 65/15 confirma igualdade visual. Perfis, patch, USB e demais funções preservados por comparação XML. Evidências em wiki/evidencias/2026-10-15-percentuais-cenas/; sem aparelhos físicos.
- Pacotes, captura MOVIMENTO e guias impressos atualizados. Não altera a pendência independente da temperatura física dos COBs.

## Investigação da temperatura dos COBs — 16/10/2026 UTC

- Operador relata que QUENTE/NEUTRO/FRIO não alteram a temperatura dos quatro COBs; confirmou modo 8CH e endereços 345/353/361/369. Não conseguiu conferir o Monitor DMX nesta sessão.
- Inspeção do projeto: botões 218/219/220 chamam scripts 208/209/210; canais CH2/CH4 são quente e CH3/CH5 frio. Quente=255/0/255/0, neutro=190/190/190/190, frio=0/255/0/255 nos quatro emissores. CH6/CH7 permanecem zero para controle direto.
- Teste no QLC+ 5.2.2, cópia restrita a ArtNet no loopback, confirma alternância pelos widgets nos três fades. Sem alteração no QXW, perfis, patch, USB ou valores de temperatura: falha física não reproduzida. 30 verificações aprovadas, incluindo alternância após sete cenas de culto e duas de formatura; relatório em wiki/evidencias/2026-10-16-temperatura-cobs/.
- Próximo diagnóstico no PC: comparar canais absolutos 346/348 e 347/349 ao alternar QUENTE/FRIO, após o fade. Se alternarem corretamente, conferir comportamento dos emissores e tabela/modo real do COB; se não alternarem, investigar arquivo/perfis carregados e funções ativas nessa instalação. Não presumir defeito de hardware ou inventar outro mapa.

## Cenas editáveis dos MOVEs e supervisão dos ritmos — 15/10/2026

- Usuário solicitou oito focos e confirmou os nomes: MINISTRO, IGREJA, MUSICOS, PULPITO, CENTRO DO ALTAR, LATERAIS, TETO, FUNDO DA IGREJA. Solicitou explicitamente remover os limites de Pan/Tilt. Esta decisão substitui os padrões 40–60/20–50 do histórico.
- Quadro 500 com três áreas: EFEITOS, POSICOES, CENAS. POSICOES contém editor multipágina 720, oito conjuntos de quatro aparelhos com Pan/Tilt (64 widgets 800–863, porcentagens inteiras). CENAS tem botões 900–907 para scripts 855–862. Inicialmente todos os focos usam 50%/40% como referência, sem calibração física inventada; configurar no local. Os seis slots antigos 383–388 continuam vazios por compatibilidade e não são os novos comandos.
- Persistência por valores Level nativos dos widgets no QXW, gravados com Salvar/Ctrl+S. Confirmada escrita dos 64 valores por Ctrl+S nativo, fechamento/reabertura e chamada do Ministro com valores salvos. Não há banco externo nem escrita automática em disco pela página web.
- Controlador virtual 38 ampliado para 111CH, identidade CONTROLE INTERNO JOYSTICKS E CENAS: 64 canais extras de memória no Universo 3, índices 47–110. Sete perfis continuam no pacote, alterado somente o interno; físicos, patch USB e vista 2D preservados. Loopback interno permanece necessário.
- Roteador 643 sem leitura/clamp dos limites; controles 600–615 removidos. Foco lê o banco, libera grupos e escreve os pads individuais; não escreve cor, brilho, estrobo ou macros. Edição do banco não movimenta. Cenas de culto/ritmos continuam separadas dos MOVEs; sincronismos manuais mantêm Pan espelhado e Tilt igual.
- Supervisores de todos os ritmos trocados: em vez de terminar se o chaser não aparece como ativo após 80 ms, permanecem enquanto o operador os mantém ligados e reiniciam chaser interrompido. Falha exata da igreja não foi reproduzida no teste inicial; fragilidade da janela de inicialização removida. Bateria completa de 28 ritmos, cores, escopo e recuperação aprovada em ArtNet restrito a loopback.
- Para evitar disputas de escrita, scripts 855–862 emitem somente pulsos nos canais internos 21–28; o roteador 643 é o único escritor dos comandos de posição dos pads. Centro após os focos foi incluído na regressão. Brilho coletivo 503 movido para a coluna direita, fora das páginas do quadro 500, pois o QLC+ não entrega Input a filhos de uma página oculta; mantém ACENDER/APAGAR sincronizados ao editar ou chamar focos.
- Web acompanha as três áreas, edição numérica dos 64 valores, oito botões e posição manual sem limites; guarda os valores no projeto aberto e orienta Ctrl+S. Console nativa usa controles numéricos rotativos; digitação disponível na web. Fonte vigente: 863 funções, 354 widgets, 110 scripts.
- Evidências em `QLC Data/wiki/evidencias/2026-10-15-cenas-editaveis/`: 70 verificações por quadros ArtDMX (28 ritmos), três de supervisão/recuperação, 11 de focos (incluindo repetição após manual e centro após cada foco), 23 de MOVEs/fades, 18 dos indicadores, três da edição/chamada web, cinco de reconexão, 28 layouts e nove grupos estáticos. Teste nativo de Ctrl+S/reabertura preservou os 64 valores e chamou foco com os dados salvos. Relatórios distinguem revisões intermediárias da mesma tarefa. Manual seis páginas/consulta uma, capturas e pacotes atualizados; sem aparelhos/USB. Sem novo teste físico.

## Correção do Tilt mínimo — 15/10/2026

- Operador corrigiu o padrão: Tilt mínimo **20%**, máximo **50%**, para os quatro MOVEs. Pan permanece 40–60%; abertura dos pads permanece 50%/40%, com feixes apagados. Defaults desktop, roteador, fallback web, documentação e pacotes atualizados em conjunto.
- Integradas antes da publicação as atualizações remotas da interface mobile até `0447200`, preservando tema azul e layouts. Commit e push autorizados pelo operador nesta correção.
- Validação da correção em `QLC Data/wiki/evidencias/2026-10-15-tilt-minimo-20/`: 11 verificações do motor, cinco de limites web/mesa, 28 layouts e nove grupos estáticos aprovados; sete perfis no XSD oficial. Captura nativa, pacotes e manual atualizados. Somente Loopback interno, sem USB/aparelhos.

## Densidade compacta após uso no celular — 15/10/2026

- Operador enviou capturas de iPhone com interface grande e aviso Sem conexão. Reduzidos tipografia, espaçamento, faders e pads; topo vertical em duas linhas; pads 290→210 px. Botões operacionais mantêm mínimo 44×44 px. Campos numéricos ficam em 16 px para evitar zoom automático de foco no Safari; zoom manual não bloqueado.
- HTML inclui versão nas referências a CSS/JS próprios. Atualizar os quatro arquivos na pasta Web e recarregar o HTML; capturas do operador parecem usar a apresentação anterior. A origem da desconexão não foi estabelecida nem considerada resolvida pela alteração visual.
- 28 layouts e seis verificações de toque/conexão passaram, com cobertura dos 127 controles e sem saída física. Galeria atualizada com 16 capturas; evidências em `wiki/evidencias/2026-10-15-mobile-compacto/`. Conferência real no iPhone/Safari continua pendente.

## Wiki inicial e galeria mobile completa — 15/10/2026

- Criada `QLC Data/wiki/13-interface-mobile-web.md`, com as quatro telas em vertical/horizontal, descrição dos controles, configuração resumida, cobertura, reconexão e limites atuais.
- 16 capturas em `wiki/imagens/web/mobile-azul/`: oito áreas iniciais e oito páginas inteiras com ritmos expandidos. Capturas em Chromium, 390×844 e 844×390, na cópia de teste do motor sem saída física; valores são exemplos da sessão.
- Origem, versão e hashes de projeto/interface/imagens em `capturas.json`. As oito visualizações iniciais foram inspecionadas; captura sem overflow horizontal ou erros JS. Testes funcionais anteriores não foram repetidos nesta alteração documental.
- Índice do manual, README da interface e índice de imagens ligam à nova galeria. Capturas antigas preservadas como histórico. Pendências de telefone físico, Safari/rede local e sincronização visual dos pads seguidores permanecem.

## Layout mobile nas duas orientações — 15/10/2026

- Topo compacto em uma linha na horizontal de celular; três fades agrupados numa linha nas duas orientações. Título passa a anteceder os controles. Geral acima das cenas na vertical e à direita na horizontal; cenas e MOVEs em duas colunas na horizontal. Áreas seguras de tela consideradas no espaçamento.
- Rotação via CSS, sem recriar controles. Os mesmos widgets nativos e IDs são preservados; nenhuma alteração no projeto QXW ou na lógica DMX.
- 28 layouts aprovados nas quatro páginas em sete tamanhos, cobertura dos 127 controles visíveis do XML, alvos de toque mínimos, topo horizontal até 80 px e cenas acessíveis na primeira área de tela. Seis verificações de toque/conexão e auditoria estática aprovadas. Rotação nos dois sentidos preservou página e elementos.
- Evidências e capturas em `QLC Data/wiki/evidencias/2026-10-15-mobile-responsivo/`. Testes no motor em cópia sem saída física; aparelho físico/Safari/rede local e espelhamento visual dos pads seguidores continuam pendentes.

## Frente mobile web — tema e configuração / 15/10/2026

- Este chat fica dedicado exclusivamente à integração mobile web, conforme orientação do usuário. Trabalho atual na branch `feat/mobile-tema-azul`.
- Interface vigente em `QLC Data/controle-web/` recebeu tema azul escuro em fundos, painéis, botões e faders. Cores das paletas e sinalização de blackout preservadas. Não altera projeto, perfis, patch ou USB.
- Guia `controle-web/CONFIGURACAO.md` descreve instalação no QLC+, servidor Web, rede/firewall, endereço no celular, conferência e solução de falhas. Documento diferencia espelhamento dos controles de sincronização visual completa.
- Validador web agora compara controles operacionais visíveis do XML com a interface em cada página. Confirmados 127: CULTO 24, PAR LED 25, OUTRAS LUZES 47, MOVIMENTO 31; fontes internas ocultas excluídas e focos bloqueados preservados.
- Passaram 16 layouts, seis verificações de toque/conexão e auditoria estática vigente. Teste no QLC+ 5.2.2 com cópia sem saída física, somente Loopback interno. Evidências em `QLC Data/wiki/evidencias/2026-10-15-mobile-azul/`.
- Pendente: atualização visual dos pads seguidores durante sincronismo, conferir todos os estados em uso simultâneo da console/celular, Safari e telefone físico na rede local. Nenhum ensaio físico nesta tarefa.

## Consolidação do repositório — 15/10/2026

- `main` confirmada como branch principal remota. Antes da integração, o GitHub estava em `681bfab`, muito à frente da base local `0ea8ba4` usada nesta sessão.
- Versão remota vigente preservada integralmente: projeto, perfis, pacote, e controle web. O protótipo de 24 aparelhos desta sessão foi separado em `prototipos/interface-web-mobile-24/`, somente demonstração, sem opção de conexão na página. Seus registros/testes são históricos e não validam o projeto atual.
- README principal identifica a versão oficial e o mapa de diretórios; CONTRIBUTING documenta desenvolvimento/verificação; índices de protótipos e fontes recebidas adicionados. Caminhos de operação e scripts existentes preservados.
- Verificações desta integração: auditoria estática vigente aprovada (847 funções, 221 widgets, sete perfis, sintaxe de 94 scripts e pacote íntegro); links dos novos índices conferidos; demonstração histórica em Chromium em quatro larguras sem overflow ou erros JS e sem formulário de conexão. Não foi repetida a bateria do motor vigente, pois a integração altera somente documentação e protótipo separado.
- Esta consolidação não muda cenas, equipamentos, canais ou configuração USB e não constitui liberação física.

# Estado vigente — revisão de 15/10/2026 (UTC)

A referência atual é QLC+ 5.2.2 e `QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw`. Esta seção substitui estados incompatíveis do histórico abaixo.

- 34 aparelhos físicos: 20 PAR 10CH, quatro estrobos 10CH, quatro BEAM 230W 14CH, quatro COB 8CH, duas fumaças 2CH. Endereços mantidos; Universo 1 ocupa 332 canais e termina em 376. USB e vista 2D preservados.
- 39 fixtures totais: quatro fontes internas de joystick no Universo 4 e um controlador interno CONTROLE INTERNO JOYSTICKS 47CH de 47 canais no Universo 3. Loopback 1, linha 0, entrada/saída apenas no Universo 3; nenhuma conexão física adicional.
- Mapas oficiais completos e destacados em `QLC Data/wiki/canais-oficiais.md`; dados estruturados em `mapas-oficiais-dados.json`. Perfis com novas identidades para evitar cache dos mapas antigos. Instalar QXW e QXFs atualizados juntos.
- ESTROBO 03: operador confirmou que está corrigido após a revisão geral de 15/10/2026. Pendência encerrada por relato do operador; causa/procedimento não informados. Mantidos A313 e modo 10CH; não houve novo ensaio físico na nuvem.
- Fumaça corrigida por informação do operador: CH1 emissão, CH2 ventoinha. Duas máquinas juntas. Faixas anteriores 40–100/180–255 preservadas, aguardando confirmação física.
- Três botões na tela CULTO: RÁPIDO 800 ms, PADRÃO 1600 ms (abertura) e LENTO 3200 ms. SpeedDial nativo interno 616 atualiza FadeIn/FadeOut das 356 cenas Cores/* por Loopback CH42 do Universo 3; scripts 844–846, botões 617–619. Não altera tempos dos ritmos, fumaça ou movimento. Cinco medições reais dos fades, quatro cliques no Chromium e dezesseis layouts passaram; evidências em `QLC Data/wiki/evidencias/2026-10-14-controle-fades/`. Total atual: 855 funções (incluindo oito marcadores de leitura sem DMX).
- Cores com fade padrão 1600 ms (60% de retorno da mudança 1000→2500). Âmbar mais quente: W20 (antes 53); recepção W15 (antes 39); pregação W6 (antes 16), mantendo RGB. Ajuste solicitado após ensaio do operador; aparência física ainda depende de conferência. Pulsos com 22 passos e ciclo aproximado 3,37 s; varredura/cauda com hold zero.
- BEAM: CH1–4 posição; CH5 velocidade; CH6 dimmer confirmado pelo operador, corrigindo o nome orientação da tabela enviada; CH7 corrigido posteriormente pelo operador: 0/251–255 luz contínua, 1–250 estrobo crescente. CH8 cores, CH9 gobos, CH10 prisma/rotação, CH11 foco, CH12 uniforme/colorido, CH13 automático, CH14 reset sem botão/fader. Não presumir CH7=0 como apagado.
- MOVEs totalmente retirados de atribuições de cenas/ritmos (640 FixtureVals removidos). Controles de luz, quatro brilhos individuais, brilho coletivo, posição e efeitos manuais na aba MOVIMENTO. ACENDER/APAGAR usam entrada Loopback CH47 para atualizar cinco faders e os quatro dimmers. GERAL e BLACKOUT continuam globais; não são cenas. Paleta de cores cancelada pelo usuário; slider CH8 mantido.
- Limites Pan/Tilt agora disponíveis no desktop: MOVIMENTO → AJUSTES DOS MOVEs → LIMITES, quatro controles por aparelho, escala inteira 0–100. Padrões para os quatro MOVEs: Pan mínimo 40/máximo 60; Tilt mínimo 20/máximo 50. Mesmos controles internos 600–615 usados pela web, agora armazenando porcentagens diretamente; atualizar os quatro arquivos web junto do QXW. EFEITOS mantém os nove ajustes CH5–13.
- Abertura dos pads em Pan 50%/Tilt 40%, dentro dos novos limites (substitui a antiga abertura com CH1–4 zerados). Saída invertida de posição: [127,128,153,0], demais dez canais zero/feixes apagados. Centralizar continua levando o joystick a 50%/50%, com valores de saída próximos de 127,5, sem cena zero.
- Limites aplicados no roteador 643 por destino, inclusive seguidores. Mínimo maior que máximo conserva o último par válido. Valores fora da faixa são limitados, sem escrita em outros canais. Limites usam escala do pad; leituras ENVIADO usam DMX após inversão. Janela nativa do pad permanece de curso completo para não preservar restrições antigas da web; alças web agora escrevem os mesmos limites internos.
- Evidências dos limites em `QLC Data/wiki/evidencias/2026-10-15-limites-desktop/`: 11 verificações no motor, gesto real do knob nativo, cinco de sincronização web/mesa, 24 regressões MOVEs/fades, 18 de leitura, 16 layouts, seis de reconexão e nove grupos estáticos aprovados. Capturas nativas, manual seis páginas/consulta uma e pacotes atualizados. Sem USB/aparelhos; demais 854 funções, fixtures, perfis e Input/Output preservados por comparação. Não repetidos os 28 ritmos.
- Nunca espelhar Tilt: os três modos espelham somente Pan, com os mesmos valores de Tilt nos membros.
- Somente três sincronismos: 1/4 e 2/3 Pan espelhado/Tilt igual; A=[1,2], B=[3,4] iguais internamente, Pan espelhado A/B, Tilt igual. Centralização dos membros ocorre antes do sincronismo. Qualquer pad membro comanda. INDEPENDENTES libera.
- Indicadores nativos PAN ENVIADO / TILT ENVIADO sob os quatro pads: oito leituras em porcentagem inteira de 0 a 100%, derivadas dos canais de posição de 16 bits de cada MOVE. Refletem seguidores, inversão e limites; não medem graus. São widgets Adjust ligados apenas a oito marcadores Script sem saída (847–854), atualizados pelo roteador 643. Alterar os indicadores não escreve em equipamentos e a leitura é reposta. Não usam modo Monitor de canais, que permitiria sobrescrever posições. QLC+ 5.2.2 exige atributo override 128 e valor mínimo interno 1 para manter marcadores estáveis; mínimo exibe 0%. Quadros 700/703/706/709, indicadores 701/702 etc. Layout ainda 1540×850, pads preservados e ajustes CH5–13 em altura 122. Web oculta os indicadores nativos duplicados e mantém seus campos. Contagem atual: 855 funções, 241 widgets. Commit e push desta alteração autorizados pelo operador.
- Evidências dos percentuais em `QLC Data/wiki/evidencias/2026-10-15-percentuais-nativos/`: 18 verificações de leitura/isolamento/recuperação, 24 regressões de MOVEs/fades, 16 layouts web e oito grupos estáticos passaram. Sete perfis pelo XSD oficial. Captura nativa real em 1680×1050, pacotes e manual atualizados (seis páginas; consulta rápida uma). Somente Loopback interno; sem USB/aparelhos. Demais cenas, ritmos, perfis, patch, USB e 2D preservados por comparação estrutural; não foi repetida a bateria dos 28 ritmos.
- Campos para digitar posição e limites 0–100% permanecem no navegador; controles nativos de limites agora disponíveis em AJUSTES DOS MOVEs → LIMITES. QLC+ nativo não dispõe de campos numéricos editáveis na Virtual Console; as duas interfaces usam os mesmos limites do roteador, inclusive nos destinos sincronizados. Seguidores não reposicionam o ponto visual durante o movimento sincronizado; seus indicadores nativos mostram a posição enviada.
- Layout nativo 1540 × 850 para caber na tela Windows enviada de 1680 × 1050 sem reduzir zoom; trilhos maiores, espaçamento e tipografia revisados. Mobile complementar.
- Focos 383–388 permanecem vazios e indisponíveis até medir posições reais. Cores individuais da roda e gobos exigem confirmação. Não inventar faixas.
- Revisão geral: corrigidas 632 atribuições de quatro COBs em 158 cenas de máscara. Os ritmos ainda escreviam CH3/CH4 do mapa anterior; agora todas as máscaras atuam só no dimmer CH1. Defeito reproduzido por quadros completos e bateria final aprovada. Perfis, patch, USB, geometria e 2D comparados com 1eac663 e preservados.
- Web bloqueia controles até recarregar e conferir o projeto após reconexão; exige também os pads/limites/comandos manuais atuais. Guia consolidado com os quatro arquivos web. Auxiliar de teste ArtNet preserva Loopback interno. Pacote valida modos/tamanhos e é reproduzível.
- Validação atual em `QLC Data/wiki/evidencias/2026-10-15-revisao-geral/`: sete grupos estáticos e sete perfis XSD; 70 verificações de cenas/cores/28 ritmos/bordas/fumaça (4.697 quadros ArtDMX conferidos), sete de níveis/GERAL/BLACKOUT, 24 de MOVEs/fades, 16 layouts e seis verificações web, seis de reconexão/campos/centro. Sem USB ou aparelhos. Bateria de layouts usou cópia anterior à correção das máscaras, com interface idêntica; origem e hashes distinguem cópias. Safari, Wi-Fi e ensaios físicos continuam pendentes. Manual não regenerado: a interface nativa não mudou.
- Verificação repetível em `QLC Data/verificacao/README.md`; nova auditoria confere sintaxe de 94 scripts, referências e canais e impede ritmos fora do dimmer, cenas com MOVEs e pacote desatualizado.
- Último commit publicado antes desta alteração: 681bfab, com a revisão geral e ESTROBO 03 resolvido. Diagnóstico: sem perfis locais, movimento dos pads falha; com perfis, comandos passam. Ainda não foi confirmado o modo/endereço no equipamento. O pacote completo reúne QXW e sete QXFs para evitar instalação incompleta. Validação anterior do pacote sem USB: 25 verificações de independência, 16 layouts web, oito ações de luz desktop/celular e sete perfis pelo XSD passaram. Revisão geral autorizada pelo operador para commit e push, incluindo o encerramento da pendência do ESTROBO 03. Manual/prints atualizados; guia continua com seis páginas.

---

# Histórico anterior (pode conter mapas e decisões substituídos)

# Estado do projeto

Atualizado em **13/10/2026 (America/Sao_Paulo)** após ampliação para 20 PAR LEDs. O usuário informou montagem na igreja; os novos testes executados pelo agente continuam sem aparelhos físicos.

## Objetivo

Operar a iluminação da Igreja IEVVA com QLC+ e treinar voluntários com uma documentação única, atual e imprimível. Permitir continuidade pelo repositório e ambiente cloud, sem depender de chats locais.

## Projeto vigente

- QLC+ 5.2.2; arquivo: QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw.
- 34 equipamentos físicos (32 luzes e duas máquinas de fumaça) e quatro fontes internas dos pads, sem saída física no Universo 4.
- Universo 1, 360 canais ocupados, último endereço 376; MOVEs em modo de 16 canais, com intervalos livres entre aparelhos.
- Quatro páginas: CULTO, PAR LED, OUTRAS LUZES e MOVIMENTO; 844 funções no arquivo inspecionado.
- Intensidade por barras nativas de canal, controles por grupo e geral; cenas de cor separadas do brilho.
- Cenas de culto reaplicam cores e preservam barras de nível/direção dos moves. Os 20 PARs têm seleção de cor e intensidade somente pelo grupo TODOS OS PAR.
- Sete padrões de ritmo para cinco alvos, incluindo CAUDA. Funcionamento previsto: um ritmo por vez, variando somente dimmer e recuperando níveis ao parar. A medição pela API expunha quadros intermediários. Duas baterias completas passaram lendo quadros ArtDMX finalizados no loopback; uso nos aparelhos ainda depende de ensaio e liberação local.
- MOVEs reativados em 13/10/2026 conforme imagem do operador: Pan CH1/2, Tilt CH3/4, dimmer CH6; nove ajustes CH5/7–14. Endereços 201/221/241/261. Macros/reset sem comandos; faixas de efeitos ainda não informadas.
- Focos reservados continuam vazios e desabilitados até calibração física.
- Perfis, equipamentos, endereços e saída USB não foram alterados na revisão documental.

## Ambiente cloud e verificações executadas

QLC+ 5.2.2 compilado da tag oficial, commit 87a7cdedc00b01cf9f882176d1194d38229bcc43, com Qt 6.8.2. Dependências instaladas em /workspace/.cloud-setup, com verificação APT/TLS preservada; script de instalação reexecutado com sucesso. install_script e start_skill salvos no rascunho do ambiente. Publicação/restauração em outra tarefa não foram verificadas.

As instâncias de teste usaram cópias sem saídas físicas. Passaram os cinco perfis pelo XSD oficial, patch de 24 aparelhos/260 canais sem sobreposição, carregamento do motor, interface Web e resposta das quatro páginas. Quatro testes de movimento/geral passaram.

**Histórico de 03/10/2026:** a bateria completa pela API falhou duas vezes: após 24 verificações na primeira, em MOVES:PULSO SUAVE; após 12 na segunda, em COB:PULSO SUAVE. Ambas detectaram alteração inesperada no canal 4 (azul do PAR 01). A causa não havia sido estabelecida naquele momento; o diagnóstico posterior desta revisão está abaixo. Uma bateria isolada passou em dez verificações; 12 repetições isoladas de transição rápido→pulso preservaram a cor do PAR 01. Isso não equivale à aprovação da bateria completa.

Evidências recentes foram copiadas para QLC Data/wiki/evidencias/2026-10-03-nuvem/. Os relatórios anteriores de wiki/validacao-console-nativa.json e wiki/validacao-movimento-nativo.json permanecem preservados e identificados como históricos. Nenhum teste de USB-DMX ou de aparelhos físicos foi executado na nuvem.

## Decisões da documentação para operadores

- O material principal foi reduzido de 24 para seis páginas A4: preparação, CULTO, PAR LED, OUTRAS LUZES, MOVIMENTO e consulta rápida. A consulta rápida também tem PDF separado de uma folha.
- Quatro prints reais da Virtual Console nativa do QLC+ 5.2.2 foram capturados em Linux/Qt 6.8.2, numa cópia sem saída DMX. Captura da região da janela em 1212 × 724 pixels, sem redesenho ou anotações. Imagens e origem em QLC Data/wiki/imagens/console/.
- Os prints documentam a aparência; não constituem novos testes funcionais nem ensaios físicos. Os valores de brilho exibidos são exemplos do arquivo na abertura.
- Instruções técnicas de mapa, validação e perfis preservadas em QLC Data/wiki/tecnico/, com redirecionamento pelos nomes anteriores. Elas não integram o manual dos operadores.
- Edição completa anterior preservada em QLC Data/wiki/historico/manual-completo-2026-10-03/; versões anteriores continuam no histórico original.
- Os operadores usam instruções curtas por tela. Ritmos aguardam liberação; CALIBRAR continua desabilitado e movimento exige aparelhos liberados no local.
- gerar-manual.py reproduz os PDFs/HTML com as imagens incorporadas. Os seis capítulos selecionados são a fonte do guia impresso.
- O arquivo de iluminação, perfis e relatórios funcionais existentes não foram alterados. A liberação técnica e física continua pendente.

## Pendências

1. Ensaiar e liberar os ritmos nos aparelhos; na nuvem, duas baterias completas passaram com quadros finalizados. Usar a medição por quadros nos próximos testes, pois a API preGM pode retornar valores intermediários.
2. Ensaiar fisicamente cores independentes, níveis, ritmos/recuperação, apagar e retomar; liberar cada recurso conforme resultado.
3. Conferir modos, endereços, interface USB, cabos e terminação no computador de operação.
4. Instalar/calibrar os moves e seus percursos; habilitar somente focos aprovados e incorporar calibrações ao gerador antes de regenerar.
5. Obter as tabelas completas dos canais ainda não documentados, especialmente a roda de cores dos moves.
6. Conferir o manual impresso com o responsável, treinar voluntários e preencher a ficha de liberação.
7. Instalar o controle web no computador da mesa e conferir telefone físico, navegador e rede local; revalidar restauração e inicialização do ambiente quando necessário.

## Regra de continuidade

Atualize este documento ao terminar uma alteração, distinguindo fonte documental, teste no motor, simulação e ensaio físico. Não declare calibração, treinamento ou teste físico concluído sem confirmação do operador. O gerador da console substitui cenas/controles; preserve alterações manuais e calibrações antes de usá-lo.

## Centralização do plano 2D — 05/10/2026

As posições X/Z dos 24 ícones foram deslocadas em −150 mm, compensando metade dos ícones de 300 × 300 mm: o QLC+ ancora os ícones pelo canto superior esquerdo. O conjunto permanece com as mesmas linhas, ordem e espaçamento, agora com margens simétricas na grade de 5 × 3 m. Trata-se somente do desenho do monitor; não representa levantamento físico nem altera DMX, movimentos, funções, console ou USB. Comparação XML confirmou mudanças apenas em XPos/ZPos dos FxItem. Perfis passaram pelo XSD e patch manteve 24 aparelhos/260 canais sem sobreposição. Captura real do plano 2D no QLC+ 5.2.2, numa cópia sem Input/Output, confirmou o alinhamento; as quatro margens do conjunto são de 250 mm. Não foram executadas novas baterias funcionais ou ensaios físicos. Após apresentação da captura para conferência, o usuário autorizou o commit da centralização.

## Console Full HD e controle web — revisão de 05/10/2026

- A janela de operação de 1920 × 1080 usa uma console de 1888 × 1040, descontando abas e faixa lateral em modo kiosk. Foram ampliadas geometrias e fontes, sem alterar funções, valores iniciais, calibrações, monitor 2D, perfis, patch ou saída USB. organizar-console.py dimensiona a console existente e não recria funções.
- controle-web/operadores.html reorganiza os widgets originais em layout fluido: cartões com cor e nível por PAR, grupos empilhados no celular, pads de toque e PARAR EFEITOS/BLACKOUT fixos no topo. Bloqueia controles durante desconexão, não guarda comandos offline e preserva CALIBRAR bloqueado. A instalação exige copiar os três arquivos de apresentação para a pasta web do QLC+ 5.2.2 no computador da mesa; o projeto .qxw sozinho não os instala.
- A causa das falhas anteriores é uma leitura intermediária de preGM na API enquanto a thread do universo recompõe os canais de intensidade. Uma comparação simultânea registrou divergência em uma de 500 consultas, com 504 quadros de saída mantendo as cores. O motor oficial não foi modificado.
- validar-console-nativa.cjs --artnet usa somente quadros completos enviados de 127.0.0.1 para 127.0.0.2:6454, em cópia sem outras saídas ou entradas. As asserções de cores, grupo, modulação e restauração foram mantidas e verificam todos os quadros recebidos durante cada período de observação. Duas baterias de 37 verificações passaram, incluindo os 30 ritmos. Os quatro testes de movimento também passaram. Evidências de 03/10 permanecem preservadas; as novas ficam em wiki/evidencias/2026-10-06-console-web/.
- Chromium passou nas quatro páginas em 360 × 800, 390 × 844, 768 × 1024 e 1920 × 1080: sem rolagem horizontal, 27 faders/quatro pads preservados e alvos de pelo menos 44 × 44 px. Toques em cenas, cores, níveis e pads, BLACKOUT, parada e reconexão foram conferidos numa instância sem Input/Output.
- Capturas nativas Full HD e prints web foram atualizados; o guia permanece simples para os operadores. Wi-Fi da igreja, Safari/iPhone, Windows, telefone físico, USB-DMX, calibração e percursos reais não foram validados.

- As instruções reutilizáveis install_script/start_skill foram atualizadas no rascunho: compilação do plugin ArtNet oficial, instalação da apresentação web e startup opcional --artnet restrito ao loopback. O startup atualizado foi executado e confirmou quatro páginas, recursos web e quadros completos locais. Salvar o rascunho não publica o ambiente; a ativação exige revisar/salvar e publicar nas configurações.

## Cenas da formatura — 11/10/2026

- Criadas FORMATURA - AZUL (402) e FORMATURA - VERMELHO (403), com botões na página CULTO, aproveitados automaticamente pelo controle web. O arquivo passa de 390 para 404 funções; os IDs existentes, inclusive 192–198, foram preservados.
- Os dez PARs, quatro COBs e quatro estrobos recebem RGB azul ou vermelho puro, com branco e canais auxiliares zerados. As cenas param ritmos e mantêm faders e direção. Os quatro moves ficam com shutter fechado: faltam as faixas documentadas de azul/vermelho da roda para incluí-los com segurança. Fumaça e configurações de equipamentos/USB não foram alteradas.
- Sete verificações passaram no motor QLC+ 5.2.2 lendo quadros completos ArtDMX restritos ao loopback: alternância repetida, 18 cores, níveis/direções preservados, moves fechados, parada de ritmo, retorno ao culto e apagar sem resíduos. Os dois botões foram acionados em Chromium em 390 × 844 e 1920 × 1080 sem rolagem horizontal. Evidências em QLC Data/wiki/evidencias/2026-10-11-formatura/. Nenhum ensaio físico foi executado.
- Não regenerar a console pelo script histórico: as novas cenas precisam ser incorporadas antes. Os prints e PDFs anteriores continuam identificando a versão anterior; o guia da formatura complementa a operação.

## Ampliação para 20 PAR LEDs — 12/10/2026

- Acrescentados PAR LED 11–20, IDs 24–33, mesmo perfil SOG-1864F-1 de 10 CH, endereços 101, 111, …, 191. Confirmar modelo e modo nos aparelhos novos; não foi fornecida outra tabela DMX. Os 24 aparelhos anteriores, endereços, perfis, USB, Pan/Tilt e calibrações foram preservados. Universo 1: 34 aparelhos, 360 canais sem sobreposição, último endereço 376. O nome do arquivo contém 24 por razões históricas; continua sendo o arquivo de operação.
- 20 cartões de cor e 20 faders individuais em PAR LED, controle TODOS OS PAR cobrindo os 20. A tela nativa Full HD tem cinco colunas/quatro linhas, barras em duas linhas inferiores; a web mantém cartões de cor/brilho responsivos. Cenas de culto/grupo/formatura e apagar cobrem os novos PARs. Os IDs 192–198 foram preservados. VARREDURA passa por 20 PARs e 32 luzes, uma de cada vez. Máscaras mantêm somente dimmer.
- Posições dos aparelhos anteriores no monitor foram preservadas; os dez novos não têm FxItem com coordenadas atribuídas. A definição da disposição física depende da montagem, não foi inventada. Gerador reconstruir-console.py continua histórico e não deve ser executado sobre esta versão.
- Passaram 37 verificações do motor incluindo 30 ritmos, quatro verificações de movimento, nove verificações de formatura/independência (incluindo PAR 20 vermelho sem alterar PAR 19 e PAR 11 apagado sem alterar PAR 12). Medição por quadros ArtDMX completos apenas no loopback. As duas cenas de formatura cobrem 24 aparelhos RGB (20 PARs e quatro estrobos) e quatro COBs segundo os perfis; moves continuam com shutter fechado. Cores reais dos COBs são dependentes do perfil quente/frio e precisam de conferência física; não houve validação física de azul/vermelho dos COBs.
- Chromium passou nos 16 layouts: 20 cartões PAR, 37 faders, quatro pads, toque, desconexão/retomada e controles gerais. Capturas nativas e guia impresso atualizados. Evidências de 11/10 preservadas; novas em wiki/evidencias/2026-10-12-20-pars/.
- prepare.py/start.sh executados com 34 aparelhos. install_script/start_skill atualizados no rascunho confirmado pelo backend; a atualização não publica o ambiente, requer revisar/salvar e publicar nas configurações. Nenhum ensaio USB-DMX/aparelhos, calibração física ou ligação na igreja foi executado pelo agente.


## Grupo único de PARs e ritmo CAUDA — 12/10/2026

- O usuário retirou o controle individual dos PARs. A página PAR LED agora tem oito botões de cor/APAGAR e uma barra TODOS OS PAR de canal, cobrindo os 20 dimmers com o mesmo valor. Os widgets individuais foram removidos, inclusive na web. As funções de cor por fixture permanecem internas para cenas e efeitos; não são controles individuais da mesa. As cenas de culto e formatura continuam reaplicando suas cores e preservam a barra de brilho.
- CAUDA criado para PAR, COB, ESTROBOS, MOVES e TODOS. Máscaras exclusivamente nos dimmers, com cabeça 100%, rastro 80%/60%/40% e piso 20% do nível ajustado; passo de 180 ms. Não altera RGB, shutter, Pan/Tilt nem canais técnicos. Barras em zero, emissores apagados e BLACKOUT continuam apagando os aparelhos. PARAR EFEITOS e APAGAR LUZES incluem os novos scripts, chasers e máscaras; seleção de outro ritmo interrompe CAUDA.
- Projeto com 618 funções; equipamentos, perfis, endereços, USB, monitor e calibrações preservados. Chromium passou nos 16 layouts das quatro páginas com um cartão PAR, 17 faders e quatro pads, incluindo cor de grupo, barra por toque, parada e desconexão/retomada. Capturas nativas e PDFs atualizados; guia de seis páginas e consulta rápida de uma folha.
- Bateria completa: 42 verificações passaram no QLC+ 5.2.2 com quadros ArtDMX finalizados restritos ao loopback, incluindo 35 ritmos. As cinco CAUDAS foram verificadas em todos os quadros observados: sem mudar cores/direção, sem zerar dimmers ligados e com restauração dos níveis ao parar. Quatro verificações de movimento passaram. Evidências vigentes em wiki/evidencias/2026-10-12-grupo-cauda/. Relatórios anteriores são históricos; não há novo ensaio físico.
- Controle web exige reinstalar operadores.js/css junto do arquivo de projeto atualizado. Os IDs das cenas de culto foram preservados. Commit e push autorizados pelo usuário após validação.

## Nome do arquivo e segunda linha de PARs — 12/10/2026

Arquivo vigente renomeado para QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw (Universo 1). Referências de operação, scripts e guias atualizados; evidências históricas preservadas com os nomes originais. Foram adicionados FxItem explícitos para os PARs 11–20, alinhados em X aos PARs 1–10 e em Z=600 mm, abaixo da primeira linha Z=250 mm. São posições ilustrativas solicitadas para o monitor, não coordenadas físicas medidas. Os 24 ícones anteriores, funções, equipamentos, patch, USB e controles foram preservados.

## Mapa conforme imagem — 12/10/2026

Por instrução do usuário, todos os 20 PARs, inclusive os marcados como reservados na imagem, são aparelhos ativos. Os moves agora ocupam 20 canais cada: 201–220, 221–240, 241–260 e 261–280. Demais aparelhos preservados; 34 equipamentos/376 canais contíguos no Universo 1. Reserva somente 377–512.

Foi acrescentado modo local de 20 canais ao perfil MOV 230W, preservando o modo histórico de 16 canais. Os primeiros 16 canais foram mantidos, e CH17–20 acrescentados como não documentados, sem comandos na console. A imagem não contém funções DMX; essa adaptação atende ao endereçamento, mas não comprova compatibilidade funcional do modo físico de 20 canais. Confirmar tabela do aparelho antes de liberar movimentos/manutenção. Cores desconhecidas, reset/lâmpada e CH15–20 não são acionados.

A revisão do mapa passou no XSD dos cinco perfis e no QLC+ 5.2.2: 42 verificações incluindo 35 ritmos, mais quatro verificações de movimento nos endereços novos. Evidências em wiki/evidencias/2026-10-12-moves-20-canais/. Testes restritos à nuvem, sem aparelhos físicos. O perfil MOV 230W atualizado precisa ser instalado junto do projeto no computador de operação.

## Controles de fumaça — 12/10/2026

Solicitação explícita do usuário autoriza criar os controles e fazer commit/push. OUTRAS LUZES ganhou quadro FUMACA, com VENTILACAO 01/02 (CH1, valor inicial zero), PULSO 2s individual (CH2, DMX 80) e PARAR FUMACA. Sequências nativas SingleShot fazem emissão por 2 segundos e depois aplicam emissão zero; não dependem de soltar o botão ou da conexão do celular. Scripts curtos iniciam as sequências e aguardam a entrega dos comandos ao motor. O encerramento e cancelamento aplicam cenas de emissão zero; parar uma cena Effect isoladamente conserva o último valor no motor, por isso a reposição explícita foi necessária. APAGAR LUZES cancela pulsos e aplica zero às duas emissões. Ventilação é independente; BLACKOUT não deve ser usado como parada de fumaça.

627 funções, mesmos equipamentos, endereços, USB, perfis e monitor. Nenhuma fumaça física acionada. O valor 80 não representa volume confirmado, e o perfil não detalha faixas; conferir a resposta dos dois canais nos aparelhos. Operadores devem reinstalar operadores.js/css para ver o quadro responsivo. Guias atualizados.

Nesta revisão, oito verificações de fumaça passaram em quadros ArtDMX completos no loopback, mais a regressão completa de 42 verificações de iluminação. Chromium passou nos 16 layouts com 19 faders visíveis e quatro pads. Equipamentos/patch/perfis/USB/monitor e 617 funções de iluminação anteriores preservados; APAGAR LUZES foi ampliado para cancelar emissão. Capturas nativas e PDFs atualizados; evidências em wiki/evidencias/2026-10-12-fumaca/. install_script/start_skill mantêm o ambiente sem saída física, e as instruções de fumaça foram salvas no rascunho; publicar continua sendo ação do usuário.

A conferência final da captura de referência registra emissão 40–100 e ventilação 180–255. Pulso fixado em DMX 80, dentro da faixa registrada; os oito testes específicos foram repetidos com esse valor e passaram. O teste de ventilação usa DMX 204. Essas faixas de configuração não comprovam volume físico.

## Brilho inicial, bordas e fades — 12/10/2026

- O usuário solicitou brilho padrão de 100% durante a investigação física do ESTROBO 03. Todos os 32 dimmers de luzes, grupos e GERAL ficam em 255 na abertura. Emissão e ventilação de fumaça ficam em zero. Não foram acionados aparelhos físicos. O padrão quadriculado do ESTROBO 03 ainda depende de conferir modo/endereço e comunicação no aparelho.
- BORDA OFF e cinco funções (DMX 0/25/75/125/175/225) e VELOCIDADE BORDA (CH10) controlam os 20 PARs juntos. Faixas do CH9 constam no perfil SOG. Não foram inventados nomes ou aparência dos padrões. Campos CH9/10 foram retirados das cenas de cor para preservar as bordas ao trocar cena. APAGAR do grupo e APAGAR LUZES encerram as bordas explicitamente. Velocidade representa valor DMX; polaridade e aparência precisam de conferência física.
- Cenas de cor usam FadeIn/FadeOut de 1000 ms. Seletores iniciam novos canais enquanto os antigos ainda fornecem seus valores, aguardam registro e liberam os antigos em fade, sem intervalo escuro. Isso também preserva fontes compartilhadas entre cenas. Ritmos de intensidade recebem FadeIn por passo: lento350, rápido100, pulso90, alternado220, duplo70 e varredura/cauda150 ms. Sustentações foram preservadas; ciclos ficam mais longos ao somar rampas. Canais discretos (shutter, roda, macros e bordas) não recebem interpolação de valores desconhecidos.
- 633 funções; mesmos equipamentos, endereços, perfis, USB e monitor. Console nativa e web mantêm quatro páginas, um grupo PAR, 20 faders visíveis e quatro pads. Instruções e evidências da revisão ficam em wiki/evidencias/2026-10-12-fades-borda/.

Nesta revisão passaram nove verificações específicas de fades/bordas e 42 da bateria completa incluindo 35 ritmos, em quadros finais no loopback. Chromium passou nos 16 layouts com 20 faders e quatro pads. Perfil/patch/USB/monitor/calibrações preservados; screenshots e guia impresso atualizados. start_skill foi atualizado no rascunho para 633 funções e tempo de teste ampliado; salvar não publica, ativação requer revisar/salvar e publicar nas configurações. Nenhum teste físico novo.

## Investigação dos MOVEs — 13/10/2026

Usuário relata que barras de intensidade movimentam os aparelhos e pads não respondem. Revisão estática do projeto: barras 262–265 comandam somente índice 2 (CH3) dos fixtures 10/11/22/23; pads usam Pan/Tilt semânticos do perfil, CH9/10 e CH11/12. A captura original MOVING 230W 2.png e MOV 230W.fxt documentam exatamente essa ordem para 16 canais. A foto IMG_20261003_093829.jpg.jpeg contém correção manuscrita de 20 para 16 canais; a tabela posterior de endereços de 20 canais não contém funções. Nenhuma fonte disponível confirma outra ordem funcional em 20 canais. Sintoma é compatível com divergência de modo/perfil/endereço no equipamento, mas causa física não comprovada. Não foi alterado o arquivo de operação, perfil ou patch, nem executado novo ensaio no motor/aparelhos. Correção funcional depende de identificar modo/tabela efetivamente usados nos MOVEs; preservar endereços 201/221/241/261 até confirmação.

## Correção conforme mapa informado pelo operador — 12/10/2026 (America/Sao_Paulo)

Após a investigação, o usuário confirmou CH1 Pan rápido, CH2 Pan fino, CH3 Tilt rápido, CH4 Tilt fino e CH5 luz. Essa confirmação substitui o perfil anterior do FreeStyler. Perfil MOV 230W atualizado nos modos locais de 16/20 canais, mantendo os quatro aparelhos com reserva de 20 canais e endereços 201/221/241/261. CH6–20 ficam não confirmados e sem comandos. Barras de intensidade e todas as máscaras de ritmo passaram para índice 4; pads e centralizações usam índices 0. Cenas BRANCO/APAGAR dos MOVEs passaram a máscaras da luz em CH5, sem comandar roda, shutter ou canais técnicos. Assim APAGAR funciona mesmo com barras em 100%, preservando a posição, e BRANCO apenas libera a luz, sem selecionar cor. IDs de funções e widgets foram preservados; mudanças valem para console nativa e web. É necessário instalar o perfil atualizado junto do projeto no computador de operação. Manual de seis páginas e ZIP de ensaio sem DMX regenerados. Sem commit/push nesta solicitação.

Validação desta correção: cinco perfis aprovados pelo XSD oficial; 42 verificações de iluminação passaram no motor QLC+ 5.2.2 por quadros ArtDMX completos no loopback, incluindo os 35 ritmos, preservação de óptica/direção, apagar e centralizar. Seis verificações de movimento passaram, incluindo quatro barras em 0/77/255 sem mexer Pan/Tilt, bytes finos, centralização independente, apagar/liberar luz com barras em 100% e GERAL. Evidências e hashes em wiki/evidencias/2026-10-12-moves-mapa-confirmado/. Primeira execução de movimento falhou porque o teste aguardava 500 ms numa cena com fade de 1000 ms; espera corrigida para 1250 ms e comparação integral preservada. Sem teste físico novo ou nova bateria web nesta revisão. A correção foi validada no motor, aguardando conferência nos aparelhos pelo operador.


## MOVEs conforme tabela ilustrativa de 16 canais — 12/10/2026

O usuário solicitou substituir o mapa anterior de cinco canais pela tabela ilustrativa enviada: Pan/Pan fino CH1/2, Tilt/Tilt fino CH3/4, velocidade CH5, dimmer CH6, shutter/strobo CH7, roda de cores CH8, gobo CH9, rotação de gobo CH10, prisma CH11, rotação prisma CH12, foco CH13, zoom CH14, macros CH15 e controle/reset CH16. Essa tabela foi adotada por solicitação, sem confirmação do fabricante ou ensaio físico; não é evidência da identidade do aparelho. Perfil local agora contém somente o modo de 16 canais, substituindo os modos anteriores.

Os quatro fixtures passam para 16 canais com os mesmos endereços 201/221/241/261. Ocupação real: 360 canais, último 376; lacunas 217–220, 237–240, 257–260 e 277–280, além da reserva 377–512. Barras, cenas de ligar/apagar e todos os ritmos remapeados para CH6; pads e centralização continuam em CH1–4. CH5 e CH7–16 não são acionados, porque a tabela não fornece faixas DMX; especialmente não foi inferido um valor de abertura do shutter. GERAL e grupos iniciam em 100%, ventilação/emissão de fumaça continuam zero. Perfis e projeto precisam ser instalados juntos; configurar modo físico de 16 canais nos MOVEs.

USB, endereços dos demais aparelhos, monitor, IDs de funções/widgets e integração das cenas de culto preservados. Manual e ZIP sem DMX regenerados. Evidências novas separadas em wiki/evidencias/2026-10-12-moves-16-ilustrativo/; a revisão anterior de CH5 ficou histórica. Sem commit/push nesta solicitação.

Validação vigente do modo 16: cinco perfis passaram pelo XSD oficial; seis verificações de movimento e 42 verificações de iluminação passaram no QLC+ 5.2.2, incluindo 35 ritmos, apagar e centralização. Ritmos medidos em quadros ArtDMX completos no loopback, sem equipamentos. Ocupação de 360 canais e USB/monitor preservados foram conferidos estruturalmente. Os scripts de ensaio foram adaptados ao dimmer CH6, e relatórios/hashes foram preservados na nova pasta. A documentação técnica agora mostra o mapa solicitado, inclusive as lacunas. Nenhum ensaio físico ou novo teste web foi realizado.

install_script/start_skill foram atualizados e confirmados como salvos no rascunho do ambiente para suportar a ocupação não contígua e registrar o mapa de 16 canais. A preparação/startup atuais foram executados, mas salvar as instruções não publica o ambiente; revisar/salvar e publicar nas configurações continua ação do usuário. Não foi repetida a instalação APT/compilação: as dependências existentes foram reutilizadas; o auxiliar de preparação atualizado foi validado durante o startup.

## Ajustes manuais genéricos dos MOVEs — 12/10/2026

Usuário autorizou usar o comportamento comum como base para criar controles. Em vez de atribuir nomes de cores/efeitos a faixas desconhecidas, criadas nove barras DMX exatas 0–255 em AJUSTES DOS MOVES, na página MOVIMENTO: velocidade CH5, shutter/strobo CH7, cores CH8, gobo CH9, rotação de gobo CH10, prisma CH11, rotação prisma CH12, foco CH13 e zoom CH14. Os quatro aparelhos respondem juntos a cada barra. Todas iniciam em zero, sem presets ou funções disparadas ao abrir. Cenas preservam os ajustes; brilho continua no CH6, direção nos CH1–4. Macros CH15 e reset CH16 ficam sem comandos, pois os valores e percursos não foram confirmados. Não foram inventadas faixas, identidades de cores ou comportamento físico.

Mantidos 633 funções, perfis, patch de 34 aparelhos/360 canais, endereços, USB e monitor. Página MOVIMENTO reorganizada para incluir os controles sem sobrepor os pads; rótulo antigo inferior foi retirado porque sobrepunha os focos desabilitados. Console nativa e web: quatro páginas, 29 faders e quatro pads. Captura nativa de MOVIMENTO atualizada; manual continua com seis páginas, ZIP de ensaio regenerado. Reinstalar operadores.js/css para ver o quadro no celular.

Onze verificações novas de ajustes passaram no motor QLC+ 5.2.2, incluindo cada barra em 0/77/128/255, preservação dos demais canais, três cenas e macros/reset zero. Seis verificações de movimento passaram; Chromium passou nos 16 layouts e no toque na barra nova. Evidências em wiki/evidencias/2026-10-12-controles-moves/. Nenhum teste físico. Bateria completa de 42 ritmos da revisão anterior não foi repetida porque funções, dimmer e perfis foram preservados. Sem commit/push nesta solicitação.

start_skill foi atualizado e confirmado no rascunho para 29 faders/nove ajustes dos MOVEs. A gravação não publica o ambiente; revisar/salvar e publicar nas configurações continua ação do usuário.


## Console Full HD, fumaça conjunta e revisão dos comandos — 12/10/2026

Usuário solicitou barras para ventoinha/ejeção das duas máquinas juntas, prioridade à console nativa Full HD e revisão dos comandos. Quatro páginas preservadas, margens/colunas/cores/fontes padronizadas; controles gerais na mesma posição. CULTO e três grupos ganharam LUZ CONTINUA, ligado à função 377 existente. Pads, bordas, níveis e focos bloqueados permanecem. A web é complementar e continua responsiva, sem impor geometria à mesa. ACENDER dos MOVEs substitui o rótulo BRANCO na operação; IDs e funções anteriores de luz preservados. Formatura descreve COBs como apoio quente/frio, sem RGB.

FUMACA agora possui duas barras Adjust nativas: VENTOINHAS (471) e EJECAO DE FUMACA (473), com ambas as máquinas. Zero desliga; porcentagem arredondada exibida define valores nas faixas 180–255 e 40–100. A emissão é contínua até zero/parada. Cinco funções novas 633–637: controladores contínuos, observadores que aplicam zero ao parar, e cena de ventoinhas zero. Controladores aguardam 80 ms para registrar a intensidade antes de escrever, evitando pico ao iniciar. PARAR FUMACA (622) foi ampliado para parar o controlador da emissão; o slider nativo retorna a zero pela sinalização de função parada. Ventoinhas preservadas por PARAR FUMACA e APAGAR LUZES; BLACKOUT não é parada de fumaça. Perder conexão do celular mantém emissão escolhida; parada disponível na mesa ou após reconexão. Botões individuais de pulso retirados da console; funções antigas mantidas para preservar IDs.

638 funções, 202 widgets, 29 faders visíveis, quatro pads, mesmos 34 aparelhos/360 canais, perfis, patch, USB e monitor. Comparação estrutural confirmou 632 funções anteriores intactas; somente 622 foi ampliada, além das cinco novas. Capturas nativas Full HD e manual de seis páginas atualizados. Lista de pendências em wiki/revisao-comandos.md; evidências em wiki/evidencias/2026-10-12-console-fumaca-revisao/.

Resultados: 42 verificações de iluminação incluindo 35 ritmos; nove fades/bordas; seis movimento; onze ajustes manuais; nove formatura/LUZ CONTINUA; nove fumaça. Total 86 verificações automatizadas. Nenhum aparelho físico foi acionado. A bateria de iluminação foi executada antes do refinamento final de arredondamento/espera dos controladores da fumaça; esses refinamentos foram revalidados na bateria específica, sem alterar funções de iluminação. O teste web foi estabilizado para aguardar botões livres, identificar o pacote do widget correto e variar o valor do toque, mantendo as asserções de envio. Resultado final e relatórios na pasta da revisão.

Pendências físicas: ESTROBO 03 continua sem diagnóstico concluído; mapa ilustrativo dos MOVEs precisa ser confrontado com o relato anterior de luz em CH5; faixas de shutter/cores/efeitos desconhecidas; macros/reset sem comandos; focos/limites sem calibração; faixas reais de fumaça e resposta dos ritmos/bordas precisam de ensaio. COBs quente/frio não produzem azul/vermelho puro. Reinstalar projeto/perfil e apresentação web no Windows. Sem commit/push nesta solicitação.

## MOVEs suspensos — 13/10/2026

Solicitação explícita do operador: revogar o mapeamento provisório e aguardar um novo mapa. Mantidos os quatro aparelhos, IDs 10/11/22/23, endereços 201/221/241/261, reserva de 16 canais e saída USB. Retirados todos os FixtureVals, vínculos de sliders e associações de pads destinados aos MOVEs, incluindo cenas gerais e ritmos TODOS. Controles da coluna MOVES e ajustes de movimento desabilitados/desvinculados. Perfil local MOV 230W conserva identidade e 16 slots, mas todos são canais sem função atribuída, sem semântica de dimmer/Pan/Tilt. Não há comando de apagamento físico validado; reabrir o projeto com o perfil atualizado. Mantidas as alterações anteriores de fumaça conjunta e layout Full HD, ainda sem commit. Testes desta revisão: XSD dos cinco perfis, patch de 34 aparelhos/360 canais e inspeção automática de ausência de comandos MOVE; sem ensaio físico. Resultados funcionais anteriores dos MOVEs são históricos e não validam o novo estado suspenso.

Validação adicional desta suspensão: 21 verificações no motor QLC+ 5.2.2, em cópia sem entradas/saídas físicas. Os 64 canais reservados dos MOVEs permaneceram zero na abertura, após tentativas com pads/barras antigos, 14 funções de cena/centralização, conclusão de fade, CAUDA TODOS/MOVES e apagar geral. PAR 01 continuou respondendo a cena. Medição pela API interna; não é ensaio físico. Prints reais atualizados e PDFs regenerados.

## MOVEs reativados conforme imagem — 13/10/2026

O operador forneceu o mapa de 16 canais e solicitou retomar o controle nos endereços já mapeados. Restaurados dimmers individuais/coletivo CH6, pads Pan/Tilt CH1–4, centralizações, contribuições das cenas/ritmos e nove ajustes conjuntos: CH5 velocidade, CH7 shutter/strobo, CH8 cores, CH9 gobo, CH10 rotação gobo, CH11 prisma, CH12 rotação prisma, CH13 foco, CH14 zoom. CH15 macros e CH16 controle/reset permanecem sem acionamento na console. A imagem informa funções, não faixas DMX; nenhuma faixa de cor, abertura de shutter, macro ou reset foi inventada. Ajustes em valores brutos 0–255, início zero; luz em 100% como solicitado anteriormente. Perfil MOV 230W atualizado junto do projeto. Preservados layout Full HD, fumaça conjunta, focos desabilitados, aparelhos, USB e endereços. Suspensão anterior e suas evidências mantidas como histórico.

Validações desta reativação: cinco perfis aprovados no XSD; patch de 34 aparelhos/360 canais sem sobreposição; 10 verificações estruturais; 20 verificações no motor (6 movimento, 11 ajustes, 3 casos de ritmo), cópia sem saída física, API interna. Teste inicial dos ajustes conflitou com teste web concorrente; reinício e execução separada passaram, conforme README das evidências. Nenhum ensaio físico.

Interface web: 16 layouts e controles de toque/conexão passaram no Chromium. Prints nativos Full HD e PDFs atualizados. Sem commit/push nesta reativação.

## Pads dos MOVEs e perfil antigo — 14/10/2026

Operador relatou pads sem movimentar, com botões funcionando, mesmo após CONTROLE MANUAL. Reproduzido no QLC+ 5.2.2 sem saída física carregando o perfil suspenso do commit 5e34e95: CENTRALIZAR escreve 128/0/128/0; pad não altera esses valores. Código oficial identifica canais por semântica Pan/Tilt; cenas escrevem canais diretamente. A instalação no Windows não foi inspecionada, portanto perfil antigo é causa reproduzida compatível, ainda não confirmada no local. Perfil vigente passa a ter identidade interna “MOV 230W - IEVVA mapa16 v2”; quatro fixtures referenciam essa identidade, mesmo fabricante local, mapa e endereços. QXF com nome reconhecido pelo fallback oficial incluído na mesma pasta do QXW. Instalar ambos juntos e reiniciar QLC+. USB, cenas, pads, funções, faixas e endereço preservados. Correção não garante liberar centralizações sem CONTROLE MANUAL.

Validação da correção dos pads: cinco perfis XSD válidos, 34 aparelhos/360 canais sem sobreposição; reprodução com perfil suspenso e correção com perfil local mapa16 v2, mantendo perfil antigo disponível; seis verificações de movimento passaram, incluindo quatro pads independentes e bytes finos. Três verificações estruturais confirmam que somente as referências de modelo mudaram no QXW, preservando patch/USB/comandos. Teste inicial da correção falhou por referências ainda antigas no workspace; corrigidas e revalidado. PDFs atualizados. Não houve teste físico ou inspeção do Windows. Evidências: wiki/evidencias/2026-10-14-pads-moves/. Sem commit/push nesta solicitação.

## Sincronização dos MOVEs e preparação dos focos — 13/10/2026

Ordem física confirmada pelo operador: 01–04 da esquerda para a direita, olhando da plateia para o palco. Desejo confirmado: qualquer pad do grupo controla todos os membros. Sem referência Pan/Tilt medida, o operador preferiu manter seis focos pendentes. Preparados JSON e ficha CSV para MINISTRO, IGREJA, MUSICOS, PULPITO, CENTRO DO ALTAR e LATERAIS, usando áreas qualitativas da foto, sem gravar ângulos estimados. Cenas 383–388 vazias e botões desabilitados.

Restauradas combinações 1/2, 1/4, 2/3, 3/4, 1/2/3/4 e INDEPENDENTES na página MOVIMENTO. Seletores 638–642 exclusivos; 643 roteia entradas dos pads. Manual 389 para sincronizações/focos e recupera o roteador se necessário. Cinco seletores contínuos não comandam canais diretamente. Quatro fontes internas 34–37, quatro canais por fonte, no Universo 4 sem entradas/saídas, recebem pads 283/287/291/295. Perfil interno separado e QXF junto do workspace. Roteador inicializa sem escrever posições físicas, observa alterações nas entradas e escreve apenas CH1–4 dos MOVEs reais. Sincronizar assume posição atual do primeiro MOVE do grupo; qualquer entrada com nova posição comanda membros. Ao liberar, últimas posições são mantidas até novo comando. Ponto de cada pad indica sua própria entrada, sem atualização visual automática dos seguidores. Valores iguais não convergem feixes ao mesmo ponto. Endereços físicos 201/221/241/261, USB, monitor de 34 posições e todas as funções anteriores (exceto manual 389 ampliado) preservados.

A primeira tentativa, copiando a saída DMX dos próprios MOVEs, falhou por disputa de controle entre faders. Foi substituída pelo roteamento de entradas internas. Um teste posterior reutilizou a mesma posição de pad, que não gera alteração de entrada; corrigido para usar novas posições em cada caso, mantendo as asserções. Resultados finais da sincronização: 19 verificações no motor, quatro pela interface nativa com cliques reais XTest, 16 layouts web. O teste lê API interna em cópias sem saídas físicas. Sem ensaio físico ou medição de focos. Perfil extra e projeto devem ser atualizados juntos. Helper cloud local prepare.py ajustado para 38 fixtures/6 perfis; configuração salva/publicada do ambiente não atualizada nesta solicitação (skills cloud indisponíveis).

Conclusão documental: ficha dos seis focos disponível; manual permanece em seis páginas A4 e consulta rápida em uma. Testes adicionais: oito verificações estruturais e abertura sem comandos de posição, macros/reset ou fumaça; regressão executada numa instância nova após valores deixados pelo teste web, detalhada nas evidências. Sem commit/push nesta etapa.

## Pares espelhados e posição inicial dos MOVEs

Solicitação do operador: 1/4 e 2/3 espelhados; imagem informa CH1–4 com 85/85/230/50. Implementado espelho horizontal Pan de 16 bits (65535 - Pan), incluindo CH2 fino; Tilt CH3/4 preservado. Qualquer pad do par controla o parceiro espelhado. Demais grupos mantêm cópia direta. Inicialização do roteador 643 passa a escrever esses quatro bytes nos quatro MOVEs; pads iniciam na coordenada correspondente (Pan 85+85/256, Tilt 230+50/256). Valores fornecidos pelo operador, sem calibração inferida da foto. Endereços, USB, intensidade, efeitos, fumaça e focos pendentes preservados. A inicialização agora posiciona os aparelhos ao abrir o projeto; o registro anterior de abertura sem comandos de posição é histórico.

Validação desta alteração: 20 verificações no QLC+ 5.2.2 em cópia sem saída física, incluindo abertura nos quatro aparelhos, todos os pads dos cinco grupos, espelho dos bytes grossos/finos, Tilt preservado, ausência de deriva, modo independente e troca de grupo. Três verificações estruturais confirmam patch/USB e demais funções intactos. Prints e PDFs atualizados. Sem commit/push nesta etapa.

## Cores ampliadas, âmbar clareado e transições mais suaves

Solicitação: suavizar cenas/efeitos, clarear âmbar com branco e ampliar cores dos estrobos. FadeIn/FadeOut das fontes de cor passa de 1000 para 2500 ms. Âmbar dos 20 PARs passa de RGBW 150/38/0/0 para 150/65/8/105. Os tons quentes de RECEPCAO (110/48/6/78) e PREGACAO (45/20/3/32) mantêm proporção mais discreta com branco. COBs quente/frio e roda de cores dos MOVEs não receberam faixas inventadas.

Estrobos passam a ter doze opções na coluna: branco, âmbar, azul, roxo, vermelho, verde, rosa, ciano, turquesa, lavanda, amarelo e apagar. Oito cores novas usam somente RGBW CH2–5 e mantêm programas CH6–15 em zero, dimmers separados. Novas fontes e seletores foram incluídos na exclusividade/limpeza das cenas existentes e APAGAR. Layout de cores 4×3; barras e ritmos preservados na coluna.

PULSO SUAVE dos cinco alvos passa a 32 amostras de cosseno com interpolação de 120 ms, sem hold, ciclo de 3,84 s. Outros ritmos têm rampas ampliadas: lento 700 ms, rápido 180 ms, alternado 550 ms, duplo 120 ms, varredura 320 ms e cauda 420 ms; varredura/cauda sem patamares. Cauda mantém piso de 20%. Canais de cores, Pan/Tilt, macros e reset continuam fora dos ritmos. Novas máscaras incluídas na limpeza de efeitos. A recuperação ao parar continua retornando aos níveis manuais; não foi introduzida fade-out de máscara para zero, que causaria escurecimento.

844 funções e 218 widgets; 34 aparelhos físicos e quatro fontes internas. Preservadas alterações anteriores de pares espelhados e posição inicial 85/85/230/50, ainda sem commit. Endereços, USB, perfis e focos pendentes preservados. Aparência física do âmbar requer conferência no local; só RGBW baseado no perfil atual foi usado.

Validação desta revisão: seis verificações estruturais; 15 verificações no QLC+ 5.2.2 por quadros ArtDMX completos no loopback, e 16 layouts web em instância separada sem saída física. A troca de novas cores para antigas falhou inicialmente por limpeza enfileirada após a última espera; comandos movidos para antes da espera, bateria repetida e passou. Nenhuma nova bateria completa funcional dos 35 ritmos; todos foram inspecionados estruturalmente e o pulso testado com quadros finais. Prints e manual atualizados. Sem aparelhos físicos; sem commit/push nesta solicitação.

## Diagnóstico de aba ausente — 08/11/2026

- Main atualizada por fast-forward para 2ef14c0. O QXW contém cinco páginas, incluindo MOVIMENTO AVANÇADO (275). Abertura normal no QLC+ 5.2.2 confirmou as cinco páginas tanto na interface nativa quanto em /vc.json, em cópia sem saída física.
- Reproduzido clique direito na quinta aba: o QLC+ oculta o cabeçalho e abre a página em janela separada (Virtual Console Page 5). Fechar essa janela devolveu o cabeçalho. Isso é uma hipótese para o caso do Windows informado pelo operador, não confirmação de seu estado local. Orientação de recuperação adicionada à consulta rápida.
- Nenhuma alteração ao QXW, perfis, endereços ou saídas. Guarda vigente aprovada: 80 memórias preservadas. Sem commit/push solicitado nesta tarefa.

## Marcação A/B para entrada dos formandos — 08/11/2026

- Implementação autorizada após mapeamento com o operador: somente A e B, Pan/Tilt individuais dos quatro MOVEs. Quadro500 ganhou MARCACAO (terceira área), com A/B e tempos/liberação em quadro2350. Memórias2360–2379 persistem no próprio QXW; web usa os mesmos campos. Sem C/D ou calibração física inventada.
- MOVIMENTOS ganhou MARCACAO DE CENA e PARAR ACOMPANHAMENTO (2380/2381, funções888/889), mais indicador de etapa2382. Chegada suavizada a A, espera2s, um corte breve pelo CH6, espera2s, percurso linear em Pan/Tilt16bits até B e retenção acesa. Novo clique reinicia; parar mantém posição. APAGAR, cena, centralização, sincronismo e controle manual assumem/cancelam sem retomada automática. CH7 fica contínuo; demais ajustes ópticos e CH5 preservados.
- Defaults provisórios de A/B50/100%, chegada2s, percurso15s, sinal0,2s, execução bloqueada até liberação pelo responsável após ensaio físico. Percurso deve ser mais lento que chegada. Não há confirmação física de chegada nem rastreamento da pessoa; A/B podem produzir curva no piso.
- Função643 continua escritor único. Extensão autorizada em marcacao/roteador.js e calibracao/extensao-marcacao-ab.json; bancos virtuais40/41 no universo interno2/endereço176/188 usam perfil existente. Loopback200canais; patch físico, oito perfis, USB, limites e80 memórias anteriores preservados. Guarda normaliza exclusivamente a extensão e rejeitou adulterações experimentais de memória, banco e saída em cópias temporárias.
- Motor QLC+5.2.2, cópia somente Loopback: nove verificações A/B/reinício/sinal/parada/apagar/cena/pad/manual aprovadas. Regra de eco dos pads evita ignorar gesto manual durante sincronização; pulsos internos254/255 de brilho não cancelam a própria sequência. Treze regressões das dez cenas anteriores aprovadas, com posições físicas exatas do checkpoint.
- Chromium: atualização real de A/B sem misturar memórias, validação de tempos, bloqueio e layouts390/844/1680 sem transbordamento. Regressão web das dez cenas aprovada. Ctrl+S nativo gravou20 campos e manteve80 memórias anteriores; reabertura recuperou os valores e iniciou com MOVEs apagados mesmo com marcação liberada na cópia.
- Auditoria estática com XSD oficial e guarda vigente aprovadas; pacote de operação regenerado. Nenhum ensaio em equipamentos. Prints e relatórios em wiki/evidencias/2026-11-08-marcacao/. Sem commit/push solicitado nesta etapa.

## Proteção contra alterações acidentais e kiosk — 08/11/2026

- Operador pediu implementação sem autenticação forte. PIN inicial4826 aplicado exclusivamente à página275 MOVIMENTO AVANÇADO, no formato SimpleCrypt aceito pelo QLC+5.2.2. Nenhuma cena, memória, fixture, saída, perfil ou comando do motor foi alterado nesta etapa. Marcação A/B e Formatura Azul/Vermelho continuam disponíveis; combinada sua remoção após a formatura, não agora.
- Web ganhou perfis-acesso.js: inicia Operador com quatro abas, engrenagem abre modal com PIN, correto libera AVANÇADO e cadeado aberto encerra acesso. Estado somente em memória; reload/reconexão bloqueiam novamente. Página avançada fica oculta/inert, opção de navegação desabilitada e seleção recebida do desktop não abre a configuração no navegador bloqueado. É barreira de interface, não autorização dos comandos do servidor.
- Instalador web inclui o novo arquivo; parâmetro de versão do CSS atualizado. Cabeçalho mobile mantém status, dois comandos gerais e engrenagem alinhados. Teste de perfis em Chromium aprovou PIN errado/cancelar/correto/retorno, reload, reconexão e dez layouts. Regressão de marcação e50 navegações das cinco abas em dez layouts com user-agents Samsung/Safari também aprovadas no Chromium; não são testes nos navegadores desses fabricantes.
- GUI nativa real em cópia Loopback: PIN errado recusado,4826 liberou avançado e retorno pediu PIN novamente com Remember desmarcado. Modo --kiosk ocultou menus/edição e exibiu quatro cabeçalhos, embora /vc.json conservasse cinco; limitação da build documentada. Para configurar/salvar, orientar abertura normal. Sob Xvfb sem WM, janela kiosk ajustada a1920×1080 para captura.
- Guia wiki/perfis-e-kiosk.md explica atalhos Windows e caminhos de exemplo, saída Alt+F4, edição no modo normal e troca independente dos PINs desktop/web. Não foi testado no Windows do operador. Guarda de80 memórias, auditoria XSD e pacotes aprovados/atualizados. Evidências em wiki/evidencias/2026-11-08-perfis/. Sem commit/push solicitado.

## Publicação autorizada e recuperação do ambiente — 09/11/2026

- Após falha temporária de conexão do executor, o acesso ao workspace foi recuperado. As alterações pendentes de marcação A/B, perfis de interface/PIN, documentação e prints estavam preservadas.
- Commit e push autorizados pelo operador. Antes de publicar, conferidos git diff --check, guarda vigente das80 memórias e auditoria completa com XSD oficial. Todos aprovados; nenhum novo ensaio físico ou de motor foi alegado nesta publicação. Origin/main conferida por fetch, sem divergência com a base local2ef14c0.
- Backup separado dos59 arquivos modificados/novos, manifesto SHA256 e diff binário criado em /tmp/ievva-alteracoes-preservadas-2026-11-09.zip antes do commit, para download do operador. Pacote de operação vigente permanece em QLC Data/pacote-operacao-ievva.zip.

## Primeira validação física da marcação — 09/11/2026

- Operador informou push na main com a primeira validação física e relatou “Ficou muito bom”. Recebidos3e6bf86 e730cf65 por fast-forward; referência vigente730cf65. Agente apenas registrou a confirmação, sem ensaio físico próprio.
- Posição A: MOVE01 56/9%,02 55/8%,03 45/12%,04 41/12% (Pan/Tilt). Posição B:01 67/28%,02 65/28%,03 35/32%,04 29/31%. Tempos gravados: chegada1s, percurso20s, sinal0,1s; liberação1. Não alterar esses valores ao corrigir os achados da revisão anterior.
- Criada referência separada em calibracao/2026-11-09-marcacao-730cf65, com tabela,20 memórias/vínculos, hashes e ZIP do QXW recebido mais oito perfis. Checkpoints anteriores preservados, incluindo as80 memórias das dez cenas; todas comparadas com649c532 e iguais, assim como limites, vínculos, saídas e código lógico dos focos.
- Ao salvar, o QLC+ dividiu o bloco longo do roteador em vários Command e reordenou fixtures. Código decodificado concatenado de643 idêntico a649c532; definições de fixtures por ID idênticas. A guarda anterior falhou por estrutura de blocos, não por alteração dos80 valores. Registrar compatibilização pendente, sem normalizar o arquivo de operação nem substituir checkpoints para obter aprovação. O atualizador de roteador tem a mesma limitação de blocos e não deve ser executado sem adaptação.
- Guias e instruções do pacote atualizados para registrar a primeira validação física; pacotes regenerados com o QXW recebido, sem editar esse arquivo. Os problemas da revisão anterior continuam pendentes. A confirmação é inicial e não equivale a teste exaustivo de interrupções/concor­rência. Marcação e cenas de formatura permanecem temporárias, com remoção prevista após a formatura.

## Remoção de dois botões em MOVIMENTOS — 09/11/2026

- Por solicitação do operador, removidos apenas GOBO FIXO (2120) e GOBO EM GIRO (2122) da página2100 e da apresentação web. Os quatro botões restantes foram distribuídos em grade2×2: Prisma Fixo, Gobo + Prisma, Uniforme e Uniforme + Prisma.
- Funções internas863/865 preservadas para manter os vínculos de limpeza existentes; nenhum comando do motor foi alterado. Engine completo e todos os Level dos sliders comparados antes/depois, idênticos. Preservadas as80 memórias dos focos e os20 campos da marcação fisicamente registrada em730cf65. Compatibilidade da guarda antiga com a serialização do QLC+ continua pendente, sem rebaseline.
- Documentação e pacotes atualizados. Sem commit/push solicitado nesta etapa.

## Espera após pisca no lugar de liberação — 09/11/2026

- Operador solicitou retirar Liberação de Movimento Avançado > Marcação e substituir por Tempo de espera após pisca, padrão2s, com commit/push. Widget2379 e índice interno19 reaproveitados para tempo0–120s, padrão2; removida a condição de liberação no roteador. A pausa antes do sinal continua fixa2s. Pausa0 pula diretamente do sinal ao percurso; o tempo é capturado ao iniciar, junto dos demais parâmetros.
- Desktop e web apresentam quatro tempos. Compatibilidade web exige a nova faixa0–120, impedindo uso do formulário antigo sobre o QXW novo. Mantidos20 campos e494 widgets; sem novos aparelhos/canais. As16 posições A/B e tempos1s/20s/0,1s comparados antes/depois, idênticos. As80 memórias dos dez focos, fixtures e saídas permanecem exatos.
- Resolvida a incompatibilidade de serialização recebida em730cf65: guarda e atualizador processam código decodificado completo, sem depender da divisão em Command; fixtures comparados na ordem da referência, com definições e IDs íntegros. A guarda exige igualdade do código original completo após reverter exclusivamente a extensão autorizada. Nenhum checkpoint antigo foi sobrescrito. Teste negativo rejeitou alterações de memória, endereço, saída e comando adicional.
- Motor real em cópia Loopback: espera0 sem pausa,1s observado992ms e3s observado2954ms; A mantida durante a espera. Web: novo campo, ausência de liberação, envio5s, três layouts e perfis/PIN/reconexão aprovados. Ctrl+S nativo e reabertura preservaram5s na cópia, startup apagado; fonte de operação mantém2s. Auditoria XSD/pacotes e guarda vigente aprovadas.
- A regressão ampla encontrou falha no fluxo de reinício após outra cena/pad manual, após sete verificações aprovadas; não foi declarada integralmente aprovada. O problema de sucessão de comandos já foi apontado na revisão anterior e permanece fora desta alteração. Evidências em wiki/evidencias/2026-11-09-espera-pisca/.
- Commit/push autorizados incluindo os pendentes de registro físico e retirada dos dois botões de gobo. A sessão atual tem GH_TOKEN recusado pelo GitHub (Invalid username or token), sem outra identidade configurada; finalizar o commit local e tentar o push, preservando as alterações caso a publicação continue bloqueada. Não solicitar token em texto na conversa.

## Investigação de fechamento e navegação web independente — 10/11/2026

- Operador relatou fechamento ocasional do QLC+, suspeitando desktop e dois clientes web. Causa ainda não confirmada; perguntas sobre encerramento completo e uso de3D permanecem sem resposta. Não houve novo ensaio físico.
- Ensaio Linux/QLC5.2.2/Qt6/software/sem3D, cópia somente Loopback, desktop e dois contextos Chromium:107s sem fechamento. Navegação intensa provocou aumento residente de aproximadamente150MB para760MB e depois1,5GB em mais240 comandos. Com desktop fora do Virtual Console, mesma repetição praticamente estável. Não extrapolar para causa confirmada do fechamento no Windows.
- Apresentação web agora filtra apenas VC_PAGE enviado/recebido e preserva seleção local ao renderizar. Cada acesso navega independentemente; demais comandos/valores continuam compartilhados. Evita a reconstrução da página desktop provocada por navegação web. Não altera o binário nem resolve a reconstrução causada por navegação no próprio desktop. QXW/perfis/USB/posições intactos. Cache20261110-navegacao-local; instalar os cinco arquivos web no PC e reiniciar fora do evento.
- Teste específico:200 cliques reais com desktop no Virtual Console sem VC_PAGE, sem crescimento equivalente da memória; brilho compartilhado e reload aprovados. Auditoria estática e guarda das80 memórias aprovadas antes/depois da alteração; perfis/PIN/reconexão e dez layouts também aprovados. Guia wiki/estabilidade-qlc.md registra limites do teste e coleta via perfmon /rel. Commit e push desta investigação autorizados pelo operador após a apresentação dos resultados. Auditoria, guarda das80 memórias e sintaxe JavaScript reconferidas antes de publicar; origin/main sem divergência na conferência prévia.


## Edição simultânea, ordem dos MOVEs e resumo web —10/11/2026

- Operador autorizou os pontos3,4e5: proteger edições concorrentes, corrigir sucessão foco/manual/marcação e melhorar indicações de estado. Base37529de, preservando integralmente todos os Level existentes, inclusive quatro memórias816–819 e A/B recebidos no push710f355. Não criar checkpoint físico nem restaurar valores antigos para aprovar a guarda. Referências históricas intactas.
- POSIÇÕES e MARCAÇÃO web agora enviam apenas campos editados, detectam conflito com valores recebidos desde a edição, bloqueiam troca de seleção sem atualizar/descartar e aguardam confirmação. Os campos enviados ficam bloqueados até confirmação ou expiração5s. Protocolo sem compare-and-swap: não prometer exclusão mútua atômica entre clientes exatamente simultâneos.
- As dez chamadas855–862/874–875, manual389 e marcação888/889 publicam no mesmo par comando/serial existente41:8/9. Focos não deixam mais pulsos atrasados100ms; roteador consome leitura estável e substitui o pedido anterior observado. Preservada recuperação do roteador pelo manual após STOP global. Manifesto documenta/restaura exatamente as chamadas autorizadas e o roteador original para a guarda; nenhuma memória/transformação Pan/Tilt foi alterada.
- Resumo web: foco selecionado com marca ✓, cor/combinação, brilho/pisca, etapa A/B e blackout. Última cena de culto é identificada como última chamada desde a conexão, sem inferir composição ativa após ajustes manuais. Telemetria é observação do software, não retorno físico. Leituras envelhecidas ficam indisponíveis.
- A tentativa inicial de consulta periódica getChannelsValues reproduziu um travamento Linux durante troca de efeitos; removida. A implementação final não consulta o Monitor DMX: roteador publica seis códigos no novo banco42, clone do perfil interno12CH, Universe ID2 (terceiro universo, interno)/endereço200; Loopback ampliado200→212. Trinta monitores sem canais de saída (2400–2429), seis em cada página raiz, recebem heartbeat interno. Isso contorna a distribuição de inputs apenas à página nativa selecionada; navegação web continua local. Patch físico, USB, oito perfis e fixturesexistentes intactos. Há39fixtures/524widgets/826funções, apenas um novo fixture interno.
- Ajustes dos testes amplos: aguardar confirmação do reinício em vez de pressupor220ms, e escolher pad diferente da posição atual para permitir repetição na mesma instância. Não esconder falhas nativas. Guia e evidências discriminam os ensaios iniciais, a solução final por eventos e a pendência da guarda antiga nas quatro memórias recebidas. Pacote de operação deve ser regenerado com o QXW vigente. Sem commit/push solicitado nesta etapa.

- Refinamento da implementação final: telemetria acompanha as escritas do próprio roteador (operationWrite), sem leituras físicas adicionais; publica apenas bytes alterados e um heartbeat interno. Indica valores-alvo, não cada passo do fade. Sincronizadores de brilho são reaproveitados se ativos; não reiniciar884/885 a cada marcação. Retorno de pad compara os pares16bits, evitando falso movimento manual no transporte de bytes. Auditoria continua explicitamente pendente apenas nas quatro memórias históricas; pacote e documentos corrigem referências antigas de focos pendentes e cores já mapeadas.

- Ensaios finais:24 sucessões foco/manual/marcação aprovadas via estado por eventos; regressão completa com9 verificações de marcação aprovada, incluindo parada após confirmação, apagar no sinal, foco e pad manual. O teste prepara a página avançada antes de iniciar o percurso manual para não consumir o trecho de3s enquanto o QLC+ constrói a tela. A ação manual também limpa a indicação Concluído quando passa a posição livre. Edição web com7 verificações, PIN/reconexão e dez layouts aprovados; capturas conferidas. Atualizador idempotente. Evidências em wiki/evidencias/2026-11-10-edicao-ordem-estado/.
- Commit/push dos pontos3,4e5 autorizados pelo operador após conferir a entrega. Antes de publicar, reconferidos sintaxe JavaScript, pacote/manifesto, relatórios aprovados e ausência de divergência com origin/main; mantida a pendência documentada das quatro memórias históricas.

## Remoção do painel de estado da interface web

- A pedido do operador, removidos o bloco operatorStatus, seus estilos e conteúdo. Preservados foco✓ nos próprios controles, etapa A/B, comandos, PIN, navegação independente e proteção contra edição concorrente. Nenhuma alteração no QXW, motor, perfis, endereços ou posições.
- Edição com dois clientes, feedback nos controles, blackout e quatro larguras aprovados; PIN/reconexão e dez layouts aprovados. QXW byte a byte igual à base6f2894e; permanece apenas a divergência histórica das quatro memórias na guarda.
- Commit/push autorizados exclusivamente para a remoção do painel e seus ajustes de documentação/verificação. Propostas visuais mantidas localmente e excluídas desta publicação. Cache dos arquivos web atualizado para20261110-sem-painel.

## Uniforme, Corredor Central, aleatório e fade fixo —15/11/2026

- Recebidos por fast-forward quatro pushes do operador até2a168a4 antes da edição. Preservados80 valores das dez memórias e20 campos A/B (posições/tempos),39fixtures anteriores, endereços físicos, oito perfis e USB. Referência adicional exclusivamente de software em calibracao/2026-11-15-software-2a168a4; referências físicas anteriores intactas.
- Uniforme CH12=64 inicia ativo e Padrão retorna a Uniforme; MOVEs continuam apagados. Corrigidos os cinco sliders de brilho salvos em255 para iniciar coerentemente em0. Centralizar no topo de MOVIMENTOS/AVANÇADO, mantendo distinção entre memória editável e centro físico fixo.
- Corredor Central acrescenta oito valores880–887 no banco43, inicialmente copiados da memória Centralizar os Quatro, aguardando calibração física. Onze opções no editor. Ctrl+S nativo gravou alteração na cópia isolada e manteve as80 memórias e20 campos anteriores.
- Movimento Aleatório890/911 executa no único roteador643: onze destinos, todos incluídos por solicitação explícita (inclusive Corredor), sem repetição imediata, transição suave700ms e espera1000ms após chegada. Novo clique interrompe; foco/manual/sincronismo/marcação/apagar/Parar Efeitos cancelam. Não altera brilho/cor.
- Removidos616–619 e funções844–846 de seleção de fade; padrão700ms em cenas e acender/apagar/posições. Zeros discretos, passos específicos dos ritmos e tempos da marcação A/B preservados.
- Seleção web em todas as famílias, por feedback compartilhado nos bancos internos44/45;45 monitores somente de entrada, sem consulta periódica ao Monitor DMX. Cenas/cores/temperaturas/ritmos/bordas persistem como última seleção; comandos momentâneos recebem confirmação breve. Reload recupera seleções. Painel de estado continua removido; navegação local/PIN/edição concorrente preservados.
- Revisão corrigiu seleção zero após valor anterior e parada no meio do fade; sincronizadores ativos não reiniciam. Bordas627–632 viraram scripts Version2 com espera80ms e cenas internas892–897, preservando os antigos comandos físicos. Auditoria protege Version2, vínculos de Toggle, filas de borda e mapa de seleção. Loopback248canais;42fixtures/583widgets/831funções.
- Aprovados auditoria/XSD oficial, guarda e quatro adulterações negativas, simulação110 combinações, regressão de Pan/Tilt/dez focos, nove cenários A/B, dois clientes web com seleções/reload/aleatório/editor, edição concorrente, PIN/reconexão/layouts, salvamento nativo e idempotência dos atualizadores. Ensaios Linux/QLC5.2.2/Chromium, somente Loopback e sem3D; não há novo teste físico. Evidências em wiki/evidencias/2026-11-15-movimentos.
- Documentação e pacote atualizados; commit/push autorizados ao final. Propostas visuais locais anteriores continuam fora da publicação.

## Movimento Aleatório60% mais rápido —16/11/2026

- Pedido do operador: acelerar o aleatório em cerca de60%, com commit/push. Ciclo nominal anterior1700ms dividido por1,6: transição438ms (700/1,6 arredondado) e pausa625ms após chegada (1000/1,6); ciclo1063ms. Fade definido por chamada:438ms somente no aleatório,700ms nas cenas manuais. Mantidos suavização, onze destinos incluindo Corredor Central, ausência de repetição imediata e cancelamentos.
- Preservados todos os88 campos de posição,20 campos A/B, endereços, perfis e USB. Fonte/manifesto/QXW e pacote atualizados com o atualizador protegido; idempotência conferida. Documentação e metadados refletem os novos tempos.
- Aprovadas simulação determinística do roteador (limites temporais437/438ms e624/625ms, manual700ms), auditoria completa com XSD oficial, guarda vigente e regressão de Pan/Tilt/dez cenas no QLC+5.2.2. Medição do aleatório no motor em cópia somente Loopback registrada em wiki/evidencias/2026-11-16-aleatorio. Nenhum ensaio físico.

## Referência dos MOVEs na vista3D —17/11/2026

- Incorporado por fast-forward o push76f0e72 do operador antes de editar. Quatro campos Tilt de Ministro e oito campos de Corredor Central foram atualizados nesse commit; preservados integralmente, sem declarar nova confirmação física.
- Operador confirmou divergência de direção/posição e feixes físicos para baixo; ainda não possui altura, distância entre MOVEs ou dimensões do espaço. Ajustado somente o zero visual do simulador para DMX Pan170/Tilt127 com finos0. Mantidas coordenadas e ambiente atual. Defaults visuais360/270 do QLC+ não foram apresentados como medidas físicas.
- Apenas12 atributos XRot/YRot/ZRot nos FxItem10/11/22/23: -2,047109720 /239,050031639 /-1,755834489 graus, respectivamente. Valores compensam a composição de rotações real do Qt; não são novas posições DMX nem ângulos de cenas. Engine fora do Monitor/console/88 memórias/20 campos A/B/perfis/endereços/USB idênticos ao push76f0e72.
- Matrizes reais Qt3D aprovadas: direção(0,-1,0) na referência e Pan210/130 simétricos, Tilt igual. QLC5.2.2/Qt6.8.2/Mesa software/Xvfb abriu a vista3D e exibiu quatro feixes para baixo; cópia somente Loopback, sem ensaio físico. Plugins3D Assimp/geometry acrescentados apenas ao sysroot de teste. Evidências em wiki/evidencias/2026-11-17-moves-3d.
- Guarda vigente já falha na base recebida: Metadados da chamada divergem após serialização do QLC+; auditoria completa também para nessa guarda. Mesmo erro antes/depois desta edição; não rebaselinear nem restaurar posições do operador. Comparação integral com76f0e72 confirma alteração apenas dos12 atributos visuais. Pacote atualizado e íntegro; oito perfis XSD válidos.
- Coincidência exata dos focos na igreja pendente de levantamento espacial/amplitudes confirmadas. Commit/push desta orientação visual autorizados pelo operador; base remota76f0e72 conferida sem divergência antes da publicação.

## Brilho dos MOVEs nas cenas de CULTO — 18/11/2026

- As nove cenas da aba CULTO, incluindo Luz Branca e as duas de formatura, chamam ACENDER MOVES (216). APAGAR CULTO chama APAGAR MOVES (217). O comando existente controla os quatro dimmers com fade de 0,7 s e conserva Pan/Tilt. O QXW recebeu apenas essas dez chamadas. O atualizador de seleções e seu manifesto registram a mesma lógica.
- Teste no QLC+ 5.2.2 em cópia somente Loopback, pelos botões da Virtual Console via WebSocket. Cada cena levou os quatro dimmers a 255 e APAGAR CULTO levou os quatro a zero após cada cena. Pan/Tilt permaneceram iguais à referência durante o teste.
- Atualizados pacote, guia web e materiais de operação em Markdown, HTML e PDF. A guarda ainda apresenta o erro preexistente Metadados da chamada divergem. O teste amplo de Pan/Tilt parou no mesmo ponto antes e depois da mudança: dimmers físicos virtuais abriram em zero, mas o teste encontrou um slider em 255. A comparação do XML confirmou a preservação das calibrações e do roteador.

## Espera antes do pisca na marcação — 24/11/2026

- A espera fixa após a chegada a A e antes do pisca passou de 2 s para 1 s. O QXW mudou somente nessa constante do roteador. Posições e tempos configuráveis da marcação foram preservados. Guia e pacote de operação atualizados.
- A simulação do roteador confirmou luz acesa aos 999 ms, início do pisca aos 1.000 ms e passagem correta à etapa seguinte. A guarda de calibração continua apresentando a divergência de metadados já existente na base. Nenhum ensaio físico.

## Pausa nos controles de estrobo dos MOVEs — 24/11/2026

- Retirados o grupo de pisca em MOVIMENTOS e a barra ESTROBO / MANUAL em MOVIMENTO AVANÇADO a pedido do operador. Reorganizado o espaço e retirada a seção correspondente na web. PADRÃO continua voltando à luz contínua.
- O escopo é o painel de operação. O motor e suas funções internas foram preservados, incluindo o sinal breve da marcação e os ritmos dos outros equipamentos. O QLC+ em Loopback e o navegador confirmaram que os controles removidos não são oferecidos. A guarda de calibração mantém a divergência preexistente de metadados.

## Giro em Gobo + Prisma — 25/11/2026

- Atualizado o preset Gobo + Prisma para CH10=128 nos quatro MOVEs. O gobo permanece em CH9=48. Aplicado sobre o commit b14b130 recebido do operador e conferido em simulação do roteador embarcado. A guarda de calibração apresenta a mesma divergência de metadados verificada na base.

## Potenciômetro Branco dos estrobos — 25/11/2026

- Barra BRANCO em OUTRAS LUZES → ESTROBOS → APARELHOS, ao lado de GRUPO no desktop e na grade web. O ajuste da função 898 mostra e controla diretamente o CH5 dos quatro aparelhos. BRANCO na paleta seleciona 255. As demais cores e as cenas de CULTO selecionam zero. A barra permanece disponível para dosar o branco após cada seleção.
- O roteador acompanha os pedidos de seleção existentes para atualizar a barra nas duas interfaces. As receitas RGB, o dimmer geral, o patch físico e os perfis foram preservados.

## Troca de bordas dos PAR LEDs — 26/11/2026

- As cenas de borda continuavam ativas após a troca. Ao voltar para uma cena já ativa, o QLC+ mantinha o último valor no CH9. A sequência Borda 5 → Off → Borda 5 reproduziu a falha no motor.
- Os seis botões publicam no mesmo canal interno usado pelo feedback. A função 899 mantém uma única cena de CH9 ativa e preserva os valores DMX das opções. O CH10 continua na barra VELOCIDADE BORDA. APAGAR em PAR LED e APAGAR CULTO continuam acionando Borda Off.
- No QLC+ 5.2.2 sem saída física, foram conferidas todas as opções nos 16 PARs, incluindo retornos a efeitos já usados, trocas rápidas, cores, velocidade e os dois comandos de apagar. Dois navegadores acompanharam a mesma seleção. A guarda mantém a divergência preexistente de metadados.

## Pendência após a formatura — posições dos MOVEs

- A partir de sábado, 28/11/2026, confirmar com o operador que a formatura terminou antes de restaurar as posições temporárias dos MOVEs.
- Usar `ae23cd57ab631a628ff5dad8acbe74e090a49bbe` como referência para os valores de Pan/Tilt alterados para a formatura. Identificar o commit temporário e restaurar apenas essas posições sobre a versão vigente, preservando as demais mudanças.
- O push com as posições da formatura chegou à `main` em `ded0652`. Use esse commit para identificar as posições temporárias.
- As memórias alteradas nesse push são do MOVE 4 em Púlpito (830/831), Frente do Altar (862/863) e Corredor Central (886/887).
- Em 27/11/2026, a pedido do operador, as três posições do MOVE 4 foram restauradas de `ae23cd5`. Pan/Tilt ficaram em 21%/30% no Púlpito, 52%/35% na Frente do Altar e 37%/20% no Corredor Central. As demais memórias já coincidiam com a referência.

## MOVEs com brilho residual ao trocar de aba

- Reproduzido no QLC+ com a versão `ded0652`: o pulso de sincronização de brilho podia ficar no slider ao trocar de aba e reaparecer como DMX 1 no CH6. A escala interna agora descarta esse pulso antes da saída, mantendo os controles em 0–100%. As cinco barras são gravadas com zero como valor inicial. Posições de Pan/Tilt, cenas, marcação A/B e patch físico preservados em relação a `ded0652`.
- No QLC+ sem saída física, o CH6 permaneceu em zero ao alternar as abas, ao reabrir uma cópia com barras salvas a 100% e após apagar durante a Marcação. O ensaio também conferiu o brilho individual, a cena Formatura Azul, Apagar Culto e a bateria de Pan/Tilt. Indicações de barras de abas ainda não sincronizadas podem mostrar o último valor mesmo quando a saída está em zero. A guarda mantém a divergência preexistente de metadados.

## Retirada dos controles temporários da formatura — 28/11/2026

- Removidas a sequência de Marcação, a configuração A/B e os comandos de Formatura Azul e Vermelho do projeto e da web. Preservados os 88 valores de posição das onze cenas após `fd0d68f`, os limites, o controle manual, o aleatório e o patch físico. Pacote de operação e guias atualizados.
- O [backup da Marcação A/B](QLC%20Data/calibracao/2026-11-28-backup-marcacao/README.md) recupera a sequência, os controles e os valores que estavam em uso. Apliquei o patch em uma cópia e confirmei que as 16 posições A/B e os quatro tempos voltaram, que uma posição editada depois foi preservada e que as duas cenas de formatura continuaram ausentes.
- A bateria de Pan/Tilt e os testes web passaram no QLC+ sem saída física. A verificação de checkpoint ainda encontra a divergência preexistente de metadados das chamadas de foco.

## Ressonância — primeira versão de ensaio

- A Ressonância foi incorporada ao QXW de operação e ao painel `/operadores.html` a pedido do operador. As fontes ficam em `QLC Data/ressonancia/`. A validação usa uma cópia com USB desligado. A tag `ponto-de-regresso` continua em `8de91ba`.
- Alvor, Maré, Trama e Pulso são contínuos. Branco físico e RGB são calculados em camadas separadas. Os 28 aparelhos de luz têm um espelho interno para que o motor leia a mistura dos controles originais e escreva cada canal físico sem disputar intensidade com o QLC+. O motor mantém os feixes apagados durante os deslocamentos entre os focos salvos. Fumaça e reset ficam fora do motor.
- Velocidade regula o relógio do ciclo e pode pausá-lo. O GERAL de Culto e o da aba Ressonância controlam a mesma intensidade de saída. A parada vai para PARs brancos suaves, COBs neutros e MOVEs e estrobos apagados. O ensaio na igreja ainda precisa validar ordem física, trajetos, resposta mecânica, níveis de branco e estabilidade da SL1000.
- O ensaio integrado, sem saída física, validou os quatro estados, trocas interrompidas, pausa, GERAL em zero com o estado ativo, restauração da base, retomada manual e Blackout. O painel padrão passou nos testes de sincronização em dois navegadores, nos perfis Operador/Técnico e nos layouts das seis abas. Os onze focos chegaram aos valores salvos no ensaio individual do protótipo. A guarda antiga continua apontando a divergência de metadados já presente em `8de91ba`.

### Ajuste para o louvor

- Os ciclos dos quatro estados da Ressonância avançam 80% mais rápido na mesma posição do slider. As entradas e trocas encurtaram para 2,8–3,33 s, reservando tempo para escurecer os MOVEs e mudar os focos e a óptica. A parada e a devolução ao controle manual mantêm seus tempos.
- PARs e estrobos mesclam azul, roxo, âmbar e vermelho com seus canais dedicados de branco. Os COBs mantêm a base de branco quente e frio, agora com mais brilho. Os quatro estados têm mais intensidade e continuam sujeitos ao GERAL.
- A onda de Pan acrescenta até ±5 pontos percentuais à memória Frente do Altar, respeitando os limites de cada MOVE. O Tilt da memória é preservado na onda e os trajetos maiores continuam no escuro. Maré, Trama e Pulso usam rotação lenta de prisma (CH10=128) com foco CH11=127. A resposta física da onda e a cobertura dos feixes dependem de ensaio na igreja.

### Branco integral nos estrobos

- Na saída dos quatro estrobos, CH5 acima de zero implica CH2, CH3 e CH4 em DMX 255. Também vale ao dosar o branco pela barra de Outras Luzes. Em CH5 zero, a cor selecionada volta a aparecer.
- Na Ressonância, os acentos e fades levam RGB a branco antes de subir CH5. O GERAL atua no CH1 dos estrobos, mantendo a mistura RGBW e o valor da barra de branco.

### MOVEs brancos e ritmo da Ressonância

- Os quatro estados usam exclusivamente a posição branca da roda dos MOVEs (CH8 em DMX 0). A paleta dos demais aparelhos continua colorida e os botões de cor permanecem disponíveis no controle manual.
- Os ciclos ficaram mais 60% rápidos na mesma posição do slider, chegando a 2,88 vezes a primeira versão. As trocas mantêm o mínimo de 2,8 s para fechar os feixes e reposicionar os MOVEs. Parada e devolução ao controle manual mantêm seus tempos.

### Ressonância mais rápida e MOVEs a 100%

- Os ciclos avançam mais 80% rápido na mesma posição do slider. O fator acumulado é 5,184 vezes o da primeira versão. As trocas mantêm o mínimo de 2,8 s e o prisma continua em rotação lenta.
- Os MOVEs trabalham com CH6 em 255 quando acesos e GERAL a 100%. O GERAL continua regulando a saída. Os fades de entrada e saída e o apagamento nos trajetos entre focos continuam ativos.

### Oito estados de Ressonância

- Supernova, Voltage, Prisma, Vortex, Tidal, Aurora, Nebula e Glory substituem os quatro estados anteriores. As famílias se diferenciam pela distribuição espacial, intensidade das variações e amplitude, com motivos principais de 2,31–3,28 s em velocidade máxima. O branco é uma camada própria nos PARs e COBs. Nebula e Glory apagam os estrobos; os demais estados fazem acentos no dimmer com o canal de estrobo em zero.
- Os MOVEs preservam o branco e a intensidade de 100% com GERAL máximo. Usam as posições gravadas Frente do Altar, Laterais, Laterais Cruzadas e Teto. Os movimentos menores chegam a ±10 pontos percentuais de Pan e Tilt na Frente do Altar respeitando os limites. Os trajetos maiores fecham os feixes. Glory usa Teto, com variação reduzida de Pan e Tilt na memória.
- O motor compartilhado, o espelho, o intervalo de 40 ms e a escrita só de canais alterados foram reaproveitados. O banco 47 fica exclusivamente no Loopback dos indicadores da Virtual Console. A web recebe estado e progresso compartilhados. O instalador incorpora os oito SVGs ao CSS pela forma como o QLC+ 5.2.2 serve arquivos locais.
- No QLC+ isolado, as 56 trocas direcionais passaram. O ensaio de controles verificou troca interrompida, repetição do botão ativo, pausa, GERAL, Parar, Blackout, retomada manual e o canal de branco dos estrobos. A simulação de 112 s por estado conferiu limites, ausência de feixe durante deslocamentos maiores e níveis de branco. Estimou 50–110 escritas médias por quadro por estado (pico de 131) contra 67–78 (pico de 123) nos quatro estados anteriores, na mesma cadência. Esses números são das curvas. A latência na SL1000 depende de ensaio físico. O Chromium passou em seis tamanhos de tela e confirmou o destaque, a troca interrompida e Parar em dois clientes simultâneos.
- No QXW, os 88 valores individuais de Pan/Tilt, patch físico e controles das outras abas foram comparados à versão anterior. As regressões nativas de Pan/Tilt e focos e as regressões web de cenas, seleção, ritmos, bordas, Corredor Central e Aleatório passaram. A auditoria ainda encontra a divergência preexistente nos metadados das chamadas de foco. A cobertura dos feixes, a resposta mecânica e o resultado artístico ficam para ensaio físico na igreja.

### Estrobos em todos os estados

- Nebula e Glory passam a usar os quatro estrobos em branco contínuo. A respiração de Nebula varia o dimmer entre DMX 14 e 24. Glory usa DMX 7 a 13. Esses valores consideram GERAL em 100%. Os seis estados anteriores mantêm seus efeitos e o CH6 de estrobo permanece em zero nos oito estados.

### Supernova com dois focos simultâneos

- A sequência original tem uma ida e volta dos dois pares, com a defasagem de sempre. Na seção adicionada, MOVEs 2 e 3 mantêm a onda de Frente do Altar enquanto 1 e 4 fazem uma ida e volta às Laterais. Os quatro ficam acesos juntos nos dois focos durante a permanência nas Laterais. Depois os internos retomam o deslocamento da sequência original. As rampas de brilho, a óptica e as outras ressonâncias seguem com os mesmos valores.

### Branco pontual nas ressonâncias mais agitadas

- Após a avaliação no 3D, Supernova, Voltage, Prisma e Vortex receberam bases de branco mais baixas em PARs e COBs. Os picos de branco ficaram concentrados nos pulsos dos PARs, COBs e estrobos, com rampas suaves e estrobo em luz contínua. Paletas RGB, cadência, coreografia dos MOVEs e os quatro estados mais suaves preservados.

### Revisão de operação da Ressonância

- O GERAL agora regula apenas o dimmer dedicado. Os canais de cor e temperatura deixaram de ser reduzidos junto com o dimmer dos PARs e COBs.
- Ao voltar à luz de serviço, o motor usa a mesma confirmação de mudança persistente no espelho que durante uma ressonância ativa. O comando manual explícito continua tendo prioridade imediata.
- A guarda de calibração voltou a reconhecer os metadados padrão serializados de Corredor Central, o banco interno 47 e os quatro ajustes de Tilt de Ministro registrados em `b14b130`. O verificador continua rejeitando mudanças reais nessas referências. Nenhuma posição gravada foi editada.
- Na cópia do QLC+ sem saída física, passaram as 56 trocas direcionais e o ensaio de controles, incluindo pausa, GERAL a 0/50/100%, Parar após troca, Blackout e retomada manual. Passaram também as regressões de Pan/Tilt, focos, ritmos e dois clientes web, com 200 trocas de aba. A auditoria com XSD oficial passou. Uma simulação adicional verificou 19.200 quadros em quatro níveis de GERAL.

### Revisão geral — 05/12/2026

- O pacote de operação foi regenerado com o QXW vigente, oito perfis e oito texturas. A auditoria passou com o XSD oficial e rejeitou uma cópia do pacote com uma textura removida. O ZIP de operação foi regenerado duas vezes com o mesmo SHA-256.
- No painel web, a edição de uma memória em zero permite deixar o campo temporariamente vazio para digitar outro valor. O editor impede envio inválido e manteve a proteção contra alterações concorrentes. Centralizar sincroniza pad e campos com os indicadores confirmados mesmo quando o desktop está em outra aba.
- Passaram os testes web de reconexão, perfis, concorrência e Ressonância em dois navegadores.
- Nenhuma saída foi conectada a aparelhos. A resposta dos aparelhos e da SL1000 permanece pendentes de ensaio local.

### Cópia de teste do QLC+

- Os testes de mesa agora usam a cópia gerada por `wiki/preparar-teste-loopback.py --somente-interno`. Esse modo separa o QXW, os oito perfis e as texturas de operação, mantendo apenas o Loopback interno.

### Texturas da Ressonância na interface web

- Copiar os arquivos web diretamente deixava os cartões com fundo padrão, porque o instalador anterior embutia as texturas apenas na pasta de destino. O CSS versionado agora inclui os oito SVGs, e atualizar o painel por cópia ou instalador entrega o mesmo resultado. O HTML aponta para a nova versão do CSS.
- Para atualizar as artes após editar os SVGs, execute `controle-web/incorporar-texturas.py`. A opção `--verificar` compara o CSS com as fontes.

### Cor nos MOVEs em quatro ressonâncias

- Supernova usa vermelho (CH8=20) em 1 e 4, Voltage usa azul (55) em 2 e 3, Prisma usa âmbar (110) em 1 e 4 e Tidal usa azul (55) em 1 e 4. O outro par fica branco (0). Os outros quatro estados permanecem brancos. A cor fica fixa durante cada coreografia e o motor fecha os feixes antes de mudar a roda entre estados.

### Transição da Ressonância para Culto com borda ativa

- No ensaio sem saída física, reproduzido apagamento momentâneo dos PARs ao chamar Louvor com Borda 5 ativa na base manual. COBs e estrobos continuaram acesos. O corte vinha da rampa protetora aplicada à troca dos canais de borda, que têm controles separados. CH9/10 continuam discretos e voltam à configuração de Culto sem zerar o dimmer principal. Mudanças de estrobo/programa e as trocas de posição/óptica dos MOVEs mantêm o tratamento específico.

### Pisca persistente ao retornar ao Culto

- Reproduzido com PISCA LENTO geral ativo antes da Supernova/Voltage. O motor encerrava o sequenciador do ritmo, mas seu supervisor continuava ativo e reiniciava a função. A Ressonância encobria a oscilação do espelho, que reaparecia ao chamar Culto. O gerador do motor agora inclui os supervisores dos ritmos e os encerra antes dos sequenciadores ao assumir as luzes.
- Verificação adicional no QLC+ 5.2.2, cópia sem saída física: os 28 ritmos de PAR, COB, ESTROBOS e TODOS encerraram supervisor e sequenciador ao entrar em Ressonância. Movimento Aleatório dos MOVEs também cedeu o controle. Após retornar a Louvor, as 28 intensidades ficaram estáveis na janela de observação. Regressão reproduzível em `verificacao/validar-retorno-culto.cjs`; auditoria e guarda das 80 memórias aprovadas. Validação nos aparelhos físicos ainda pendente.

### Pisca em Culto sem iniciar Ressonância — 06/12/2026

- Nova evidência do operador: ocorre fisicamente mesmo sem iniciar Ressonância, com mudanças rápidas no Monitor DMX. A correção dos supervisores tratava outro caso reproduzido e não bastava para este.
- Reproduzido após reabrir a cópia de ensaio e chamar Louvor, sem acionar estados: os quadros ArtDMX completos continham quedas breves nos canais de cor/temperatura e alguns dimmers. Não é apenas artefato de consulta à API. O motor lê `preGMValue` enquanto o thread de universo do QLC+ 5.2.2 executa `zeroIntensityChannels` e recompõe os faders. A leitura intermediária era republicada nas luzes físicas.
- `resonanceReadBase` agora aceita somente duas leituras completas consecutivas iguais, com até quatro leituras por iteração. Se não houver concordância, conserva o último quadro confirmado. Não aplica médias, não aumenta a frequência de escrita DMX nem altera calibrações/perfis/patch. Uma queda a zero de dimmer/RGBW precisa persistir na iteração seguinte; isso acrescenta até40ms à borda de apagamento nesses canais. PAN/TILT, canais de estrobo/modos e BLACKOUT não recebem esse filtro.
- Testes: simulação determinística de zero transitório, inconsistência, mudança real e apagamento; primeiro ensaio de60s com3.025 quadros sem oscilação; regressão adicional com1.000 quadros por cena (Louvor, Pregação e Luz Branca) sem oscilações. A primeira proteção ainda apresentou uma queda de CH286 no teste de ritmos; por isso foi acrescentada a confirmação temporal dos zeros, com regressão determinística de recuperação e apagamento. Todos os ensaios usam QLC+ isolado, Art-Net exclusivamente local, sem aparelhos. A confirmação na SL1000 e nos aparelhos permanece pendente.
- Com a confirmação temporal, os28 ritmos passaram novamente no motor real, verificando níveis, cores, escopo, recuperação e o piso de Cauda nos quadros ArtDMX. A guarda das80 memórias e a auditoria do pacote também passaram.
- O ensaio final manteve as três cenas estáticas por1.000 quadros cada. A asserção de APAGAR CULTO foi corrigida: uma barra manual em173 pode manter CH1 positivo com todas as fontes RGBW zeradas, o que também representa luz apagada. A asserção agora aceita dimmer zero ou todas as fontes zeradas e exige modo automático desligado; nos MOVEs exige CH6 zero. Não houve alteração adicional do comportamento de Culto para satisfazer esse teste.
- Repetição aprovada de APAGAR CULTO:1.000 quadros completos estáveis, fontes apagadas e dimmers dos MOVEs em zero. Evidências preservam também a falha da asserção inicial, distinguindo-a do resultado da correção de iluminação.

### Interface de operação · 12/12/2026

- Seis páginas da console e da web com cores por cena, ações de parada destacadas e blocos de posição alinhados. Na web os ritmos começam recolhidos, o brilho dos MOVEs fica na barra horizontal ao final e o perfil técnico mantém o PIN.
- A área nativa permanece em 1540 × 850 para preservar a escala compacta. Atualizar também os arquivos de controle-web pelo instalador para ver a nova interface no navegador.
- Ensaio em cópia com Loopback, sem aparelhos. Conferidos os perfis web, seis dimensões no Chromium, sobreposições entre controles visíveis e auditoria do pacote.

### Dez ressonâncias · 12/12/2026

- Pulse (83%) e Eden (32%) entram nas posições 3 e 8. Os oito estados anteriores ganharam novas camadas de cor, amplitude, ritmo ou formação. A duração máxima da transição entre extremos passa a 3,61 s pela distância de nove posições. O motor conserva o intervalo nominal de 40 ms e a proteção contra zeros transitórios.
- Somente Laterais Cruzadas, Laterais, Teto e Frente do Altar são destinos das ressonâncias. Igreja, Músicos, Fundo da Igreja e Corredor Central ficam fora dessas coreografias. O uso manual e a função separada Movimento Aleatório foram preservados.
- Os novos comandos 974 e 975 usam o mesmo motor. O código de Parar passa a 11 e os seis monitores de estado passam à escala 0–21. Os dez indicadores usam o banco 47 existente. Atualizar o painel web e o QXW juntos.
- A simulação de 30 mil quadros com memórias do arquivo confirmou posições permitidas, limites, óptica e branco dedicado. Foram testadas 270 interrupções por interpolação. Na Prisma, o pico de branco de painel foi 179 e não houve quadros com os quatro fachos apagados. Supernova manteve 294 quadros de apagamento conjunto dos MOVEs em 3.000, com outras luzes ativas.
- Os tempos mecânicos e as trajetórias dos feixes precisam de conferência física. O vídeo de prévia representa valores programados em escala relativa.
- No QLC+ 5.2.2 isolado em Loopback, passaram as 90 trocas direcionais após corrigir o arredondamento do indicador. Os controles passaram em duas rodadas separadas. A primeira sequência completa havia detectado uma leitura de zero em PAR no retorno a Louvor com borda. Sem reprodução isolada, causa ainda indeterminada. O ensaio aguarda 250 ms após solicitar a borda para evitar sobreposição com a entrada de Supernova quando CH9 já estava ativo. O teste adicional confirmou 28 intensidades estáveis após a retomada de Culto.
- Chromium em seis tamanhos validou as dez texturas e os nomes. Dois clientes simultâneos confirmaram troca interrompida, Pulse, Eden e Parar. Sem validação física.

### Velocidades de Ressonância · 12/12/2026

- Os botões 2680–2684 chamam as funções 976–980 no lugar do slider 2608. No banco interno 46, o canal de índice 2 recebe os pedidos 1–5. O valor inicial 0 seleciona Normal. O índice 1 confirma o percentual nos monitores 2690–2695 com dois bytes equivalentes por nível, para atualizar inclusive a aba recém-aberta.
- Curva de 700 ms interrompível. Estático pausa os relógios da coreografia, preservando fades de entrada, saída e Parar. Em Intensa o relógio dos MOVEs é limitado a 100% para manter as janelas de viagem e óptica. Intensidade geral preservada.
- Verificados em QLC+ 5.2.2 sem saída física os cinco cliques nativos, a troca de aba, a pausa, o retorno ao Culto e os controles. Chromium em seis tamanhos e dois clientes simultâneos. Simulação de relógios e 270 transições interrompidas aprovada. Resta ensaio físico. Instalar o QXW e a web atualizada juntos.

### Tap BPM em Ressonância · 13/12/2026

- O botão 2700 chama a função 981 no desktop e na web. O primeiro toque prepara a medição, o segundo toque válido sincroniza e os seguintes refinam a estimativa. Recomenda-se começar no primeiro tempo e marcar de quatro a oito batidas. O sistema usa o andamento inteiro exibido, de 45 a 200 BPM, independente do BPM global do QLC+. As trocas e Parar conservam o andamento. Qualquer velocidade fixa sai do Tap. A abertura recupera Normal 100% e nenhuma coreografia.
- O motor 960 usa frases musicais de 2 a 16 tempos. A entrada e saída do Tap leva cerca de 700 ms. Mantida a cadência mecânica máxima de Normal, a óptica e os destinos já autorizados dos MOVEs. Preservados os aparelhos, perfis, endereços, USB e as 80 memórias protegidas. Instalar o QXW e a versão web juntos.
- O EFX 982 sem aparelhos recebe a borda no atributo 1, comandos de estado no 3, BPM no 4, velocidade ou toque no 5 e o instante do toque no 6. O monitor 2701 e os contadores 2702–2707 compartilham o estado com a web. Os 100 emissores manuais e o roteador usam a mesma sinalização no atributo 3. Leituras transitórias dos pedidos do Loopback 176, 178 e 182 deixaram de controlar o motor.
- Na cópia com Art-Net restrito à máquina local, a seleção antiga de borda 5 voltou 15 vezes em 75 segundos após Apagar Culto. O seletor 899 e o indicador agora leem a mesma ordem armazenada. Na repetição após a correção houve zero reativações em 85 segundos. A leitura WebSocket dos canais forneceu zeros breves em ensaios anteriores. Em três retornos com Tap para Louvor foram observados 629 quadros de transição e 1.490 de cena estável, sem apagar os PARs na entrada nem oscilações dos 28 dimmers na cena. Validar a saída completa também ao investigar futuros relatos de pisca.
- Em software, 24.336 pares de andamentos, imprecisão, toques extras e omitidos, uma hora de relógio simulado, 37.500 quadros sincronizados e 30.000 manuais, com 270 interrupções simuladas. No QLC+ 5.2.2 com cópias isoladas, 90 trocas direcionais com Tap ativo. Picos médios em Supernova de 2.003 ms a 120 BPM e em Voltage de 403 ms a 150 BPM. Verificados controles nativos, gravação e reabertura em cópia, seis tamanhos no Chromium, reconexão, toque e teclado e alternância entre a mesa e dois navegadores.
- Pendências de campo. Um processo do QLC+ Linux encerrou com código 139 durante o ensaio de MOVEs com dois clientes. A repetição passou, sem causa comprovada. A navegação rápida da aba nativa também introduziu lacunas na saída local com renderização por software, inclusive no projeto anterior ao Tap. O painel web preserva a aba nativa. A sequência de 36 alternâncias mantendo a aba fixa passou na cópia instrumentada. A bateria adicional foi encerrada a pedido do operador. Sem validação na SL1000, no Wi-Fi da igreja ou nos aparelhos físicos.
- Na rodada final, as 90 trocas passaram a 120 BPM. A parte posterior de controles manuais registrou falta de quadros ArtDMX recentes após redesenhar as abas nativas. O ensaio completo, portanto, ficou parcialmente aprovado. Não houve conclusão sobre impacto na saída USB do Windows.

## Paletas de Culto — 13/12/2026

- Seis composições RGBW simétricas por ordem dos aparelhos, com a segunda fileira (PARs 11–16) a 72% dos valores de cor. Recepção em cobre e âmbar, Louvor em azul, violeta e magenta, Pregação em azul acinzentado e âmbar discreto, Oração em índigo e lavanda, Avisos em azul-petróleo e ciano, Encerramento em turquesa e jade. Confirmar a distribuição no palco. Guia em QLC Data/wiki/05-operacao-culto.md.
- Louvor e Avisos têm fontes próprias (1000–1015 e 1020–1035). Os painéis de Louvor usam azul e violeta contínuos. As sete cenas acesas compartilham as quatro fontes neutras dos COBs sem interrompê-las. Mantidos os fades de 700 ms, a passagem de Ressonância de 2,6 s, os comandos dos MOVEs, as posições e as cores manuais.
- Atualizados os emissores de seleção, metadados e pacote de operação. Validados a correspondência dos 16 emissores, motor de Ressonância, auditoria com XSD e pacote, 80 memórias e git diff --check. Sem teste físico.
- QLC+ 5.2.2 em Art-Net local com a cópia recém-aberta, 56 trocas direcionais aprovadas em 3.110 quadros, além de interrupções e retorno ao azul manual. Em execuções anteriores na mesma instância, APAGAR ainda estava em transição nos MOVEs após 1,55 s e chegou a registrar 4/255 na janela final de 3,1 s. O teste agora espera até 4,2 s por seis quadros finais estáveis, sem mudar a programação do fade.
- No retorno de Voltage para Louvor com Tap após a primeira bateria houve uma leitura de 241 em vez de 255 no CH206 do MOVE 01. Repetindo com instância limpa, Supernova, Voltage e Glory passaram nas três janelas de 10 s sem variações. Ocorrência intermitente ainda sem causa confirmada, acompanhar em sessão longa.

## Focos automáticos no Culto — 13/12/2026

- Recepção apaga o brilho dos MOVEs. Louvor chama Ministro (855), Pregação e Avisos chamam Púlpito (858), Oração chama Frente do Altar (862) e Encerramento chama Laterais Cruzadas (859) e Gobo Fixo (863). Luz Branca mantém o apontamento. Apagar Culto continua apagando todos.
- O gerador de seleções separa as chamadas de brilho e óptica, que usam a mesma porta. Ao trocar de cena, se os quatro gobos estiverem em 16, chama Padrão (873). A condição também se aplica se o operador tiver colocado os quatro no mesmo valor manualmente.
- No ensaio Oração → Pregação, duas posições chegaram a 0% com a memória intacta. A extensão de integração do roteador agora lê os oito valores de um foco em conjunto e exige duas amostras iguais, separadas por 40 ms, antes da interpolação. Aceita zeros reais. Se nenhuma leitura estabilizar em quatro tentativas, descarta o pedido de posição. Preservadas calibrações, tempos programados, endereços e perfis.
- QLC+ 5.2.2 em Art-Net local, 56 trocas e 5.564 quadros aprovados, destinos de Pan/Tilt em 16 bits, brilho, gobo, foco do Encerramento, trocas interrompidas e retorno à cor manual. Auditoria e pacote aprovados. Sem acionamento físico.
- Teste adicional validar-pan-relativo em Loopback interno. Na cena 8 a amostra aos 1,4 s marcou Pan 43320 com alvo 43315. Com espera de 2,2 s na cópia temporária do ensaio, as dez posições chegaram exatamente ao destino e os controles manuais e três grupos passaram. Tempo de chegada no aparelho ainda requer confirmação.

## Correção da distribuição dos PARs — 13/12/2026

- O operador confirmou uma única fileira de 16 PARs. Substitui a hipótese anterior de 10 + 6. Ordem assumida 01 a 16, centro 08/09. As seis paletas de Culto agora têm oito pares simétricos sem atenuação adicional nos últimos seis aparelhos. Monitor alinhado em uma fileira com espaçamento ilustrativo e remoção dos quatro itens órfãos dos PARs retirados.
- Comparação XML confirmou alterações apenas na geometria dos PARs e RGBW das seis paletas. Auditoria, pacote e 80 memórias aprovados. No QLC+ 5.2.2 isolado, oito cenas em sequência com sete trocas, 680 quadros, trocas interrompidas e azul manual aprovados. Sem validação física.

## Uniforme nas cenas de Culto — 13/12/2026

- Substituída a restauração condicional de Padrão. As sete cenas fora de Encerramento chamam Uniforme (867) com CH9 e CH10 em 0 e CH12 em 64, sem alterar a cor. Recepção e Apagar Culto mantêm o brilho dos MOVEs em zero. Encerramento conserva Gobo Fixo (863) e foco 127.
- Atualizados gerador, projeto, pacote, guia e teste de regressão. Auditoria com XSD e pacote, verificação do motor e guarda de 80 memórias aprovadas.
- Na primeira tentativa com comandos separados, Louvor → Apagar Culto deixou os MOVEs acesos em um ensaio. Substituída a sequência por uma única solicitação interna que combina o brilho e a óptica (40, 41 ou 42 no Loopback). O roteador usa as mesmas configurações de Uniforme e Gobo Fixo dos controles manuais. A simulação do Tap e das dez ressonâncias passou.
- No ensaio Apagar Culto → Avisos o Pan parou antes do destino. Ao selecionar posição, o roteador passou a preservar a última leitura estável dos pads em vez de substituí-la por uma amostra isolada. Ensaio final em QLC+ 5.2.2 com Art-Net local aprovado nas 56 trocas (5.489 quadros), interrupções, retorno manual e nas oito cenas após Gobo + Prisma. Sem validação física.

## Encerramento com o mesmo foco de Oração — 13/12/2026

- Encerramento passa a usar Frente do Altar (862) e Uniforme com brilho em 100%, como Oração. Retirados Laterais Cruzadas e Gobo Fixo apenas dessa cena. Preservada a paleta turquesa e jade.
- QLC+ 5.2.2 em Art-Net local, seis trocas (581 quadros), interrupções e limpeza de Gobo + Prisma manual em Oração e Encerramento aprovadas. Auditoria, pacote e 80 memórias conferidos. Sem teste físico.

## Evolução artística · Etapa 01 — 13/12/2026

- Tag local baseline-artistica-v1 no commit 26a3f7a validado pelo operador. Em QLC Data/ressonancia/paletas, oito paletas com seis componentes e Original como modo nativo. Catálogo e CSV gerados a partir de biblioteca.json. Nenhuma alteração no QXW, no pacote ou no motor ativo.
- Conferidos canais, posições de roda, regra de branco integral, limites DMX e catálogo em Chromium nas larguras 375, 768 e 1240. Guarda de 80 memórias e verificação do motor aprovadas. Receitas propostas, pendentes de integração na etapa 02 e validação presencial. Transmissão fora do escopo.

## Evolução artística · Etapa 02 — 13/12/2026

- Motor 960 com biblioteca RGBW incorporada e seleção no atributo 2 de 982. Indicador 2719 ligado ao EFX interno 992. Original na partida. A paleta acompanha trocas de estado, pausa e Parar. Monitor de paleta por número e nove botões no desktop. Na web, seletor sincronizado e cache 20261213-paletas. Atualizar projeto e arquivos web juntos.
- Simulação com o script real do QXW aprovada em 90 combinações, 720 trocas, 120 interrupções e 450 combinações com velocidade e brilho em 50%. Regressões do Tap e coreografias aprovadas. QLC+ 5.2.2 isolado com nove botões no desktop e 924 quadros ArtDMX de Supernova estática, retorno exato a Original. Chromium com CSS e JS locais sobre servidor de teste, seis larguras, dois clientes, seleção compartilhada durante Tap, reconexão e Parar. Auditoria XSD, 80 memórias e pacote aprovados.
- Validar no local o brilho dos painéis, a fidelidade cromática e a espera mecânica da roda antes da reabertura do feixe. Sem ensaio USB ou teste físico nesta etapa.

## Evolução artística · Etapa 03 — 13/12/2026

- Motor 960 com curvas por família nas transições da Ressonância. Expoentes iniciais PAR 1,18, COB 1,04, painel 1,26 e MOVE 1,22. Mistura de cor coordenada, partida e chegada suaves em 16 bits, troca de óptica com feixe fechado. Durações, Tap, velocidades, dimmer geral, memórias e cenas de Culto preservados. Projeto e pacote regenerados. Valores provisórios até ensaio presencial.
- Simulação do script embarcado com 90 pares dirigidos em 101 pontos cada, trajetórias protegidas e contínuas, 270 interrupções de estado, 720 trocas de paletas e 120 interrupções de paleta. Tap, leitura de espelho, guarda de 80 memórias e auditoria XSD com pacote aprovados.
- QLC+ 5.2.2 em cópia Art-Net local. Um travamento no primeiro ensaio combinado com repetição de “No such function (ID 510)”. O ID 510 aparece como fixture de espelho, sem chamada direta identificada como função. Em scriptrunner.cpp, o ramo de função ausente em ScriptRunner::write mantém o item na fila ao executar continue. A origem da entrada inválida permanece inconclusiva. Repetição isolada aprovada com 132 quadros estáveis. Repetição combinada aprovada com 920 quadros nas paletas e 131 quadros estáveis nos 28 dimmers após ritmos, Aleatório, Voltage e Louvor. Monitorar antes de usar ao vivo. Sem ensaio físico ou USB.

## Evolução artística · Etapa 04 — 13/12/2026

- Adotada composição espacial como próxima etapa após as curvas. Os 16 PARs mantêm a linha e as referências rítmicas. Cada estado recebe atrasos proporcionais ao ciclo para os COBs e painéis. Menor amplitude frontal, com mais sustentação nos vales. Sem alteração de MOVEs, Culto ou comandos da mesa. Validar ordem visual 01–04 e luminosidade média presencialmente.
- Comparação com e sem camadas em 7.200 quadros, incluindo entrada no Tap. PARs e MOVEs idênticos. Em Tidal, ondas em oposição podem reduzir momentaneamente a modulação no meio da entrada de 0,7 s, sem apagar o painel. Testes de curvas, Tap, simulação, paletas, leitura de espelho, auditoria XSD, pacote e 80 memórias aprovados.
- QLC+ 5.2.2 isolado com Art-Net local. 924 quadros na troca das nove paletas, retorno exato a Original. Retorno ao Culto com 28 dimmers estáveis em 132 quadros completos. Uma leitura intermediária divergente em 50 no monitor. Sem travamento neste ensaio. Sem saída física.

## Evolução artística · Etapa 05 — 13/12/2026

- Refinadas as trajetórias dos quatro MOVEs nas dez ressonâncias. Desenhos e roteiro presencial em ressonancia/README.md. Supernova passa de 24% para 50% de defasagem entre pares. A pausa dos internos começa após a volta à Frente do Altar. Preservada a seção extra dos externos. Na simulação de 3.000 quadros por estado, os quatro feixes da Supernova passaram de 303 quadros simultaneamente apagados para zero. Garantia restrita à coreografia em regime, sem trocas, dimmer geral reduzido ou intervenção manual.
- Restrições preservadas. Somente Frente do Altar, Laterais, Laterais Cruzadas e Teto. A memória Teto atual não tem margem vertical. Sem alterações de focos, cores, ópticas, parâmetros de velocidade, controles manuais ou Culto. Motor e pacote atualizados. Guarda de 80 memórias e auditoria XSD aprovadas.
- Aprovados 8.001 pontos de revezamento, 90 pares, 270 interrupções, camadas, Tap e paletas. QLC+ 5.2.2 em Art-Net local com 923 quadros na troca das nove paletas e 132 quadros completos estáveis no retorno ao Culto. Monitor com uma leitura intermediária divergente em 50. Validar presencialmente o desenho, as trajetórias e os tempos mecânicos. Sem teste físico.
- Em Loopback, a primeira bateria conectada registrou 255 versus 0 fora dos eixos na cena 2. O teste agora informa o canal em caso de divergência. Repetição completa aprovada nos quatro pads, três grupos, dez posições e dimmers. Teste adicional validar-rotas-artnet em cópia isolada com 1.102 quadros completos das dez posições sem mudança fora dos eixos e 1.745 quadros em 35 s de Supernova sem apagamento conjunto. Divergência da API não reproduzida na saída.

## Evolução artística · Etapa 06 — 13/12/2026

- Musicalidade nas dez ressonâncias em ressonancia/musicalidade.js. Acentos e respostas com e sem Tap, tensão e resolução, branco dos PARs, resposta contínua dos painéis e temperatura dos COBs. Mantidos dimmer frontal, controles, velocidades, trajetórias dos MOVEs e cenas de Culto. Sem detecção automática de compasso ou áudio. Motor 960 e pacote atualizados.
- A primeira simulação detectou pico de Vortex em 203 em vez de 200. A correção limita o reforço à folga do desenho original. Aprovados 164.480 pontos de composição, 37.500 quadros de Tap, 90 transições, 270 interrupções, 720 trocas de paletas, camadas, guarda das 80 memórias e auditoria XSD com pacote.
- QLC+ 5.2.2 em cópia Art-Net local, teste --batidas. Supernova a 120 BPM com média de 2.001 ms entre acentos, Voltage a 150 BPM com média de 393 ms (345 a 443 ms). Não mede USB nem resposta física. Conferir na igreja o peso das respostas, rostos e sincronismo com a banda. Etapa 07 pendente.

## Evolução artística · Etapa 07 — 13/12/2026

- Balanceamento de Supernova, Voltage, Prisma e Vortex. Médias do dimmer dos COBs de 97, 96, 108 e 106 na etapa 06 para 87, 86, 100 e 100 na final. Curva de branco dos PARs nas oito paletas sem corte fixo em 220. Original preservado. Apresentação de oito páginas em ressonancia/resultados.pdf.
- Comparação reproduzível com 26a3f7a em verificacao/comparar-artistica.cjs. Na Supernova, 294 quadros com os quatro feixes apagados na referência contra zero na final em 3.000 amostras de cada motor. Os 303 quadros da etapa 05 eram relativos à etapa 04. Testes de curvas, camadas, paletas, Tap, musicalidade, simulação, leitura de espelho, XSD, pacote e guarda de 80 memórias aprovados.
- QLC+ 5.2.2 isolado em Art-Net local. Supernova a 120 BPM com média de 1.998 ms e Voltage a 150 BPM com 400 ms. Executar rotas após Parar provocou divergência de 105 para 106 no canal 1. Ensaio separado confirmou saída gradual da luz de serviço de 105 a 255 sem recuo. Em abertura limpa, teste de rotas passou nos 1.102 quadros das dez posições e em 1.750 quadros de Supernova sem apagamento conjunto. Sem saída USB. Validação presencial pendente.

## Palco virtual · 13/12/2026

- Prévia independente em QLC Data/ressonancia/simulacao/index.html com motor de composição e memórias da versão 61153d6. Sem acesso ao QLC+, sem saída DMX. A geometria do palco, os fachos, o prisma, o brilho e a mistura visível são aproximações. A prévia não acompanha edições futuras do QXW automaticamente.
- Capturas da web com Tidal e Presença em Chromium 390 e 1180 px, aplicação conectada a uma cópia Art-Net local. A imagem do console nativo vem de wiki/imagens/paletas/desktop.png. Simulação conferida em sete larguras, de 320 a 1440 px. Nenhuma alteração na mesa operacional.

## 13/12/2026 — direção de luz em Culto e Movimentos

- Seis degradês na fileira de 16 PARs, painéis contínuos em Louvor e cinco misturas de COB além do neutro de Pregação. Funções 192–197 sinalizam a curva cromática pela função 992, atributo 3. A função 960 parte do quadro composto, sem trocar o fade nativo de brilho e foco de 700 ms ou a devolução das ressonâncias. Tempos em wiki/05-operacao-culto.md.
- Função 643 executa Leque, Onda, Órbita e Cruzado (1040–1043) a partir de Frente do Altar e Laterais Cruzadas. O intervalo de oscilação é ajustado junto aos extremos. Pedidos 30–33 no banco interno 41, exclusão de comandos rápidos e parada na última posição. Óptica 1044/1045 por pares, sem pisca. Controles 2720–2726 nas duas interfaces. Nenhuma alteração no patch ou nas memórias.
- Ensaios em cópias isoladas do QLC+ 5.2.2. Art-Net local com 56 trocas de Culto (5.483 quadros), interrupções, retorno manual, trajetórias, óptica e brilho apagado. Loopback com Pan/Tilt e dois clientes web, seis páginas em cinco dimensões. O teste de troca rápida web foi repetido com sucesso após corrigir a liberação dos botões. Simulações de movimentos, curvas, tap, ressonâncias, paletas, camadas, musicalidade e espelho aprovadas. Guarda, auditoria XSD e pacote aprovados.
- Pendente ensaio presencial sem público, com brilho reduzido. Conferir percurso de entrada e excursão dos quatro feixes, recorte dos gobos e tom de pele sob os COBs antes de usar no culto.

## 14/12/2026 — variações de movimento nas dez ressonâncias

- A função 960 mescla as trajetórias anteriores com Leque, Onda, Órbita e Cruzado no relógio dos MOVEs. Cada bloco de oito ondas preserva duas originais. O Tap, as velocidades e as amplitudes máximas foram mantidos. A função 643 e as memórias manuais não mudaram. Os únicos focos usados pelas ressonâncias continuam sendo Frente do Altar, Laterais, Laterais Cruzadas e Teto.
- Supernova, Voltage, Prisma e Aurora alternam o desenho original e os gobos nos pares externos e internos nas visitas ao segundo foco. Prisma fixo 64 ou giro 128, foco 127, trocas durante o fechamento existente. O simulador HTML e o pacote de operação foram atualizados.
- Em software, validar-formacoes.cjs conferiu 480 mil amostras individuais, 90 trocas e 90 interrupções. Passaram as simulações de curvas, Tap, paletas, camadas, musicalidade, espelho, aleatório e ressonâncias. Prévia HTML verificada em Chromium com largura de 390 px. Guarda da calibração, fonte embarcada e auditoria do pacote aprovadas.
- QLC+ 5.2.2 isolado com Art-Net local confirmou os cinco quadros finais de cada um dos dez focos após 2,2 s e 3.597 quadros de Supernova sem apagamento simultâneo ou troca óptica com feixe aberto. Passaram os controles, interrupções e a volta para Louvor. As duas primeiras leituras pontuais de Pan no Loopback divergiram após 1,4 s em focos diferentes (8 e 4). A repetição instrumentada passou nos dez focos na primeira amostra de cada um, sem precisar de novas leituras. A causa da divergência intermitente não foi confirmada.
- Antes de operar com público, conferir com brilho reduzido a direção dos fachos, a estabilização das rodas e o recorte dos gobos no templo. Ensaio físico pendente.

## Paletas com maior separação de tons

- Oito paletas recoloridas no motor 960 e no simulador. Original mantém o quadro nativo. Onda cromática no relógio da luz, branco dos PARs restrito às cristas por estado, painéis coloridos entre acentos e fundo colorido contínuo em Eden, Nebula e Glory. Sem alteração de COBs, MOVEs, focos, Culto ou patch.
- Comparação de comandos CH5 nos 16 PARs, oito paletas e dez estados em 160 amostras por combinação, com passo de 0,67 no relógio interno e sem Tap. Média arredondada de 100 para 19 DMX, com pico de 230 em Supernova. Medição digital, sem equivalência fotométrica.
- Passaram simulações de paletas, Tap, curvas, formações, camadas e estados, 90 seleções no simulador móvel e catálogo em três larguras. QLC+ 5.2.2 em Art-Net local com 918 quadros em Supernova estática e retorno exato a Original. Guarda, motor e pacote conferidos. Pendente conferir saturação e impacto do branco no templo.

## Prévia das paletas na interface web

O seletor de Ressonância mostra cinco tons dos PARs por opção, calculados pelo gerador do catálogo. Original acompanha a composição nativa. Abrir e fechar a lista não envia seleção. O indicador acompanha o monitor 2719 da mesa. Reinstalar os arquivos web e recarregar operadores.html. Testado em cópia isolada do QLC+ com dois clientes Chromium, seis dimensões, nove opções, Tap ativo e reconexão. Capturas atualizadas na wiki.

### Fundos das ressonâncias após o revert 9f51441

Oito SVGs renovados, com Eden e Pulse preservados. Desktop e web compartilham as artes via pacote de operação e CSS incorporado. Prévia dos cartões conferida no Chromium em 390 px. Pendente conferir a renderização nativa no QLC+.

### MOVEs e Open TX 30 Hz — base b98ff8e

Roteador 643 usa a amostra intermediária também nos focos e no aleatório. Motor 960 conserva a saída diferencial e separa fase local da viagem protegida. Ver QLC Data/ressonancia/ensaio-eixos.md para resultados, limites e validação pendente na SL1000.

### Direção artística ao vivo
Dez estados com desenho espacial de cor e relógios distintos para luz e movimento. Ver QLC Data/ressonancia/README.md para os resultados e o ensaio presencial pendente. A referência inclui as otimizações locais dos eixos.

### Operação de ressonâncias, branco e pares de cores
O painel usa PARAR EFEITOS (377) para devolver o controle à cena estática. A função 965 permanece interna. A barra 2550 ajusta apenas o branco dos painéis. MOVIMENTOS oferece quatro combinações adicionais com CH8 confirmado, nas pontas e no centro. Ensaio em QLC+ isolado, pendente validação física.

## Manutenção do motor e diagnóstico de operação

- Função 960 dividida por responsabilidade. Configuração compartilhada em ressonancia/config.js. A lista de fontes serve ao gerador e à auditoria. O QXW continua autônomo.
- Reservados os índices 6–11 do fixture 42 no Loopback, universo 3 canais 207–212 da API. Ordem de publicação por janela de cerca de 1 s — ciclos/s, maior intervalo, cálculo máximo, ciclos acima de 80 ms, leituras instáveis e sequência 1–127 com bit alto para blackout. Sem mudança de patch ou USB.
- gerar-projeto.py verifica por padrão e aplica com --aplicar. Diagnóstico web opcional em /diagnostico.html, com histórico local exportável. Para reverter, restaurar fontes, QXW, simulador e pacote da mesma revisão e reinstalar o painel correspondente.
- Comparação de 1.100 quadros das dez ressonâncias com atrasos e devolução sem diferenças na composição, incluindo eixos. Teste de leitura web em QLC+ 5.2.2 isolado. Pendente validar na mesa durante ensaio e comparar incidentes com o Monitor DMX.

## Orientação e modelos 3D — 19/12/2026

- Quatro montagens virtuais giradas para Z crescente, lado dos COBs e estrobos. A matriz Qt3D em Pan 170 / Tilt 72 passou de Z −0,848129 para +0,848129. Zero 170/127 vertical preservado. O teste rejeita a orientação anterior.
- Categorias dos perfis de estrobo e névoa alteradas para Strobe e Hazer. Guarda restaura apenas a categoria antiga em memória para conferir o hash histórico e auditoria exige as novas categorias. Canais, cenas, posições físicas e USB intactos. Pacote regenerado. Pendente conferência visual no QLC+ da mesa, sem medidas físicas do espaço ou aparelhos.

## Revisão artística após os dez vídeos — base fa139e8

- Alteração do QXW limitada à função 960. Mantidos Monitor, ordem física informada, memórias, roteador, relógios, saídas e interface. Referências permitidas nas ressonâncias continuam Laterais Cruzadas, Laterais, Teto e Frente do Altar. A abertura de Glory usa Pan, pois Teto está no limite de Tilt.
- Novos desenhos relativos, defasagens e camadas de branco. Oito paletas com receitas e distribuição espacial próprias. Painel web, catálogo, CSV, simulador e pacote atualizados. A comparação em verificacao/contraste-paletas.cjs usa os 16 PARs, 64 instantes por estado espaçados 320 ms no relógio normal, todos os 28 pares. Diferença absoluta média RGB por canal de 85,33 para 99,77, menor média de 48,07 para 63,30. Sem inferência fotométrica.
- Simulações JS do QXW passaram em simular-ressonancias, validar-paletas, validar-tap e medir-eixos. Chromium em 390 px percorreu os dez estados com Original e oito paletas. No ensaio comparar no mesmo enquadramento com velocidade Normal, começar em baixa intensidade e conferir trajetórias sem público. Validar cruzamentos e abertura antes de elevar o brilho, principalmente com o eixo X reorganizado pelo operador.
- Auditoria de pacote chegou à guarda final, reprovada também antes desta revisão. Loopback salvo com 268 em vez de 248 e saída USB None no arquivo recebido. Não substituir a configuração em uso na igreja sem conferir essas saídas. Sem teste físico.

## Retirada da Cantata

Após o evento, restaurada a configuração de 818fa5b com oito cenas em Culto e Onda disponível em Movimentos. Blind permanece removido.

## Segunda coleção de ressonâncias · base 659d65d

- As dez propostas do simulador IEVVA-20 foram integradas à função 960. Rupture, Ignition, Echo, Kaleido, Pendulum, Gravity, Rain, Horizon, Ember e Sanctum aparecem junto das dez originais. Fonte em `QLC Data/ressonancia/colecao.js`. Mesa, web, simulação e pacote de operação atualizados juntos. Ao instalar, atualizar o QXW e a web na mesma ocasião, pois a codificação do estado mudou.
- A foto orientou a distribuição dos 16 PARs em uma linha, quatro setores e dois pares de MOVEs em torno do telão. As novas trajetórias usam apenas Frente do Altar e Teto, com margens individuais. Painéis em cor contínua e acentos por intensidade, sem disparar o canal de estrobo. Patch, saídas, memórias e roteador preservados. As chamadas 1060–1069 usam o mesmo relógio e os indicadores reaproveitam canais internos livres.
- Testes sem saída física no QLC+ 5.2.2 com cópia isolada, dez novos estados, controles, Pan relativo e dois navegadores. Em simulação passaram 380 transições direcionais, 1.140 interrupções e 900 combinações de estado, velocidade e paleta. Comparação pontual com a base confirmou 2.000 quadros idênticos das dez originais em Original.
- A auditoria integral segue bloqueada pelo Loopback já salvo com 268 canais. A guarda antiga espera 248 e os indicadores chegam ao canal 268. Não reduzir o universo. A saída USB está em None no arquivo recebido. Conferir o roteamento no PC da igreja, recarregar o painel web e ensaiar sem público em baixa intensidade. Conferir telão, rostos, plateia, cruzamentos e conforto das pulsações. A foto não estabelece medidas nem certifica trajetórias.

## Ensaio com dez botões de ressonância

- Retirados da mesa e da web os dez botões originais e os indicadores correspondentes. A grade tem duas colunas de cinco opções, de Rupture a Sanctum. As vinte coreografias permanecem no motor e na prévia independente. Nenhuma mudança nas funções, memórias ou saídas durante a troca de grade.
- Para restaurar a interface completa, fechar o QLC+, executar `python ressonancia/botoes.py todas` e `python gerar-pacote-operacao.py` em QLC Data. Para ensaio, usar `novas`. A web atualizada segue a grade do QXW. A restauração reproduziu o QXW anterior de vinte botões byte a byte.
- QLC+ isolado aprovou Pan relativo, as dez opções e seus indicadores. Web aprovada em seis tamanhos, com dois clientes, Tap, paletas, reconexão e parada. A auditoria de pacote chegou à mesma divergência prévia de Loopback antes documentada. Sem saída física.

## Prévia das dez novas ressonâncias

O HTML independente em `QLC Data/ressonancia/simulacao/index.html` abre pausado na segunda coleção. Sequência opcional de 10 segundos por estado, troca manual e comparação com a primeira coleção pela mesma posição da grade. O relógio da sequência existe apenas na prévia. Desenho frontal ilustrativo com telão central, 16 PARs, quatro COBs, quatro painéis e dois pares laterais de MOVEs. Testado em Chromium de 320 a 1920 px sem saída DMX.

## Intensidade / Todos 100% · liberação dos dimmers

Reproduzido em QLC+ 5.2.2 isolado. Após 2290, sliders em 80 e saída 255 nos quatro grupos. O Loopback só alcança a página nativa aberta. Os scripts 881–887 aguardavam indefinidamente confirmações e 882/883 mantinham valores HTP de 255 no espelho. Agora são pulsos finitos. O botão 880 repõe os dois gerais e sinaliza pelo atributo 1 do EFX interno 992. O motor 960 libera o máximo por aparelho quando o dimmer de base muda. O roteador dos MOVEs encerra a espera após uma tentativa. A web envia os níveis diretamente. No desktop, barras de abas fechadas podem manter a posição anterior até o próximo ajuste.

Passaram --intensidade (repetição, quatro grupos, navegação e geral), Pan relativo em Loopback, redução pelo navegador até DMX 1, simular-ressonancias, validar-tap e validar-paletas. Pacote regenerado. Auditoria continua parando na mesma divergência prévia de Loopback 268/248. Sem teste físico. Instalar QXW e painel web juntos.
