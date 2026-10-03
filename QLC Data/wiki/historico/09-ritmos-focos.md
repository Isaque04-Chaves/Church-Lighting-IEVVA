> **Registro histórico.** Esta console foi substituída. Para operar o projeto atual, consulte [Console reconstruída](11-console-nativa.md). Não aplique os scripts de migração antigos.

> **Revisão atual:** consulte [10-operacao-revisada.md](10-operacao-revisada.md). As instruções antigas de exclusividade, paletas, tempos e efeitos que trocam cores foram substituídas. A calibração física dos focos continua necessária.

# Ritmos e focos dos moves

Atualizado em 03/10/2026. Alterações no mesmo projeto principal.

## O que foi corrigido

Havia 594 botões ocultos de monitoramento apontando para cenas internas de efeitos e passos de sequências. Como estavam em quadros de seleção exclusiva, iniciar um passo podia desativar o próprio efeito que o iniciou. Esses monitores foram removidos. Os monitores agora acompanham os comandos principais, sem competir com seus passos internos.

Os novos ritmos também param cenas ópticas anteriores antes de começar: o QLC+ pode conservar a intensidade mais alta entre fontes concorrentes, impedindo uma etapa apagada de aparecer. A entrada tem uma espera de 800 ms para liberar as cenas anteriores; cenas com fade mais longo podem demorar mais para terminar.

## Como testar agora com os dois PAR

1. Reabra `infraestrutura-24-aparelhos-centralizado.qxw` no QLC+. O arquivo aberto em memória precisa ser recarregado; não salve a cópia antiga por cima da atualização.
2. Entre no modo de operação da Virtual Console. Deixe o geral acima de zero, Blackout desligado e os controles de nível dos PAR acima de zero.
3. Abra **RITMOS E PISCAS** e escolha, na linha **PAR**, **Pisca lento**. Os dois devem alternar azul e apagado.
4. Escolha **Alternado**. Com endereços A001 e B011, um acende enquanto o outro apaga.
5. Escolha **Pulso suave**: a intensidade deve subir e descer ao longo de aproximadamente dois segundos por ciclo.
6. Clique novamente no ritmo para parar. Escolha uma cena de culto ou uma cor manual para voltar à iluminação estática.

A tela contém 30 ritmos: seis em cada linha PAR, COB, ESTROBOS, MOVES e TODOS. Só um ritmo desta página toca por vez. As linhas individuais apagam os outros grupos de iluminação durante o efeito. Fumaça não participa.

| Padrão | Comportamento |
| --- | --- |
| Pisca lento | 650 ms aceso / 650 ms apagado |
| Pisca rápido | 180 ms aceso / 300 ms apagado |
| Pulso suave | Subida de 900 ms e descida de 900 ms; passos de 1 s |
| Alternado | Índices ímpares e pares alternam a cada 450 ms |
| Duplo flash | Dois flashes de 120 ms, com pausa final de 1 s |
| Varredura | Um aparelho por vez, 200 ms por passo |

PAR azul, COB quente, estrobos e moves brancos. A intensidade acesa é 210/255. Os efeitos usam dimmer pelo software, sem depender de faixas desconhecidas de strobe interno. Não alteram Pan/Tilt dos moves, reset ou fumaça. Os efeitos antigos continuam na página **EFEITOS E PALETAS**, com o conflito de monitoramento corrigido.

## Focos: preparar depois da instalação

Na página **FOCOS DOS MOVES** há seis botões: Ministro, Igreja / plateia, Músicos, Púlpito, Centro do altar e Laterais do altar. Como os moves ainda não estão instalados, as cenas começam vazias: **não enviam uma direção inventada**. Os rótulos “CALIBRAR” devem ser removidos somente após ajustar e testar cada destino.

Cada cena deve guardar uma posição diferente para cada um dos quatro aparelhos. O valor que aponta um move ao ministro normalmente não aponta os outros ao mesmo lugar, pois cada um tem instalação e orientação próprias.

1. Instale os quatro moves nas posições finais e confira o modo de 16 canais e os endereços 201, 217, 233 e 249.
2. Pare sincronização e centralização. Acenda uma cena branca dos moves em baixa intensidade para visualizar o feixe.
3. Em **Fixtures and Functions / Aparelhos e funções**, procure a cena **CALIBRAR FOCO | Ministro** e abra seu editor.
4. Adicione os quatro moves à cena. Ajuste e inclua somente os canais de posição: Pan grosso/fino e Tilt grosso/fino. No aparelho são os canais 9, 10, 11 e 12; internamente os índices são 8, 9, 10 e 11.
5. Ajuste um aparelho por vez para o mesmo alvo físico. Não inclua intensidade, cor, shutter, lâmpada/reset ou canais sem documentação nesta cena de posição.
6. Teste o botão na Virtual Console. A cena tem transição de dois segundos. Salve o projeto e repita para os outros cinco destinos.
7. Retire “CALIBRAR” do botão quando aquele destino estiver aprovado.

| Destino | ID da cena editável | ID do comando do botão |
| --- | --- | --- |
| Ministro | 440 | 441 |
| Igreja / plateia | 442 | 443 |
| Músicos | 444 | 445 |
| Púlpito | 446 | 447 |
| Centro do altar | 448 | 449 |
| Laterais do altar | 450 | 451 |

Os comandos de foco interrompem sincronização e centralização antes de chamar a cena. Trocar de foco libera o anterior. Ativar sincronização ou centralização libera o foco. Para voltar aos pads, desative o foco primeiro; a posição gráfica do pad pode não refletir a última cena e o primeiro toque pode provocar uma mudança.

## Validação realizada e pendente

Validado no arquivo: referências de funções, IDs de funções, isolamento dos passos internos, ciclos com estados aceso/apagado, ausência de Pan/Tilt/reset/fumaça nos ritmos, patch e saída USB preservados. O projeto passou de 276 para 452 funções e de cinco para sete páginas. A resposta física dos equipamentos e a aparência das novas páginas no aplicativo ainda precisam ser confirmadas; não foram medidas nesta alteração.

Referências: [sequências no QLC+](https://docs.qlcplus.org/v5/function-manager/chaser-editor), [API de scripts](https://docs.qlcplus.org/v5/function-manager/script-editor), [editor de cenas](https://docs.qlcplus.org/v5/function-manager/scene-editor).

## Correção da abertura do arquivo

O gravador da atualização havia removido `<!DOCTYPE Workspace>`, exigido pelo leitor do QLC+. A declaração foi restaurada e o script de gravação corrigido para preservá-la. XML, DOCTYPE, 452 funções e 24 aparelhos foram conferidos após a correção.
