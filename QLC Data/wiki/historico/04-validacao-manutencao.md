> **Registro histórico.** Esta console foi substituída. Para operar o projeto atual, consulte [Console reconstruída](11-console-nativa.md). Não aplique os scripts de migração antigos.

# Testes, manutenção e solução de problemas

[Início](../../README.md) · [Operação](02-operacao.md) · [Mapa DMX](03-equipamentos-dmx.md)

## Validação da migração — 03/10/2026

### Upgrade da Virtual Console

- Cinco páginas e **276 funções**: as 172 anteriores mais 90 cenas individuais, oito paletas e seis scripts de posição/liberação.
- Vínculos de botões/Collections/Chasers, IDs únicos, canais relativos e patch sem sobreposição verificados.
- Nenhum widget visível ultrapassa o limite do quadro; plano 2D com fileiras centradas em X = 2,5 m e margens de 0,4 m.
- Dez simulações dos scripts de centralização passaram: cinco comandos × execução/cancelamento. Escritas restritas a Pan/Tilt grosso/fino; nenhum comando de reset mecânico.
- Configuração USB–DMX/FT232R e endereços preservados.
- QLC+ abriu, mas a captura da janela falhou por timeout. A árvore de acessibilidade ficou disponível, sem identificação suficiente para conferir as páginas. **Não houve ensaio físico ou confirmação visual deste upgrade.**

O usuário confirmou anteriormente o controle físico dos dois PAR via SL1000. Isso confirma a ligação e a saída usadas naquele teste; não valida automaticamente as novas cenas e regras de troca.

Veja [Console avançada](08-console-avancada.md) para executar o teste de cores individuais e volta ao grupo. O arquivo de upgrade na Wiki é um registro técnico de execução única; operadores não precisam executá-lo.

- Cinco perfis específicos verificados contra o esquema XML oficial do QLC+.
- 24 aparelhos, 260 canais ocupados, máximo 376, sem sobreposição.
- 172 funções, referências de botões/Collections/Chasers preservadas e limites de canais verificados.
- Cenas migradas conforme capacidades reais: PAR/estrobo RGBW, COB quente/frio e moves com shutter/dimmer.
- Scripts de sincronização remapeados e executados em um simulador da API Engine: 24 cenários passaram, incluindo valores extremos e bytes finos. Isso testa a matemática e o JavaScript; não comprova a execução dentro do QLC+ nem a posição mecânica.
- Não há comandos de fumaça, reset/lâmpada ou CH15/16 nas cenas/scripts.

A captura nativa da janela aberta falhou por timeout nas tentativas de acesso. **A migração atual ainda precisa de conferência visual e ensaio no QLC+**, além do teste físico. Reinicie o programa e abra o mesmo projeto atualizado; não salve a sessão antiga por cima dele.

## Histórico de validação anterior à migração

Versão usada: **QLC+ 5.2.2**, neste computador, com uma instância de teste separada sem saída DMX configurada.

- Carregamento dos 24 aparelhos e dos controles.
- Geometria e textos do painel pela interface web do próprio QLC+, em 1680 × 960.
- Comandos individuais Pan/Tilt e leitura dos valores dos canais DMX internos de cada move.
- Transição de 3 segundos: valor parcial após 1 segundo e valor final após 3 segundos.
- Alteração do intervalo da sequência e leitura de cores em passos consecutivos.
- Troca de cenas, parada e estado do botão blackout.
- Página do culto: troca de momentos, parada da sequência manual anterior e canais de luz em zero ao apagar.
- Ajuste manual de um grupo preservando os demais grupos do momento.
- Sync 1/4 e 2/3: Pan complementar e Tilt igual; dois pares ativos simultaneamente.
- Sync 1/2 × 3/4: Moves 1/2 com Pan igual, Moves 3/4 espelhados, todos com Tilt igual.
- Atualização dos seguidores após mover o pad mestre e retorno ao controle individual.
- Quatro efeitos: padrões diferentes ao longo do tempo, exclusividade entre efeitos e parada.
- Escolher um momento do culto interrompe o piscar e restaura sua cena.
- Perfis XML, referências, canais e endereços sem sobreposição.

Os testes acima se referem ao mapa antigo de 5/7 CH; não comprovam o comportamento após a migração. Não confirmam driver, interface USB–DMX, motores, cores ou fumaça físicos.

## Checklist para receber os equipamentos

- [ ] Registrar modelo completo, revisão, manual e modo DMX de cada tipo.
- [ ] Conferir cada função da tabela do fabricante.
- [ ] Adequar perfis, modos e endereços quando necessário.
- [ ] Reconhecer a SL1000 e validar o driver/saída no QLC+.
- [ ] Testar uma luz com intensidade baixa: Intensidade, R, G, B e W separadamente.
- [ ] Testar um move e confirmar Pan, Tilt e sentidos de movimento.
- [ ] Calibrar limites dos pads e posições conforme a montagem física.
- [ ] Confirmar comandos das máquinas de fumaça antes de adicionar botões.
- [ ] Conectar o restante dos aparelhos e conferir o mapa inteiro.
- [ ] Entregar o guia e fazer um ensaio com uma pessoa da equipe.

## Problemas comuns

| Sintoma | Verificação e ação |
| --- | --- |
| Perfil não encontrado | Copiar os `.qxf` atuais diretamente para a pasta de fixtures do usuário e reiniciar QLC+ |
| Painel antigo | Reabrir o projeto principal; não salvar a sessão antiga por cima do arquivo atualizado |
| Controles no canto ou cortados | Maximizar, recolher painéis de edição e conferir resolução/escala; o layout é fixo em pixels |
| Botão ligado, luz apagada | Verificar blackout, níveis do grupo e geral, saída, endereço e modo do aparelho |
| Pan/Tilt não responde | Confirmar MOV 230W / 16 CH; Pan 9/10 e Tilt 11/12; endereços 201/217/233/249 |
| Cores incorretas | Conferir a ordem real dos canais; nome comercial não garante mapa RGBW |
| Sequência parece não estabilizar | Usar transição menor que a duração de cada passo |
| Feixe se move durante blackout | Blackout corta intensidade; não interrompe posição ou tempo de sequência |

## Manutenção do projeto

Mantenha um `.qxw` principal. Atualize esta Wiki sempre que mudar inventário, canais, endereços ou operação.

A base anterior tinha 172 funções: cenas de grupo, sequências, momentos do culto, sincronização e piscar. O upgrade acrescentou 104 funções, chegando a **276 funções** no projeto atual. As cenas de PAR individuais são exclusivas por cartão; monitores ocultos nas SoloFrames fazem a troca entre grupo, paleta e controle individual. Não remova esses monitores durante edição.

Os botões internos de monitoramento CULTO e MONITOR PISCAR ficam fora da área visível dos quadros, nas coordenadas -1000/-1000 e tamanho 1 × 1. Os quadros recortam seus filhos. Esses botões preservam a exclusividade entre momentos, cenas manuais e scripts de piscar. Não remova nem reposicione esses controles internos. As cenas internas evitam que a exclusividade dos botões do Solo Frame interrompa a própria sequência.

Não vincule os botões manuais às cenas internas. As cenas controlam os canais ópticos do perfil correspondente; a posição fica sob responsabilidade dos pads.

O QLC+ pode gerar um arquivo `.autosave.qxw` automaticamente. Ele é recuperação do aplicativo, não uma segunda versão criada para operar. Use o arquivo principal; não apague uma recuperação sem conferir se contém alterações desejadas.

## Próximas melhorias após validação física

1. Gravar posições úteis dos moves e os limites de movimento.
2. Preparar cenas por momento do culto com níveis avaliados no local.
3. Adicionar strobe e fumaça conforme o manual.
4. Planejar integração com Holyrics depois de validar a operação básica.

### Implementação da sincronização e do piscar

Os três scripts leem Pan/Tilt grosso e fino a cada aproximadamente 40 ms e escrevem nos seguidores. O espelhamento opera em 16 bits, com Pan seguidor = 65535 − Pan mestre. Tilt copia os dois bytes.

O piscar usa uma cena base apagada e 62 cenas de padrões: 24 PAR suaves, 24 coloridos, 10 combinações de estrobos e quatro grupos. Quatro scripts escolhem padrões e esperas aleatórias durante a execução. Há também scripts de parada de sincronização e de piscar. Os scripts estão embutidos no `.qxw`; não é necessário executar um programa auxiliar.

O controle TRANSIÇÃO/SEQUÊNCIA não altera os tempos dos efeitos de piscar. A mudança de modo pode começar com a descida da cena anterior conforme sua transição. Os pads dos seguidores não têm seus cursores atualizados pelo script: a posição física solicitada está nos canais DMX, e ao desligar a sincronização os pads individuais reassumem seus últimos valores.
