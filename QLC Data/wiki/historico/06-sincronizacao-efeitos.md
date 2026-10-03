> **Registro histórico.** Esta console foi substituída. Para operar o projeto atual, consulte [Console reconstruída](11-console-nativa.md). Não aplique os scripts de migração antigos.

> **Revisão atual:** consulte [10-operacao-revisada.md](10-operacao-revisada.md). As instruções antigas de exclusividade, paletas, tempos e efeitos que trocam cores foram substituídas. A calibração física dos focos continua necessária.

# Sincronização dos moves e efeitos de piscar

[Início](../../README.md) · [Controles detalhados](02-operacao.md) · [Operação do culto](05-operacao-culto.md)

Abra **Virtual Console → MOVIMENTO** para sincronização, ou **EFEITOS E PALETAS** para piscar. A centralização foi acrescentada no [upgrade da console](08-console-avancada.md).

![Controles detalhados](../painel.png)

## Sincronizar Pan e Tilt

Escolha o modo e mova o pad mestre indicado. Os seguidores acompanham o comando enquanto o botão estiver ativo.

| Botão | Pad mestre | Como os outros moves acompanham |
| --- | --- | --- |
| MOVE 1 ↔ MOVE 4 | MOVE 01 | Move 4: Pan espelhado, Tilt igual ao Move 1 |
| MOVE 2 ↔ MOVE 3 | MOVE 02 | Move 3: Pan espelhado, Tilt igual ao Move 2 |
| MOVES 1/2 ↔ 3/4 | MOVE 01 | Move 2: Pan e Tilt iguais ao Move 1; Moves 3/4: Pan espelhado e Tilt igual ao Move 1 |

**Pan espelhado em 16 bits:** valor = canal grosso × 256 + canal fino. O seguidor recebe 65535 − valor do mestre. Por exemplo, 16384 vira 49151. O Tilt repete os dois bytes. A simetria física depende da orientação e calibração dos aparelhos.

### Regras de operação

- Os dois primeiros pares podem ficar ativos juntos, usando dois mestres independentes.
- O terceiro modo desliga os dois pares e passa a usar apenas Move 1 como mestre.
- Ativar um dos pares desliga o modo com quatro moves.
- Clique novamente no botão ativo para desligar aquele modo, ou use **VOLTAR AO CONTROLE INDIVIDUAL** para desligar todos.
- Durante a sincronização, use o pad mestre. Comandos nos pads dos seguidores competem com o script, que volta a impor o valor sincronizado.
- A atualização ocorre aproximadamente a cada 40 ms. Isso é a frequência do comando em software, não a velocidade mecânica do aparelho.
- Os cursores dos seguidores continuam mostrando seus valores individuais anteriores; não são movidos pelo script.
- Ao desligar a sincronização, os pads individuais reassumem seus últimos valores. Isso pode mudar a posição solicitada. Prepare esses valores antes de liberar o grupo.
- Cor e intensidade são independentes. Selecionar um momento do culto mantém a sincronização ativa.
- **PARAR CENAS** encerra também os scripts de sincronização. **BLACKOUT** apaga a luz e mantém a sincronização.

Os quatro moves usam MOV 230W / 16 CH: Pan nos canais 9/10 e Tilt nos 11/12. A direção física, os limites e a montagem precisam de teste.

## Efeitos de piscar

| Botão | Comportamento | Acesos | Intervalo apagado |
| --- | --- | --- | --- |
| PAR SUAVE | Dois PAR por vez em branco, com subida/descida de 120 ms | 400–650 ms | 350–700 ms |
| CORES ALEATÓRIAS | Dois a quatro PAR/moves; PAR coloridos, moves em branco | 180–320 ms | 250–500 ms |
| ESTROBOS ALEATÓRIOS | Um ou dois estrobos em branco | 90–160 ms | 450–900 ms |
| FLASH POR GRUPO | Um grupo inteiro por vez: PAR, COB, estrobos ou moves | 250–400 ms | 500–900 ms |

Os padrões e os intervalos são escolhidos durante a execução. Uma repetição consecutiva do mesmo padrão é evitada. O canal Intensidade dos padrões usa aproximadamente 70%, sujeito à intensidade geral; o brilho físico ainda não foi avaliado.

### Usar e interromper

1. Clique em um efeito. Ele substitui a cena de luz anterior.
2. Use **INTENSIDADE GERAL** para ajustar o nível.
3. Clique em outro efeito para trocar; só um fica ativo por vez.
4. Use **PARAR PISCAR · LUZES APAGADAS** para interromper e deixar as luzes apagadas.
5. Para voltar à operação, selecione um momento em OPERAÇÃO DO CULTO ou uma cor em CONTROLES DETALHADOS.

Selecionar uma cena manual encerra o efeito e acende apenas o grupo escolhido. Selecionar um momento do culto restaura os quatro grupos. A cena anterior não é retomada automaticamente ao parar um efeito.

Na entrada do efeito, a cena anterior pode terminar sua descida conforme o tempo de transição. Esses efeitos possuem seus próprios tempos; os controles TRANSIÇÃO e SEQUÊNCIA não os alteram.

Os efeitos controlam intensidade e canais ópticos conforme cada perfil, sem alterar Pan/Tilt ou acionar fumaça/reset. COB pisca em branco neutro e moves em branco. Um efeito pode coexistir com a sincronização dos moves.

Os flashes são produzidos alternando intensidade no software. O controle físico de frequência do estrobo ainda depende da tabela DMX real. Valide estes efeitos no ensaio com os aparelhos antes de definir seu uso durante o culto.

## Referências oficiais

- [Script Editor e Engine API](https://docs.qlcplus.org/v5/function-manager/script-editor)
- [XY Pad](https://docs.qlcplus.org/v5/virtual-console/xy-pad)
