## Prévia de paletas

Em **Ressonância**, toque em **Paleta** para comparar as oito opções. Cada faixa mostra cinco cores aproximadas dos PARs, da profundidade ao destaque. O branco dos acentos varia durante a execução. **Original** usa as cores próprias do estado.

A marca ✓ indica a escolha confirmada pela mesa. Toque em uma opção para aplicá-la a todos os operadores. Para fechar sem trocar, toque em **Paleta** novamente ou pressione Esc.

[Ver no celular](../wiki/imagens/paletas/celular.png) · [Ver no computador](../wiki/imagens/paletas/web.png)

## Tap BPM em Ressonância · 12/12/2026

[Atualize o projeto e o painel web juntos](CONFIGURACAO.md). Depois de executar o instalador, recarregue `/operadores.html`. A versão de cache desta revisão é `repertorio-ensaio`. A grade acompanha o QXW e mostra só as dez novas ressonâncias durante o ensaio.

Na aba **Ressonância**, toque em **TAP BPM** quatro vezes no ritmo da banda. A marcação é compartilhada com a mesa e os demais navegadores. Para sair do Tap, escolha uma das cinco velocidades. Consulte o [guia de andamento das vinte ressonâncias](../ressonancia/README.md#tap-bpm).

## Histórico de 16/11/2026

Atualização de 24/11/2026. Os controles de pisca e estrobo manual dos MOVEs foram retirados do painel web e do desktop.

Instale os cinco arquivos web com o instalador e atualize o QXW do pacote. Cache20261115-movimentos. As seções datadas abaixo registram versões anteriores.

- Fade padrão fixo0,7s; retirados Rápido/Padrão/Lento. Os ritmos conservam os tempos de cada passo.
- Centralizar no topo das duas páginas; onze memórias, incluindo Corredor Central, com oito campos adicionais em Editar Posições. A nova memória começa como cópia de Centralizar, aguardando calibração física; as80 anteriores e A/B permanecem exatas da main2a168a4.
- Movimento Aleatório inclui **todas**, inclusive Corredor Central. Transição0,438s; pausa0,625s após a chegada; sem repetição imediata. Clicar novamente ou assumir outro controle de movimento cancela.
- Uniforme ativo na abertura e em Padrão; MOVEs iniciam apagados.
- Botões de estado mantêm marca✓: cenas, cores, ritmos, bordas, temperatura, foco, sincronismo, pisca e combinações. Ações momentâneas recebem confirmação breve durante execução; não ficam marcadas como se fossem modos permanentes. Seleções chegam do motor aos clientes conectados, inclusive após reload; indicam o último comando de sua família, não medição física nem garantia de composição após ajustes manuais.
- Edição concorrente, PIN, navegação local e ausência do painel de estado preservados. Salve posições com Ctrl+S no QLC+.

## Tablet Samsung e fade dos MOVEs — 17/10/2026

As cinco janelas ficam na linha superior também no Samsung Internet, sem dropdown, em todas as larguras. ACENDER/APAGAR MOVEs usam fade fixo de **0,8s**, independente da seleção em CULTO. O fade ocorre no motor QLC+, inclusive nos botões nativos; brilho manual continua direto.

Atualize o projeto pelo pacote de operação, feche/reabra o QLC+ e copie os quatro arquivos web. Abra `/operadores.html?v=tablet-fade17` para recarregar esta revisão. O cache dos recursos está versionado como20261017-tablet-fade.

## Dez cenas de posição — 17/10/2026

MOVIMENTOS oferece os oito focos já calibrados mais **CENTRALIZAR OS QUATRO** e **FUNDO DA IGREJA**. As duas novas são cenas editáveis, com Pan/Tilt dos quatro aparelhos, e aguardam calibração física. Começam provisoriamente em50%/100%; não representam posições medidas na igreja.

Em **MOVIMENTO AVANÇADO → EDITAR POSIÇÕES**, selecione uma das dez cenas e use **ATUALIZAR POSIÇÕES**. Editar não move os aparelhos; chame a cena em MOVIMENTOS para testar. Use **Salvar no QLC+ (Ctrl+S)**, faça seu commit do QXW e informe o commit para registrar o próximo checkpoint. O comando fixo antigo no avançado permanece separado da nova cena9.

No seletor nativo, ALTAR tornou-se LATERAIS CRUZADAS e FUNDO tornou-se FRENTE DO ALTAR. [Checkpoint dos oito focos originais](../calibracao/2026-10-17-e7c9add/README.md).

Atualize o **QXW e os sete perfis do pacote** e os quatro arquivos web; feche/reabra o QLC+. URL para recarregar: `/operadores.html?v=focos17`. A web exige as80 memórias/dez botões para impedir o uso com projeto antigo.

## Fonte ativa: Inter — 17/10/2026

A tipografia vigente é **Inter**, incorporada no CSS e servida localmente pelo QLC+. Botões e abas usam Medium (500), rótulos Regular (400), títulos e valores Semibold (600). Percentuais e campos numéricos têm algarismos tabulares.

Mantidos os ajustes de alinhamento e a apresentação contínua, com rolagem quando necessária. Os textos abaixo sobre Fira Code descrevem a revisão anterior.

Atualize os quatro arquivos da interface e abra `/operadores.html?v=inter17`. [Prévia e 63 verificações com Inter](../wiki/evidencias/2026-10-17-inter/README.md).

## Revisão de alinhamento e tipografia — 17/10/2026

Letras menores, mantendo Fira Code e áreas de toque de 44 px. Molduras usam bordas que fazem parte do layout, no lugar de outlines que avançavam para fora das células. Grades, margens, formulários e títulos foram alinhados; textos dos botões permanecem centralizados, sem espaçamento artificial entre palavras.

[Galeria e 63 verificações de alinhamento](../wiki/evidencias/2026-10-17-alinhamento-fira/README.md).

O zoom manual permanece disponível; campos numéricos mantêm fonte de 16 px para evitar autozoom no Safari. Atualize os quatro arquivos e abra `/operadores.html?v=alinhado17` para carregar esta revisão.

# Interface atual — controles juntos e Fira Code

Revisão de 17/10/2026: removida a paginação mobile por solicitação do operador. As cinco abas principais permanecem no topo. Dentro de cada tela, os controles aparecem juntos em grades compactas; há rolagem vertical quando o conteúdo não cabe. MOVIMENTO AVANÇADO voltou à apresentação contínua com rolagem e aos ajustes locais que já existiam antes da paginação.

MOVIMENTOS exibe todos os seus botões juntos. CULTO usa três colunas de cenas. PAR LED usa quatro colunas de cores e barras horizontais de nível/velocidade. Ritmos iniciam expandidos. OUTRAS LUZES e o avançado podem precisar de rolagem; nenhum controle é recortado para forçar a tela a caber.

A fonte é **Fira Code**, servida localmente pelo próprio QLC+, inclusive em botões e campos. Não depende do Google Fonts nem da Internet durante a operação.

## Atualizar na mesa

Use o instalador abaixo para atualizar o painel em `C:\QLC+5\Web` (ou a pasta Web da instalação ativa). As oito texturas já vêm embutidas em `operadores.css`. O instalador preserva os arquivos `webaccess-v5.*` do QLC+.

A fonte está incorporada em `operadores.css`. Execute:

```sh
python instalar-controle.py --web-dir "C:\QLC+5\Web"
```

Abra `/operadores.html?v=fira17` no mesmo endereço/porta do computador. A referência versionada no HTML força a atualização dos arquivos próprios; a fonte vem incorporada no CSS, sem requisição externa.

Validação da revisão contínua: `validar-layout-continuo.py`. O validador anterior de painéis documenta uma solução substituída e não se aplica a esta apresentação.

---

## Histórico da revisão paginada (substituída)

# Interface web mobile — cinco telas

Atualizada em 17/10/2026 para o desktop da main `d5b8049`.

- **CULTO**, **PAR LED**, **OUTRAS LUZES**, **MOVIMENTOS**, **MOVIMENTO AVANÇADO** (aba curta AVANÇADO).
- MOVIMENTOS chama as cenas/comandos dos MOVEs existentes no projeto. Pads e ajustes detalhados ficam em MOVIMENTO AVANÇADO.
- No celular, os controles são divididos em painéis: use as setas ou o seletor fixo para acessar o próximo conjunto. Não é necessário rolar para encontrar botões. Há subpáginas também nos formulários longos.
- A paginação preserva os nós e comandos nativos, as calibrações e os bloqueios existentes. Não modifica o QXW nem os perfis.

[Prévias e verificação sem rolagem](../wiki/evidencias/2026-10-17-mobile-cinco-telas/README.md).

Para instalar, atualize os quatro arquivos próprios na pasta Web usada pelo QLC+ e abra `/operadores.html?v=paineis17`. Use o IP/porta reais do computador. [Configuração de servidor e celular](CONFIGURACAO.md).

**Verificação:** `validar-paineis-mobile.py` percorre todos os painéis e campos e verifica que cabem na viewport. A aprovação refere-se ao navegador de teste; confira no iPhone/Safari físico. A auditoria detectou que o ZIP de operação recebido da main está desatualizado em relação ao QXW solto; não foi regenerado neste trabalho.

---

## Documentação da revisão anterior

O texto abaixo descreve a apresentação anterior com rolagem e fica preservado como histórico. Para o layout mobile atual, prevalecem as instruções acima.

# Controle da iluminação pelo navegador

[Galeria das cinco telas nas duas orientações e guia inicial na wiki](../wiki/13-interface-mobile-web.md).

O computador da mesa mantém o **QLC+ 5.2.2** aberto com o projeto vigente. O celular ou outro computador, na mesma rede, opera os mesmos controles pelo navegador. A console nativa continua sendo a referência principal; o celular é complementar.

[Passo a passo completo: QLC+, rede, celular e espelhamento](CONFIGURACAO.md).

A interface usa densidade compacta no celular, com topo reduzido e pads de 210 px. Após atualizar os cinco arquivos, recarregue; se necessário abra `/operadores.html?v=cenas-moves` para buscar o HTML novo.

O tema da interface é azul escuro; as paletas conservam as cores que identificam a luz.

## Instalar no computador da mesa

1. Extraia o [pacote de operação](../pacote-operacao-ievva.zip) inteiro e abra `infraestrutura-iluminacao-igreja-univ1.qxw`. Mantenha os oito QXFs junto dele.
2. Habilite o servidor web do QLC+ e confira sua porta.
3. Instale os arquivos e texturas na pasta **web** da instalação do QLC+ com o comando acima. Copiar apenas ao lado do QXW não instala a página.
4. Com Python disponível, o auxiliar faz essa cópia:

   ```text
   python instalar-controle.py --web-dir "CAMINHO DA PASTA WEB DO QLC+"
   ```

5. No navegador, abra `http://IP-DO-COMPUTADOR:PORTA/operadores.html`. Espere aparecer **Conectado** e os controles serem liberados. Após atualizar os arquivos, recarregue a página; se necessário, use Ctrl+F5.

A porta e o IP pertencem ao computador da mesa. Quando necessário, permita a porta no firewall da rede local. Use as permissões/autenticação do servidor QLC+ quando configuradas; esta página não adiciona autenticação própria.

## Operar

- **CULTO:** escolha RAPIDO (0,8 s), PADRAO (1,6 s) ou LENTO (3,2 s) antes de trocar a cena/cor. O ajuste não altera o ritmo.
- **PAR LED:** um cartão de cores e uma barra controlam os 20 PARs juntos. BORDA OFF, BORDA 1–5 e VELOCIDADE BORDA controlam os efeitos de borda do grupo.
- **OUTRAS LUZES:** COBs e estrobos têm cores, barras individuais e de grupo. VENTOINHAS e EJECAO DE FUMACA comandam as duas máquinas juntas. PARAR FUMACA zera a emissão e sua barra, preservando as ventoinhas.
- **MOVIMENTOS:** ACENDER/APAGAR MOVES, oito focos, pisca e combinações.
- **MOVIMENTO AVANÇADO:** brilhos individuais/coletivo, pads e nove ajustes CH5–13. CH6 é dimmer; CH7=0/251–255 é contínua, 1–250 é estrobo. A roda de cores permanece em slider CH8, sem cores nomeadas não confirmadas. Reset CH14 não tem controle.
- **Sincronismo:** 1/4, 2/3 ou A=[1,2] × B=[3,4]. Centralizam primeiro; qualquer pad participante comanda. Apenas Pan é espelhado; Tilt permanece igual. INDEPENDENTES libera.
- **Posição:** digite Pan/Tilt de 0 a 100% e toque APLICAR POSIÇÃO. Os limites já gravados no projeto continuam ativos; Pan usa escala relativa invertida: 0%=DMX210, 50%=DMX170, 100%=DMX130; Tilt usa toda a faixa: 0%=17, 50%=72, 100%=127. O editor das cenas usa as mesmas escalas.
- **Focos:** AJUSTES DOS MOVEs tem EFEITOS, EDITAR POSIÇÕES e CENAS. Em EDITAR POSIÇÕES, escolha um dos oito focos e digite os valores individuais dos quatro MOVEs; ATUALIZAR POSIÇÕES envia os valores ao projeto aberto sem movimentar. Em CENAS, chame o foco para testar. Use **Salvar no QLC+ (Ctrl+S)** para manter após fechar; a página não salva o arquivo por conta própria.
- **Ritmos:** no celular, toque em Ritmos para expandir. Use somente após liberação no local. As cenas de CULTO acendem os MOVEs. APAGAR CULTO apaga também os quatro feixes.
- **PADRÃO** em MOVIMENTOS, **PARAR EFEITOS** nas outras abas e **BLACKOUT** permanecem no topo ao rolar. GERAL e BLACKOUT continuam globais; BLACKOUT não para motores nem emissão de fumaça. Para encerrar, use APAGAR CULTO e APAGAR MOVES.

Os oito focos mantêm as posições físicas calibradas; os valores do editor foram convertidos à escala relativa. Os percentuais são ajustes do software, não uma recomendação de intensidade para o culto.

## Se a conexão cair

Os controles ficam bloqueados e nenhum comando é guardado para envio posterior. Ao reconectar, a página só libera a operação após recarregar e conferir o projeto. Se o arquivo estiver desatualizado/incompatível, aparece um aviso. A perda de conexão não apaga a iluminação nem interrompe a emissão contínua de fumaça: pare pela mesa ou após reconectar.

## Vertical e horizontal

A rotação adapta o layout sem recriar os controles. Na vertical, o nível geral fica acima das cenas e os três fades ficam lado a lado. Na horizontal de celular, seletor de página, conexão e controles gerais cabem numa linha; as cenas ficam em duas colunas e o geral à direita. MOVEs ficam em duas colunas. Os botões mantêm área mínima de toque; conteúdo adicional usa rolagem vertical.

Conferidas as cinco páginas em sete tamanhos (28 layouts), incluindo 667×375, 844×390 e 932×430 na horizontal. [Capturas e verificações](../wiki/evidencias/2026-10-15-mobile-responsivo/README.md).

## Espelhamento da Virtual Console

Os comandos da mesa também estão acessíveis na web, com edição numérica das 64 posições e oito botões de foco. A troca de áreas é local ao navegador e não muda a área selecionada no desktop. Os pontos dos seguidores ainda não acompanham continuamente o pad que comanda o sincronismo; os indicadores nativos mostram o DMX enviado.

## Verificação técnica

[Revisão e pendências vigentes](../wiki/revisao-comandos.md) · [Como repetir os testes](../verificacao/README.md).

Chromium foi conferido em 360 × 800, 390 × 844, 768 × 1024 e 1920 × 1080, com testes de toque, conexão e edição/chamada dos focos. Telefone físico, Safari/iPhone e rede da igreja continuam pendentes. Os testes usam cópias sem saída física; não comprovam os aparelhos.

A interface usa widgets recebidos de `/vc.json`; a edição numérica usa os mesmos controles internos de memória do projeto. Instale projeto e apresentação da mesma revisão. A interface web original continua disponível no endereço principal do servidor.

Os controles 800–863 armazenam as 64 porcentagens, quatro pares por foco. O QLC+ os salva como valores dos widgets no QXW. Ao chamar um foco, o software lê esses valores, libera os sincronismos e atualiza os pads; não escreve em cor, dimmer ou efeitos. O controlador virtual foi ampliado para 111 canais no Universo 3, sem saída física. Por isso o projeto precisa do perfil interno atualizado do pacote.

[Guia dos operadores](../README.md)

## Limites dos MOVEs

Os campos de Pan/Tilt mínimo e máximo e o botão APLICAR LIMITES foram removidos da interface web. Os limites já salvos no projeto continuam ativos. Os campos de posição em porcentagem, os pads e o editor das cenas permanecem disponíveis.

## Atualização04/11/2026

INTENSIDADE/TODOS100% fica em CULTO e sincroniza as barras de brilho das demais abas, preservando posições e cores. BRILHO/4MOVEs agora está em MOVIMENTOS. Atualize QXW, o pacote completo de oito perfis e os arquivos web juntos; recursos web usam a versão20261104-intensidades. Fumaça e efeitos não são elevados.

## Leitura e toque no celular

Botões com texto maior e área mínima48px; porcentagens em16px. Cenas e efeitos usam duas colunas em telas estreitas e três nas mais largas, sem paginação adicional. Todas as ações continuam nas mesmas abas e o brilho conjunto dos MOVEs permanece ao final de MOVIMENTOS. Atualize operadores.css e operadores.html para carregar a versão20261104-toque.

## Alinhamento05/11/2026

Guias mantêm palavras inteiras. Até1400px, navegação usa a primeira linha completa, com status e comandos na segunda, também na horizontal. Cenas e ritmos preenchem as linhas; ACENDER/APAGAR dividem a faixa igualmente. Atualize operadores.css e operadores.html (versão20261105-alinhamento).

## Escala reduzida

A interface utiliza escala visual80%, preservando a largura disponível, as palavras inteiras das guias e o alinhamento das linhas. Atualize operadores.css e operadores.html juntos (CSS20261105-escala80). A redução também abrange fontes, barras, ícones e espaçamentos. [Verificações e capturas](../wiki/evidencias/2026-11-05-escala80/README.md).


[Operador, acesso técnico com PIN e modo kiosk no Windows](../wiki/perfis-e-kiosk.md). PIN inicial4826. A web abre com quatro abas operacionais; a configuração avançada fica atrás da engrenagem. No desktop, MOVIMENTO AVANÇADO solicita PIN.


**Navegação com vários acessos (10/11/2026):** cada navegador escolhe sua própria aba, sem mudar a aba do desktop ou de outro celular. Luzes, valores e comandos continuam compartilhados. A atualização reduz reconstruções da interface nativa observadas com crescimento de memória no ensaio Linux; o fechamento relatado no Windows ainda não foi reproduzido. Reinstale os cinco arquivos, reinicie o QLC+ fora da operação e recarregue os navegadores. [Diagnóstico e coleta do erro no Windows](../wiki/estabilidade-qlc.md).

## Edição em mais de uma tela e resumo de operação

O editor de POSIÇÕES envia somente campos efetivamente alterados. Se o mesmo campo recebeu outro valor da mesa enquanto você editava, o envio é bloqueado: use **DESCARTAR E RECARREGAR**, confira o valor atual e edite novamente. Trocar cena ou A/B com alterações pendentes é bloqueado; não há mais salvamento implícito ao trocar a seleção. Durante confirmação do envio, os campos enviados ficam temporariamente bloqueados. Depois da confirmação, use **Salvar no QLC+** para gravar no arquivo.

O protocolo do QLC+ não oferece uma transação de gravação entre clientes. A proteção compara os valores já recebidos e evita sobrescritas por formulário desatualizado; duas gravações exatamente simultâneas ainda podem prevalecer pela ordem de chegada à mesa.

O painel de resumo foi removido a pedido do operador para liberar espaço. O foco selecionado mantém o contorno e a marca ✓ no próprio botão. O feedback usa eventos internos, sem consulta periódica ao Monitor DMX.

Reinstale os cinco arquivos web e recarregue todos os dispositivos. Esta revisão acompanha as chamadas de foco e controle manual atualizadas no QXW; instale também o pacote de operação vigente.
