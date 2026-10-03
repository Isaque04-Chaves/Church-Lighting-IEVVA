# Console reconstruída — guia de operação

[Início](../../README.md) · [Projeto](../../infraestrutura-24-aparelhos-centralizado.qxw) · [Mapa DMX](03-equipamentos-dmx.md)

Atualizado em 03/10/2026. Este é o guia vigente. As instruções antigas sobre marcadores de nível, sincronização automática, seis páginas e scripts persistentes de intensidade foram substituídas.

## Por que foi reconstruída

A solução anterior dependia de funções intermediárias para representar o nível dos controles. A nova usa faders nativos de canal, submasters nativos por grupo e cenas de cor separadas da intensidade. Os efeitos usam máscaras nativas: 255 deixa passar o nível definido pelo operador; zero apaga temporariamente; valores intermediários produzem pulsos. Ao parar o efeito, a máscara é removida.

Os scripts restantes apenas selecionam cenas, trocam o ritmo ativo ou liberam posições. Não calculam continuamente intensidades. Nos PARs, a exclusividade de cores existe apenas dentro do cartão daquele aparelho.

## Abrir a versão correta

1. Feche o QLC+ antigo. Se ele perguntar sobre salvar alterações da sessão anterior, não grave aquela cópia por cima do projeto reconstruído.
2. Abra `QLC Data/infraestrutura-24-aparelhos-centralizado.qxw`.
3. Entre na **Virtual Console** e no **modo de operação** (ícone de cadeado, se estiver em edição).
4. Verifique **BLACKOUT desligado** e **GERAL em 100%** na página CULTO.
5. Escolha **LOUVOR**. As luzes iniciam nas cores da cena, com os níveis dos controles individuais.

Os nomes de abas precisam ser CULTO, PAR LED, OUTRAS LUZES e MOVIMENTO. Se aparecerem seis abas ou os nomes antigos, outro arquivo ou a sessão antiga continua aberto.

## CULTO

| Cena | Intenção inicial |
| --- | --- |
| RECEPCAO | Acolhida em tons quentes, COBs suaves |
| LOUVOR | PARs alternando azul/roxo; frente quente; estrobos azuis suaves; moves brancos |
| PREGACAO | COBs quentes; PARs discretos; estrobos e moves apagados |
| ORACAO | Roxo discreto e frente quente suave |
| AVISOS | Frente clara e fundo quente |
| ENCERRAMENTO | Verde/azul nos PARs e frente suave |
| LUZ BRANCA | Luz branca para conferência |
| APAGAR LUZES | Apaga emissores, fecha shutters e encerra ritmos |

São pontos iniciais de operação, não uma medição da iluminação do templo. Ajuste os faders depois de observar os aparelhos instalados.

Escolher uma cena altera cores e abertura de luz; **preserva os faders e a direção dos moves**. Os botões de cena são comandos e não precisam permanecer destacados. Os botões de ritmo ficam ativos enquanto o efeito roda.

APAGAR LUZES não recolhe os faders: eles mantêm a posição para a próxima cena. BLACKOUT é uma suspensão geral temporária; desligue-o para recuperar a saída. Não use o botão de parada global do programa como substituto de APAGAR LUZES: os faders de canal têm controle próprio.

## PAR LED

Cada cartão corresponde a um equipamento e mostra seu endereço. As oito opções são branco, âmbar, azul, roxo, vermelho, verde, rosa e apagar.

- Acender o PAR 01 não apaga o PAR 02.
- Trocar a cor ou apagar um PAR substitui também a cor que ele recebeu de uma cena de culto.
- Os dez faders inferiores controlam os dimmers individualmente.
- GRUPO PAR reduz ou aumenta o conjunto sem mover os faders individuais.
- Ao escolher outra cena de culto, ela volta a definir as cores de todos os PARs.

Para os dois aparelhos ligados ao PC: PAR A em **001 / 10 canais**, PAR B em **011 / 10 canais**. A ligação em série não obriga cores iguais; endereços distintos permitem controle independente.

## OUTRAS LUZES

Há uma coluna por grupo, com quatro faders individuais e um controle GRUPO.

- COB: QUENTE, NEUTRO, FRIO e APAGAR. O perfil recebido possui emissores quentes/frios, não RGB.
- ESTROBOS: BRANCO, AZUL, ROXO e APAGAR.
- MOVES: BRANCO e APAGAR. Outras posições da roda não foram inventadas; as faixas precisam da tabela correta.

Níveis iniciais: PARs 70%, COBs 80%, estrobos 50%, moves aproximadamente 39%. Os quatro grupos e o geral iniciam em 100%. São pontos de partida; a potência luminosa real depende do aparelho e da instalação.

Se um grupo estiver em zero, aumentar um fader individual não produz luz até subir o grupo. O mesmo vale para GERAL e BLACKOUT.

## Ritmos

Seis padrões estão disponíveis para PAR, COB, estrobos, moves e todos os aparelhos:

| Padrão | Comportamento |
| --- | --- |
| PISCA LENTO | 650 ms aceso / 650 ms apagado |
| PISCA RAPIDO | 180 ms aceso / 300 ms apagado |
| PULSO SUAVE | Ciclo de 1,6 s, com 16 níveis progressivos |
| ALTERNADO | Alterna aparelhos pares/ímpares a cada 450 ms |
| DUPLO FLASH | Dois lampejos curtos e uma pausa |
| VARREDURA | Um aparelho por vez, 200 ms por posição |

A ordem de TODOS é PARs, COBs, estrobos e moves. PARs fisicamente desconectados continuam contando na varredura; com somente dois de dez PARs conectados, há uma pausa enquanto o efeito percorre os demais.

**Um ritmo por vez.** Escolher outro ritmo, mesmo em outro grupo, encerra o anterior. Isso evita sobrepor máscaras e acabar com tudo apagado. PARAR EFEITOS remove o ritmo e recupera exatamente os níveis definidos nos faders. Não troca a cena.

Exemplo: selecione LOUVOR, entre em PAR LED e pressione PISCA LENTO. Apenas os PARs piscam, mantendo azul/roxo. Os demais grupos continuam estáticos. Trocar a cena com o ritmo ligado atualiza as cores e mantém o ritmo. APAGAR LUZES encerra ambos.

Os ritmos usam o dimmer, sem acionar programas automáticos/strobe internos cujas faixas não estão completamente documentadas. Um aparelho que responda lentamente ao DMX pode suavizar os flashes curtos; isso exige observação física.

## MOVIMENTO

1. Pressione **CONTROLE MANUAL / LIBERAR FOCOS** antes de usar os pads. Isso encerra posições fixas que poderiam disputar o Pan/Tilt.
2. Mova o ponto do pad do aparelho desejado. Pan é horizontal; Tilt é vertical. O controle usa os canais grossos e finos de 16 bits.
3. CENTRALIZAR 01–04 atua somente no respectivo move. CENTRALIZAR OS QUATRO envia Pan e Tilt para 32768 de 65535, com transição de 1,5 s.
4. Para voltar aos pads, pressione CONTROLE MANUAL.

**Centralizar não é reset mecânico.** Não foram enviados valores ao canal de lâmpada/reset. Uma posição DMX intermediária também não garante que o feixe aponte fisicamente ao centro do palco.

Os destinos MINISTRO, IGREJA, MUSICOS, PULPITO, CENTRO DO ALTAR e LATERAIS existem como cenas vazias e botões desabilitados. Isso é intencional: os moves ainda não estão instalados nas posições definitivas.

### Calibrar depois da instalação

Para cada destino, posicione os quatro feixes no local e registre Pan/Tilt grosso e fino. No gerenciador de funções, edite a cena correspondente na pasta Calibracao, incluindo somente os canais Pan/Tilt dos quatro moves. Não capture dimmer, roda de cores, shutter ou reset junto da posição. Teste o percurso e só então habilite o quadro dos focos na edição da Virtual Console. Se o posicionamento de algum move mudar, recalibre seus destinos. A calibração também deve ser incorporada ao gerador antes de qualquer regeneração técnica.

## Verificação rápida com os dois PARs

1. PAR 01 vermelho e PAR 02 azul: ambos acesos, cores distintas.
2. Apagar PAR 01: PAR 02 permanece azul.
3. Escolher LOUVOR: azul/roxo.
4. PAR → PISCA LENTO: as duas cores permanecem durante o pisca.
5. PARAR EFEITOS: luz contínua volta com os mesmos níveis.
6. Levar o fader PAR 01 a zero e subir novamente: PAR 02 não muda.
7. APAGAR LUZES: ambos apagam. LOUVOR deve reacendê-los.

## Diagnóstico simples

| Sintoma | Conferência |
| --- | --- |
| Todos apagados | BLACKOUT, GERAL, fader do grupo e seleção de uma cena |
| Um aparelho apagado | Seu fader, sua cor, endereço e modo DMX físico |
| Fader não arrasta | Entrar no modo de operação da Virtual Console; verificar as quatro abas da nova versão |
| Pisca não apaga completamente | Liberar controles manuais na Mesa Simples/editor e reabrir o projeto |
| Pad não move | CONTROLE MANUAL / LIBERAR FOCOS, depois mover o pad |
| Preset de ministro não responde | Ainda desabilitado, aguardando calibração real |
| Nenhuma saída física | Conferir conexão DMX USB no Universo 1; o arquivo preserva a saída SL1000/FT232R configurada |

## Evidência de validação

Os testes carregaram o XML em uma instância instalada do QLC+ 5.2.2 e acionaram botões/faders pela API nativa. As saídas físicas dessa instância estavam removidas. Foram lidos os valores DMX produzidos pelo motor, sem simular sua lógica.

- Os 22 faders responderam de zero a 157/255; os quatro submasters escalaram somente o próprio grupo.
- Oito cenas preservaram níveis; troca manual de cor/apagar de um PAR não contaminou o vizinho nem manteve cor residual.
- Todas as 30 combinações de grupo/padrão variaram o dimmer, preservaram os demais canais e restauraram o estado ao parar.
- Trocar cena durante ritmo funcionou; APAGAR LUZES zerou emissores e fechou shutters.
- Quatro pads, liberação de posição, centralização individual/geral e bytes finos foram verificados.
- O controle geral respondeu a zero e retornou a 100%.
- As quatro páginas foram inspecionadas visualmente na interface Web do próprio QLC+.

Resultados: [bateria principal](../validacao-console-nativa.json) e [movimento/geral](../validacao-movimento-nativo.json). Falta somente a validação física pelo operador, inclusive brilho percebido, resposta a flashes e apontamento no templo.

O plano de equipamentos e a configuração USB foram preservados do arquivo anterior. Não houve nova estimativa de localização física. Os perfis permanecem específicos dos arquivos do pastor e dos manuais recebidos; limitações de documentação continuam registradas em [Fontes reais](07-fontes-infra-real.md).
