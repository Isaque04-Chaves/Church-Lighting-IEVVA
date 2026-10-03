> **Registro histórico.** Esta console foi substituída. Para operar o projeto atual, consulte [Console reconstruída](11-console-nativa.md). Não aplique os scripts de migração antigos.

# Operação revisada: cenas, PARs independentes e ritmo sobre a cena

Atualizado em 03/10/2026. Este guia prevalece sobre as instruções das versões anteriores da console.

**Correção dos níveis travados:** os destinos dos controles de intensidade agora são scripts persistentes, sem saída DMX. Antes eram cenas vazias; ao terminarem imediatamente, o QLC+ zerava o slider associado. O carregamento resolve o destino antes de aplicar o valor inicial de 100%. “Parar tudo” encerra iluminação e movimento, preservando esses controles internos para que continuem editáveis. O teste anterior não reproduzia esse ciclo de vida da interface; foram acrescentadas verificações específicas dessa condição.

## Reabrir e testar

Feche o QLC+ **sem salvar a cópia antiga em memória por cima do projeto atualizado**. Abra novamente `infraestrutura-24-aparelhos-centralizado.qxw`. Reiniciar também libera controles manuais temporários do editor/mesa DMX, que podem manter um canal aceso e impedir a etapa apagada de um ritmo.

1. Entre na operação da **Virtual Console**, mantenha o geral acima de zero e Blackout desligado.
2. Em **PAR INDIVIDUAIS**, acenda o PAR 01 em vermelho e o PAR 02 em azul. Ambos devem permanecer acesos, com suas próprias cores. Apague o PAR 01: somente ele deve apagar.
3. Em **OPERAÇÃO DO CULTO**, escolha **Louvor**. A escolha aplica a cena aos 22 aparelhos de luz, preservando a posição dos moves.
4. Em **RITMOS E PISCAS**, escolha **PAR → Pisca lento**. Os PARs devem piscar com as cores de Louvor; COBs, estrobos e moves continuam estáticos.
5. Clique em **PARAR RITMO / MANTER CENA**. As intensidades voltam à cena atual, respeitando os controles de nível.
6. Teste **PAR → Alternado**: com A001 e B011, os dois PAR devem alternar. Suas cores continuam iguais às da cena escolhida.

Os botões de cena e de ritmo são comandos de seleção. Não precisam permanecer acesos no console. Para encerrar o ritmo, use o botão explícito **PARAR RITMO**; apertar o mesmo padrão novamente reinicia a seleção.

## Como os controles convivem

| Ação | Resultado |
| --- | --- |
| Escolher uma cena de culto | Substitui a iluminação de todos os aparelhos de luz |
| Escolher cor em um PAR individual | Substitui somente aquele PAR; os outros preservam sua iluminação |
| Apagar um PAR individual | Apaga somente aquele PAR |
| Escolher cor de um grupo | Substitui somente aquele grupo |
| Ajustar NÍVEL de um PAR | Escala apenas o brilho daquele PAR |
| Ajustar NÍVEL de grupo | Escala apenas o brilho daquele grupo |
| Escolher ritmo de um grupo | Varia apenas o dimmer do grupo selecionado, mantendo a cena e suas cores |
| Escolher ritmo TODOS | Varia os 22 aparelhos de luz; fumaça não participa |
| Trocar a cena durante um ritmo | O ritmo segue sobre a nova cena |
| PARAR RITMO | Retoma brilho estático da cena atual |
| PARAR TUDO | Interrompe iluminação, foco/sincronização e ritmo; outra cena pode ser escolhida em seguida |
| BLACKOUT | Bloqueia a saída de luz sem substituir a cena escolhida |

Um aparelho apagado na cena continua apagado durante o ritmo. O ritmo não acende um grupo que estava desligado. Os canais de posição, cor, reset, programas automáticos e fumaça não são escritos pelo motor de ritmo.

## O que valeu a pena manter

Seis páginas: **OPERAÇÃO DO CULTO**, **GRUPOS DE LUZ**, **PAR INDIVIDUAIS**, **MOVIMENTO**, **FOCOS DOS MOVES** e **RITMOS E PISCAS**.

Mantidas as oito escolhas do culto, cores manuais, dez PAR independentes, controles de nível, quatro pads, sincronização, centralização, seis focos calibráveis e seis padrões em cada um dos cinco alvos de ritmo. Os focos ainda precisam da calibração física após instalar os moves; as cenas editáveis continuam com IDs 440, 442, 444, 446, 448 e 450.

Removidos os efeitos aleatórios que substituíam as cores, as sequências automáticas de cores, as paletas redundantes, os seis botões redundantes de intensidade branca dos moves e os controles antigos de tempo que não se aplicavam à nova operação. A página **EFEITOS E PALETAS** foi retirada.

Removidos **1.074 botões ocultos** e os quadros de exclusividade usados para cancelar funções. A exclusão agora é explícita por aparelho. Uma seleção rápida mais recente tem prioridade sobre uma seleção anterior que ainda estava sendo processada.

O arquivo tem **416 funções**, contra 452 antes da revisão. Parte delas é infraestrutura interna, identificada por `INTERNO |`: guarda cor, dimmer e nível separadamente. Não precisa ser operada diretamente. Os 30 seletores de ritmo usam **um único motor**, em vez de centenas de passos que repetiam estados completos da iluminação.

## Ritmos

Pisca lento, pisca rápido, pulso suave, alternado, duplo flash e varredura. A linha determina o grupo afetado. Só há um padrão de ritmo por vez. Os grupos fora do alvo continuam na cena escolhida.

As cores são conservadas porque o motor ajusta somente a intensidade de uma função que contém **apenas o canal dimmer** de cada aparelho. Os canais RGBW, branco quente/frio e roda de cor permanecem em fontes separadas. Não há captura de cor da saída durante uma etapa escura.

## Verificações e limites

Conferidos XML e `DOCTYPE Workspace`, IDs e referências de funções/controles/sliders, limites DMX, 24 fixtures, ausência de controles ocultos e separação dos 22 dimmers. Patch e saída USB foram preservados durante a revisão.

Os scripts reais passaram por teste de sintaxe e execução com uma simulação de estado da API Engine: PARs independentes, apagar somente um, trocar as oito cenas, 30 ritmos sem alteração de nenhum canal de cor/controle, parar ritmo, níveis, parar tudo e retomar, além de seleções concorrentes. Esses testes **não simulam todos os detalhes do motor de fade/DMX do QLC+ e não substituem medir a saída real**.

A captura da interface do QLC+ falhou com timeout nesta sessão. Portanto a abertura desta revisão, a aparência das páginas e a resposta física dos aparelhos ainda precisam ser confirmadas no aplicativo. Se a luz não apagar no ritmo, confira controles manuais no editor/mesa DMX e níveis/Blackout antes de mudar o projeto.

Arquivos de auditoria: `validar-operacao.py`, `testar-operacao.cjs` e `revisao-operacao-audit.json`. Os scripts de migração/revisão são registros de alterações únicas; não devem ser executados novamente durante a operação.

Para conferir esta correção no equipamento: reinicie o QLC+ sem salvar a cópia antiga, abra o projeto, escolha **Luz branca**, mova **NÍVEL** de um grupo de 100% para 20% e de volta a 100%. O controle deve permanecer no valor escolhido; **Parar tudo** não deve derrubá-lo para zero. A lógica passou novamente nos testes, incluindo níveis de 0–100%, persistência dos destinos e retomada após parar. A confirmação no QLC+ real continua pendente.

A causa foi conferida no código da versão instalada, QLC+ 5.2.2: [`VCSlider::slotControlledFunctionStopped`](https://github.com/mcallegari/qlcplus/blob/QLC%2B_5.2.2/qmlui/virtualconsole/vcslider.cpp) zera o controle de intensidade quando sua função termina.

Referências oficiais: [API Engine](https://docs.qlcplus.org/v5/function-manager/script-editor), [editor de cenas](https://docs.qlcplus.org/v5/function-manager/scene-editor), [controle de slider](https://docs.qlcplus.org/v5/virtual-console/slider).
