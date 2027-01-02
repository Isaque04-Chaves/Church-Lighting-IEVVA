# Painel IEVVA • navegador

[Instalação e solução de acesso](CONFIGURACAO.md) · [Como operar](../wiki/13-interface-mobile-web.md) · [Diagnóstico](../wiki/estabilidade-qlc.md)

![Exemplos do painel no celular](../wiki/imagens/formacao/celular.png)

## Treino offline no iPhone

Baixe apenas [IEVVA-Offline.html](offline/IEVVA-Offline.html) e salve em **Arquivos → No Meu iPhone**. Abra com um leitor de HTML local que execute JavaScript. Se aparecer só a prévia estática do app Arquivos, use **Compartilhar** para abrir nesse leitor. O ponto âmbar e a indicação **Offline** nas preferências identificam o treino.

Os comandos e as leituras são locais. O painel não abre conexão com o QLC+, não transmite DMX e não sincroniza com outros aparelhos. Recarregar reinicia o treino, inclusive os ajustes técnicos. As preferências visuais dependem do armazenamento permitido pelo leitor. Baixe o novo arquivo para receber cada atualização.

### Manutenção

A partir de `QLC Data/`, execute estes comandos após atualizar o painel ou os scripts do projeto. Inclua o HTML no mesmo commit da mudança.

```sh
python controle-web/offline/gerar.py
python verificacao/validar-offline-web.py
```

O gerador reaproveita o instalador web, o HTML de operadores, os estilos, o JavaScript, a fonte e as artes. Extrai do QXW os controles, as cenas e os scripts, inclusive o motor e o roteador. A mesa em memória interpreta os comandos do painel para treino. Os tempos de mistura dependem do navegador e não servem para validar o equipamento físico. O instalador do QLC+ continua separado.

Use `python controle-web/offline/gerar.py --verificar` para conferir se o arquivo corresponde às fontes. A validação de recursos web também faz essa conferência. A base `offline/webaccess-5.3.1.zip` guarda os dois arquivos nativos do WebAccess, a licença Apache 2.0 e a estrutura de `vc.json` obtida em cópia isolada. Não é preciso instalar o QLC+ para gerar o HTML normalmente.

Se mudar a estrutura da Virtual Console, exporte `/vc.json` de uma cópia com apenas Loopback interno. Separe `webaccess-v5.js`, `webaccess-v5.css` e a licença `LICENSE` em uma pasta. Renove a base com `python controle-web/offline/gerar.py --web-dir PASTA --console vc.json` e repita o teste.

## Preferências no navegador

Abra as preferências no modo Operador. Escolha **Pulse**, **Studio**, **Orbit**, **Dark Piano** ou **White Piano** e toque em **Fechar**. O navegador guarda a escolha localmente quando permitido. O PIN continua reservado ao acesso técnico. A vibração opcional depende do navegador e indica o toque, sem confirmar a saída DMX.

Em Ressonância, cada cartão mantém seu símbolo ao trocar de paleta. A luz ao redor do símbolo acompanha a composição ativa. A barra segmentada representa a agitação da composição. Durante uma troca, a barra dourada indica o progresso. Confira o nome ativo e a marca de seleção. Os quatro pontos do TAP BPM acompanham o andamento informado pela mesa, com fase local estimada. Não identificam o compasso da música. A animação respeita a preferência de movimento reduzido do dispositivo.

## O que é compartilhado

O PC com QLC+ é a autoridade sobre a iluminação. Cada navegador monta a interface a partir dos dados reais da Virtual Console. As abas são locais. O código filtra mensagens `VC_PAGE` de navegação para evitar reconstruções de página no desktop e nos demais clientes. Comandos de cena, nível, posição, Tap e paleta vão à mesa. Acesso técnico vale só para a sessão que o liberou.

O cliente aguarda conexão e verificação da estrutura antes de liberar os controles. Ao reconectar, só a resposta da conexão atual libera os controles. Com a tela visível, seis segundos sem receber nenhuma mensagem da mesa bloqueiam o painel, encerram o acesso técnico e iniciam a reconexão. O prazo recomeça ao voltar do segundo plano. Se a leitura da console falhar, o painel tenta novamente com intervalos de 1 a 10 segundos, sem repetir o último comando. Durante o culto, passe explicitamente o comando de um dispositivo para outro.

## IEVVA Web 2.5

Use **Tab** e **Shift+Tab** para percorrer os controles sem acioná-los. Nas telas com abas fixas embaixo, a rolagem reserva o espaço da barra para manter o foco visível.

A barra mostra o contexto da operação. **Enviado** indica uma solicitação local. A seleção depende da resposta da mesa. Em Blackout use **Retomar** em qualquer aba ou aparelho. O painel acompanha a função global 967. Pelo teclado, Enter e Espaço acionam abas e comandos uma vez por pressão. Os símbolos de Culto identificam as oito cenas. Em Movimentos, **Focos** indica destinos, **Coreografias** mostra trajetórias e **Óptica** ilustra o desenho dos feixes. Os símbolos representam a intenção. Os pontos de cor seguem a ordem 01, 02, 03 e 04 dos MOVEs. A faixa superior usa as amostras da saída da mesa para representar os 16 PARs, sem telemetria física.

Em **Cores**, a faixa numerada mostra as saídas na ordem dos endereços DMX. A amostra de cada COB combina os dois canais quentes e os dois frios. O gradiente indica a faixa de temperatura, com três escolhas prontas. Para editar uma cor, pare a ressonância e escolha PAR ou Estrobos para aplicar RGBW. **Aplicar RGBW** grava os quatro canais de cor de cada equipamento do grupo na base interna U5 pelo Simple Desk. A intensidade continua no fader. **Usar cena** libera os canais manuais do grupo, inclusive uma edição parcial.

Na roda, o vermelho fica no topo. Ao editar uma mistura, matiz e saturação preservam o maior valor de R, G e B. O branco é independente. Se R, G e B estiverem em zero, aumente um desses canais para voltar a misturar cor. A roda e as setas só alteram a prévia até você tocar em **Aplicar RGBW**.

Ao escolher uma cena de Culto no painel, a web consulta os dois grupos na mesa e libera as misturas completas, inclusive as aplicadas em outro dispositivo. Uma cor pronta consulta e libera apenas o grupo escolhido. Uma edição parcial é preservada. Se a confirmação demorar mais de 1,2 s ou a conexão cair, confira o estado em **Cores** e toque em **Usar cena** se necessário. Fechar o navegador não libera o Simple Desk. Evite escrever simultaneamente nos mesmos canais.

O painel lê os universos 1 e 5 pelo WebSocket existente. A faixa dos 16 PARs usa U1 até o canal 155. Técnico lê até 264 para incluir os quatro pares de Pan e Tilt. Cores e o painel de fumaça aberto leem até 376. O espelho U5 continua disponível em todas as abas para detectar e liberar o RGBW manual. As consultas aceleram em Técnico e Cores e param quando o navegador oculta a página.

Antes do primeiro ajuste, o pad lê os dois eixos publicados pelo QLC+ para preservar o eixo que ficou parado. Os campos de posição e as memórias dos MOVEs são atualizados no mesmo ciclo de feedback do painel, somente com a aba Técnica visível. A edição local é preservada até a confirmação ou o descarte.

Os indicadores internos de foco e seleção continuam recebendo o pulso da mesa. O painel conserva o valor bruto e a hora de recepção sem redesenhar os controles ocultos. Só recalcula os destaques quando o estado muda, uma indicação temporária termina ou a leitura perde ou recupera a validade. O PIN local evita acesso acidental. Use rede privada de operação.

Em **Ressonância**, Expressão e Transição acompanham os comandos da mesa. Após abrir ou reconectar, o painel lê os dois valores do motor em U3. Um asterisco indica uma referência local enquanto falta confirmação. A leitura nunca reaplica os ajustes.

Os faders de nível e efeito são horizontais. O pad dos MOVEs conserva Pan na horizontal e Tilt na vertical. Para ajustar um fader, toque e solte ou arraste na direção da faixa. Deslizar a página sobre um fader horizontal não deve alterar o nível. Com mouse, selecione o fader antes de usar a roda.

Toda a moldura de TAP BPM recebe o toque, inclusive a leitura. Apenas o cartão ativo visível usa a animação local. A velocidade acompanha o andamento recebido. A opção de movimento reduzido do sistema mantém o desenho estático. As animações não enviam comandos.

## Arquivos instalados

| Arquivo | Papel |
|---|---|
| [operadores.html](operadores.html) | Estrutura, bibliotecas nativas, painel, status, diálogo de acesso e referências de cache |
| [operadores.css](operadores.css) | Escala, variáveis dos cinco temas, base responsiva e widgets |
| [estado.js](estado.js) | Compatibilidade, seleções, leitura dos monitores e confirmação de ajustes |
| [conexao.js](conexao.js) | Integração com o WebAccess, validação da sessão, comandos e recuperação |
| [operadores.js](operadores.js) | Montagem da Virtual Console, gestos, níveis, TAP e paletas |
| [assinaturas.svg](assinaturas.svg) | Símbolos do painel web e da cópia offline. Os SVGs da mesa nativa continuam em `ressonancia/texturas/` |
| [recursos.js](recursos.js) | Carregamento local da fonte e das texturas com revisão por pacote |
| `recursos-inter.css`, `recursos-grade.css`, `recursos-originais.css` | Fonte, artes da grade atual e coleção original sob demanda |
| [composicao.js](composicao.js) | Memória compartilhada de uma composição, leitura dos ajustes e sugestões locais |
| [palco.js](palco.js) | Estado do palco, edição RGBW e leituras técnicas dos quatro MOVEs |
| [palco.css](palco.css) | Estrutura, relevo e animações dos controles |
| [mesa.css](mesa.css) | Grade dos cartões de Ressonância, medidas por orientação, estados e acabamentos da Web 2.5 |
| [arte-palco.js](arte-palco.js) | Símbolos de Culto e Movimentos, dez animações locais e resposta visual dos acentos |
| [posicoes-moves.js](posicoes-moves.js) | Campos numéricos das onze memórias e sincronização de edição |
| [perfis-acesso.js](perfis-acesso.js) | Operador, acesso técnico local e retorno ao perfil inicial |
| [diagnostico.html](diagnostico.html) | Cliente de leitura e exportação local de eventos, separado da operação |

O [instalador](instalar-controle.py) exige os arquivos nativos `webaccess-v5.js` e `webaccess-v5.css`. A página usa o servidor da mesa, `/vc.json` e `/qlcplusWS`. Abrir operadores.html diretamente como arquivo não cria uma sessão de controle. Para estudo offline use o [simulador](../ressonancia/simulacao/index.html).

## Contrato da interface

O painel aceita somente QLC+ 5.3.1. Se a versão ou a estrutura do projeto for incompatível, os controles permanecem bloqueados. A página Ressonância é localizada pelo título porque os IDs de página em `/vc.json` mudam entre versões. O TAP e a paleta continuam usando os controles 2701 e 2719, inclusive ao reconectar com outra aba aberta.

O diagnóstico consulta a versão ao conectar e reconectar. A indicação de compatibilidade refere-se à versão do QLC+. A conferência do projeto cabe ao painel. O campo `engineVersion` do histórico fica nulo enquanto a versão é desconhecida. O campo `webVersion` registra a identificação da interface instalada.

Os três pacotes gráficos funcionam sem internet. O WebAccess fornece folhas CSS locais. O navegador pode reaproveitar somente os dados da fonte e das imagens em IndexedDB, com uma entrada por pacote. Quando a revisão muda, ele busca de novo o pacote correspondente. Quando o armazenamento está bloqueado, as folhas continuam funcionando diretamente pelo servidor da mesa. O carregamento da coleção original ocorre apenas com a grade ampliada.

- `operatorCompatibility` verifica a versão, ordem e grafia das páginas, escalas, pads, destinos e vínculos. A sequência é CULTO, CORES, RESSONÂNCIA, MOVIMENTOS, MOVIMENTO AVANÇADO. O perfil Operador oculta a última. Movimentos mantém Parar efeitos no cabeçalho e Padrão óptico em Efeitos.
- Pads 283/287/291/295, barras de memória 800–887 com máximo 100 e botões 900–910 são verificados em conjunto. Os indicadores 2004–2036 usam faixa interna 255. A apresentação traduz os valores relativos dos eixos.
- Acender/Apagar usa 258/259 → 216/217. O brilho dos quatro fica em 503. O botão 2290 chama a função 880. O slider de memória 880 é outro objeto. As quatro combinações de cor são verificadas em 2160–2163 → 876–879.
- O painel confere os estados disponíveis, cinco velocidades, Tap e indicadores. A grade com dez botões usa 2740–2749. A presença de botões originais 2660–2669 permite a grade completa. Preserve `resonancePresets` e a ordem usada pelo motor. Os LEDs distinguem seleção e transição. O andamento continua compartilhado quando o operador muda de aba.
- Em Cores, o slider Branco dos painéis atua só em W. O botão Branco usa o painel RGBW. O controle de fumaça permanece separado dos níveis de luz.

## Alterações seguras

1. Localize o botão pelo ID no QXW e compare a versão de `/vc.json` da cópia. Veja [rotas de comando](../wiki/revisao-comandos.md).
2. Atualize as regras web e os recursos gerados quando aplicável. Se alterar `assinaturas.svg` ou a fonte, execute `python incorporar-texturas.py` antes de gerar a cópia offline. O instalador atualiza as referências de cache automaticamente. As amostras de paleta vêm de `../ressonancia/paletas/gerar.py`.
3. Instale em cópia isolada. Verifique desktop, tablet e celular em retrato e paisagem, legibilidade, rolagem até os controles inferiores e reconexão. Confira se o segundo navegador permanece na sua página e recebe o novo nível uma única vez.
4. Após Todos 100%, reduza separadamente geral, grupo e individual. Saia da página e retorne. Repita a verificação de branco isolado e do desligamento de borda. Consulte os [scripts de validação](../verificacao/README.md).

## Navegação compacta

Atualize o QXW e os arquivos web juntos. Os quadros nativos 3000 a 3002 organizam Culto, Cores e Movimentos. A web abre as seções localmente, mesmo se a mesa estiver em outra página do quadro. Teste os três grupos de Cores e confira em cada um os controles 471, 473 e 475 das duas máquinas. O seletor de velocidade reutiliza os comandos 2680 a 2684. O botão 3003 chama Parar efeitos em Movimentos.

## Performance

Instale juntos o QXW atualizado e os arquivos web. Ressonância abre sempre na grade Performance. Os oito atalhos ficam no seletor **Culto** acima das ressonâncias e usam os mesmos comandos e indicadores da aba Culto. A **Paleta** fica abaixo da grade. TAP, velocidade, intensidade geral, Parar efeitos e Blackout continuam independentes.

- **Expressão** ajusta a variação de luz e a amplitude de movimento em passos de 5%. Em 0% a composição estabiliza, em 100% usa o desenho completo. O relógio continua.
- **Proteger ministração** mantém os quatro COBs com a luz da cena de Culto. Se todos estiverem apagados, usa a frente da ressonância antes dos acentos. Ative antes ou durante a música. Os COBs fazem a transição em 0,75 s. Os MOVEs 2 e 3 assumem o foco Ministro e voltam à coreografia ao desligar a proteção. Cada deslocamento leva 2,32 s com o feixe fechado durante a viagem. Os MOVEs 1 e 4 seguem a ressonância. Geral e Blackout continuam valendo. Ao parar, a cena reassume o controle. A opção permanece armada para a próxima ressonância até desligar ou reabrir o projeto.
- **Voltar** traz a última ressonância da grade, sua paleta, Expressão, Transição e velocidade manual. No celular, procure a seta de retorno junto ao nome e à paleta. A memória pertence à sessão da mesa e fica disponível após uma troca ou parada. Ao retornar de uma ressonância ativa, as duas se alternam. O geral e o TAP atual são preservados. Um TAP antigo não é reativado. Parar efeitos, Blackout, acentos e fumaça nunca são reproduzidos pela memória.
- **Sugestão** destaca no máximo um comando com uma estrela. Por exemplo, Louvor pode sugerir uma ressonância conforme o andamento ou um acento conforme a energia atual. Durante a fala, o guia pode sugerir Suspensão se houver efeito ativo. A decisão de tocar é sempre do operador. Blackout bloqueia o retorno e as sugestões.
- O traço sob cada acento acompanha o ataque e o retorno do gesto local. Com movimento reduzido, o relevo identifica a pressão. A barra dourada abaixo do nome acompanha o progresso informado pelo motor, inclusive ao parar.
- Com uma ressonância ativa, **toque** por menos de 200 ms para executar o pulso completo. Impacto dura 620 ms, Expansão 2,2 s, Suspensão 2,6 s e Crescendo 4,2 s. **Segure** por 200 ms ou mais para sustentar e solte para voltar suavemente à composição. O ataque começa no primeiro contato. Também funciona com Espaço ou Enter. Em tablets na horizontal, marque o TAP à esquerda com o outro polegar. Os quatro acentos ficam à direita.
- Enquanto segura **Expansão**, **Suspensão** ou **Crescendo**, toque ou segure **Impacto** com outro dedo. O branco se sobrepõe ao efeito em curso. Cada dedo pode ser solto separadamente e o primeiro efeito mantém sua fase.
- **Impacto** sustenta o branco nos PARs e painéis após 100 ms de subida. Ao soltar, a cor reaparece do fundo e das bordas para o centro em 0,85 s. Teste com o geral baixo. **Suspensão** recolhe os lados e os painéis em 420 ms, mesmo com Expressão a zero, e retorna em 1,65 s.
- Ao mudar de aba ou perder o toque, o painel solta o acento. Se perder a conexão, o motor inicia o retorno após 1,1 s sem renovação. Durante um acento, use outro dedo para **Parar efeitos** ou **Blackout**. Ambos encerram a pressão em curso. Os acentos ficam indisponíveis durante o Blackout.
- **Suave** mantém a curva original. **Direta** antecipa o ataque em uma troca de 260 ms. **Imersiva** vem dos painéis ao centro em 3,6 s. **Suspensa** deixa a luz respirar no meio da troca de 2,1 s. **Expansiva** abre a partir do centro e alcança o fundo em 1,75 s. A viagem dos MOVEs respeita seu tempo protegido. A seleção vale até a próxima alteração.
- **Expansão** abre um leque de MOVEs e uma onda de intensidade com crista branca do centro às pontas em cerca de 1,36 s. Um segundo reflexo acompanha o leque. Enquanto pressionada, fecha e reabre o leque em ciclos de 3,2 s e retorna em 1,45 s ao soltar.
- **Crescendo** acelera pulsos de intensidade até um pico com reforço de branco em cerca de 3,28 s. Enquanto pressionado, recua e volta ao pico em ciclos de 4,4 s e retorna em 1,8 s ao soltar. Os pares de MOVEs percorrem arcos defasados e o pulso avança mesmo quando a intensidade recua. Ambos usam as cores originais ou da paleta ativa, preservam o andamento e respeitam o geral.
- **Fumaça** abre os mesmos controles de Cores. Ao reconectar, eles permanecem na aba do próprio aparelho, mesmo que a mesa esteja em outra página. Ajuste Ventoinhas e Ejeção separadamente. Recolher o painel ou mudar de aba mantém a emissão. Para interromper, zere a ejeção ou use **Parar fumaça**.

Em **diagnostico.html**, acompanhe a conexão, a atividade do motor, a ressonância publicada e as reconexões. Para acompanhar o último pedido de ressonância da web, abra o diagnóstico antes, no mesmo navegador e origem. O histórico é local à sessão. Exporte antes de fechar. Só uma consulta iniciada após o pedido pode confirmar o alvo publicado pelo motor. Se a conexão cair ou passar 3,5 s, o pedido termina sem confirmação. O diagnóstico não verifica a saída física nem a paleta.

## Auditoria visual reproduzível

Com o cliente instalado em uma instância isolada, inicie uma cópia do projeto somente com Loopback interno. Execute no diretório deste guia, ajustando os caminhos e a porta.

```sh
python validar-palco.py --workspace /caminho/loopback.qxw --porta 9999 --saida /tmp/ievva-gui
```

O ensaio verifica a chave de Ministração dentro da moldura, o encaixe da roda RGBW e a posição de Velocidade com a paleta aberta. Abre o Chromium, testa os cinco temas em 390 × 844, 844 × 390, 800 × 1280 e 1280 × 800 e acrescenta quatro dimensões para Pulse, Dark Piano e White Piano. Confere as áreas de toque dos faders e do TAP BPM, os níveis individuais e o editor de posições. Salva 416 capturas e `geometria.json`. Cada linha contém o identificador da vista, a largura excedente e a lista de colisões ou cortes encontrados. Use também `validar-controle.py` para testar comandos em uma instância isolada.
