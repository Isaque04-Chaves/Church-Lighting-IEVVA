# Como trabalhar no projeto de iluminação IEVVA

Responda em português do Brasil. Diferencie o que foi lido no projeto, o que o operador informou, o que foi observado em software e o que é inferência. Não invente marcas, modos, endereços, ângulos, percursos, senhas de rede ou medições. O sistema é usado durante cultos. Preserve o trabalho local da equipe.

## Primeiros passos de um agente

1. Leia [CONTEXTO.md](CONTEXTO.md), [índice da operação](QLC%20Data/README.md) e [consulta da mesa](QLC%20Data/wiki/11-console-nativa.md). Identifique o perfil que o pedido afeta. A página técnica da web tem o nome curto Avançado.
2. Confirme diretório, branch, HEAD, árvore e alterações preparadas com `git status -sb`, `git log -1 --oneline`, `git diff --stat` e `git diff --cached --stat`. Se o pedido envolver versão remota, confira a origem e atualize as referências. Use a versão que contém as mudanças do operador. Não descarte alterações, não use push forçado e não salve cópias de teste sobre a mesa.
3. O projeto ativo é `QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw`, no **QLC+ 5.3.1**. Leia a parte relevante do XML real. Os IDs de função, widget, fixture e endereço DMX têm espaços distintos. `Slider 880` é uma memória, `Function 880` é Todos 100%, `Button 2290` chama essa função. Nunca substitua um número no texto inteiro.
4. Use [arquitetura e roteamento](QLC%20Data/wiki/revisao-comandos.md), [mapas oficiais](QLC%20Data/wiki/canais-oficiais.md), [endereços](QLC%20Data/wiki/enderecos-dmx.md) e [origem dos dados](QLC%20Data/wiki/tecnico/07-fontes-infra-real.md). Evidências, backups, protótipos e capturas datadas documentam as revisões indicadas. Não execute migrações históricas, em especial `wiki/reconstruir-console.py`, para atualizar a mesa atual. Elas podem substituir cenas, focos e controles.
5. Delimite o pedido. Mudança de documentação não exige regravar o QXW. Mudança do simulador não autoriza modificar o patch. Preserve configurações físicas, saídas, posições e perfis salvo pedido explícito. Se uma alteração aparece em mais de uma interface, confira os dois caminhos.

## Entrega por etapas

- **Correções de bugs** têm autorização permanente. Ao confirmar um defeito, corrija, valide e faça commit e push sem pedir confirmação, mesmo que o relato venha como pergunta ou print. Respeite instruções explícitas para apenas diagnosticar ou para não publicar.
- **Funcionalidades novas ou alteradas** exigem confirmação do responsável. Se a implementação já foi autorizada, siga o escopo aprovado sem pedir nova confirmação. Se uma correção também exigir mudar o comportamento esperado, separe essa decisão da correção do defeito.
- **Um commit e um push por etapa concluída**, salvo instrução diferente do responsável.

Valide a etapa, revise o diff, inclua apenas os arquivos dela e confira a referência remota antes de avançar. Cada commit deve funcionar de forma independente, com as fontes, artefatos dependentes e verificações correspondentes. Não acumule as etapas em um único envio no fim. Se o push falhar, preserve o commit e investigue a causa sem forçar o envio. Consultas, avaliações e planos, por si só, não autorizam mudanças de funcionalidade.

## Fontes, consumidores e artefatos

Caminhos na tabela relativos a `QLC Data/`. Consulte [desenvolvimento](CONTRIBUTING.md) para a ordem de geração.

| Tarefa | Fonte ou entrada | Destino e verificação |
|---|---|---|
| Entender uma cena | `VirtualConsole/Frame` → botão → `Engine/Function` → scripts e cenas internas | Use o namespace do QXW. Decodifique cada `Command` com `urllib.parse.unquote` e una em ordem com quebra de linha. |
| Ressonâncias, fades, Tap e telemetria | `ressonancia/integracao.py` lista as fontes, `config.js` guarda os tempos, `estados.js` e `colecao.js` definem as duas coleções | `ressonancia/atualizar-motor.py` gera 960. Use `--verificar` para comparar e `gerar-simulador.py` para atualizar o HTML. |
| Paletas | `ressonancia/paletas/biblioteca.json`, `compor.js` e `modelo.html` | `ressonancia/paletas/gerar.py` atualiza catálogo, CSV e amostras web. Atualize motor e prévia. |
| Texturas e grade | SVG locais, botões e indicadores da página 2600 | `controle-web/incorporar-texturas.py`, `ressonancia/botoes.py novas` ou `todas` somente para a troca pedida. Preserve códigos dos 20 estados e texturas. |
| MOVEs | `marcacao/roteador.js`, `operacao/selecoes-roteador.js`, transformações de `marcacao/atualizar-roteador.py` e `ressonancia/integracao.json` | Função 643 e manifesto `calibracao/extensao-marcacao-ab.json`. O nome histórico não indica que a marcação A/B esteja ativa. |
| Seleções e bordas | `operacao/selecoes.json`, `borda-par.js`, emissores no XML | Revise `operacao/atualizar-selecoes.py` antes de aplicá-lo e confira as integrações posteriores. Compare o feedback da web e as cenas no XML. |
| Web | `controle-web/estado.js` interpreta a mesa, `conexao.js` integra o WebAccess e `operadores.js` monta o painel | Regenere fonte e artes com `incorporar-texturas.py` se os arquivos de origem mudarem. O instalador identifica a revisão e as referências automaticamente. Use `instalar-controle.py --verificar --web-dir PASTA` na cópia. Preserve os arquivos nativos do QLC+. |
| Cópia offline do iPhone | O mesmo painel, os controles do QXW e o adaptador em `controle-web/offline/` | Ao mudar a web ou as funções usadas pelo painel, execute `python controle-web/offline/gerar.py` e `python verificacao/validar-offline-web.py`. Inclua o HTML atualizado no mesmo commit e push. Nunca edite o HTML gerado à mão. |
| Operação instalada | QXW, oito QXF adjacentes, originais em `perfis-orcamento/`, SVG lidos pelo XML | `gerar-pacote-operacao.py` para mudanças no conteúdo do pacote. O painel web é instalado à parte. |
| Treinamento | Guias Markdown em `wiki/` e capturas reais | `wiki/gerar-manual.py` gera HTML e PDF A4. Confira a paginação, os links e a leitura dos rótulos. |

## Invariantes de iluminação

- Há 30 aparelhos em U1. A referência é **16 PARs em uma linha**, quatro BEAMs em dois pares, quatro COBs, quatro estrobos e duas máquinas de fumaça. U2 reserva, U3 Loopback interno, U4 pads, U5 espelho. XML inicia em zero. Preserve os oito QXF e o vínculo de saída local. A interface SL1000 usa Open TX a 30 Hz conforme o operador. Não confunda com o ciclo do script.
- O autostart 643 inicia 960. A base das luzes usa o espelho no U5. Evite segundo escritor no U1. Preserve leituras estáveis, proteção contra zeros HTP, atualizações diferenciais, devolução manual e canais discretos. Cenas de intensidade `Interno/Ritmos` precisam continuar visíveis ao motor. `Hidden=True` pode zerar seus valores ao salvar no QLC+.
- A web navega localmente. Não reintroduza `VC_PAGE` a cada toque nem sincronizadores que aguardam para sempre a confirmação de uma aba fechada. Todos 100% é um comando pontual. Ao mexer em intensidade, testar redução independente e em grupo após reabrir abas.
- Dimmer BEAM CH6, luz contínua CH7=0, Uniforme CH12=64 na abertura, MOVEs apagados. Roda CH8 em 0/20/55/110 para branco/vermelho/azul/âmbar. Não interpolar rodas, gobos ou modos como RGB. Sem reset, lâmpada, fumaça ou disparos físicos em automação de testes. Preservar CH5 isolado no slider branco de estrobos.
- Pan 0/50/100% → 210/170/130. Tilt 0/50/100% → 17/72/127. Preservar CH1–4 em 16 bits e os snapshots de precisão. Espelhar apenas Pan. Os 11 destinos são 88 valores nos sliders 800–879 e 880–887. Não preencher nem recentralizar ao reformatar. Centralizar em Movimentos usa memória, no avançado é fixo.
- Para trajetórias de Ressonância, usar apenas Laterais Cruzadas, Laterais, Teto e Frente do Altar. Nunca usar Igreja, Músicos, Fundo da Igreja nem Corredor Central. O Aleatório manual continua com os 11 destinos. Não reativar controles históricos de calibração, marcação, pisca ou cenas sazonais sem solicitação.
- Conservar as 20 composições, a grade de 10 novas e o retorno por Parar efeitos. Não converter o modo Sequência da prévia em temporizador na operação. Não confundir 0% de velocidade com saída apagada.

## Proteção, geração e revisão

Antes e depois de editar projeto ou interface, execute da raiz `python "QLC Data/verificacao/verificar-checkpoint-atual.py"`. A guarda protege as referências de dez focos, perfis, posições, saídas, roteador e vínculos. O Loopback atual tem 268 canais. No banco 45, preserve os canais de visor 247 e 248 para a confirmação dos ajustes e da memória de Ressonância. O banco 47 ocupa 257–268. Confirme o tamanho pelo último banco validado e preserve o mapa portátil de saída. Registre o resultado real. Não reduza canais, não pule validações nem altere a referência para obter aprovação. Compare também a versão anterior e a nova por IDs e componentes. Ver [roteiro](QLC%20Data/verificacao/README.md).

A confirmação dos dez focos está em `calibracao/2026-11-04-bcb3326/`. A base `2026-11-15-software-2a168a4` é referência de software. Valores novos do operador prevalecem no QXW ativo. Preserve backups, hashes, ZIPs de recuperação e manifestos históricos. Uma nova referência autorizada recebe pasta própria e registro de origem. O antigo verificador de 64 memórias não cobre o sistema atual.

Trabalhe em cópias isoladas para comandos de motor, navegador e testes de gravação. Use `wiki/preparar-teste-loopback.py --somente-interno` com entrada e destino diferentes. Confira o XML da cópia, processo, porta e ausência de saída externa antes de conectar clientes. Nunca use a sessão de um culto. Não publique endereços internos reais, PINs, senhas nem dados de rede em capturas ou relatórios.

Execute os verificadores aplicáveis à mudança, em especial `validar-pan-relativo.cjs` para posição e `validar-ressonancia.cjs --intensidade` para dimmers. Não confunda simulação Node, motor QLC+, navegador e instalação física. Atualize os guias afetados e registre decisões em CONTEXTO.md. Revise o diff, informe resultados e limitações concretas. Siga a regra de [entrega por etapas](#entrega-por-etapas) e confira a referência remota e a árvore final.
