# Configurar QLC+ e celular

Referência: **QLC+ 5.2.2** e projeto `infraestrutura-iluminacao-igreja-univ1.qxw`. O computador executa o projeto; o celular abre a interface servida pelo próprio QLC+. Não é necessário instalar QLC+ no telefone.

## No computador da mesa

1. Baixe a mesma revisão do projeto e de `QLC Data/controle-web/`. Extraia o [pacote de operação](../pacote-operacao-ievva.zip) completo em uma pasta local. Mantenha os oito QXFs e a pasta de texturas da Ressonância junto do QXW.
2. Abra o QXW no QLC+ 5.2.2. Confira as seis páginas da Virtual Console **CULTO, PAR LED, OUTRAS LUZES, RESSONÂNCIA, MOVIMENTOS e MOVIMENTO AVANÇADO**. Entre em modo de operação para usar os controles. Preserve o patch e a configuração USB existentes.
3. Localize a pasta **web** da instalação do QLC+. Ela deve conter `webaccess-v5.js` e `webaccess-v5.css`. Não é a pasta onde foi extraído o QXW. O caminho depende de como o QLC+ foi instalado.
4. Execute o instalador abaixo a partir de `QLC Data/controle-web/`. Ele copia o painel para o QLC+. As dez texturas já vêm embutidas em `operadores.css`. Os arquivos originais `webaccess-v5.*` ficam na pasta. Se a instalação exigir permissão de administrador, use essa permissão somente para a instalação dos arquivos.

   ```text
   python instalar-controle.py --web-dir "CAMINHO DA PASTA WEB DO QLC+"
   ```

   Em uma instalação existente, execute novamente o instalador para atualizar o HTML, o CSS e os scripts. Abra o QXW da mesma revisão e recarregue a página no tablet ou celular.

5. No menu de rede do QLC+ 5.2.2, abra **Server setup / Configuração do servidor**. Selecione **Web server**, use **Start server / Iniciar servidor** e confira o estado **Running / Em execução**. A opção **Native server** atende outro tipo de cliente. Opcionalmente marque início automático. Os rótulos dependem do idioma instalado.
6. Confira a porta de escuta. A porta web padrão é **9999** quando não foi sobrescrita. Para iniciar por linha de comando, o QLC+ 5.2.2 aceita `--web --web-port 9999`; use esses parâmetros no executável da sua instalação junto do caminho do QXW. Se já houver uma instância na porta, não abra outra disputando a mesma porta.
7. No navegador **do computador**, abra `http://127.0.0.1:9999/operadores.html`, substituindo a porta se necessário. Espere **Conectado** e a liberação dos controles. Se der 404, confira o diretório usado pelo instalador. A página inicial em `/` é a interface original do QLC+.
8. Conecte o computador à rede local da igreja, por cabo ou Wi-Fi. No Windows, abra o Prompt e use `ipconfig`: anote o **IPv4 do adaptador conectado**, por exemplo `192.168.1.50`. Esse endereço é um exemplo; use o endereço real do computador.
9. Se o firewall solicitar, permita o QLC+/porta TCP escolhida na rede privada local. Não é necessário abrir portas do roteador para a Internet. Mantenha o computador ligado, com QLC+ aberto e sem suspensão durante a operação.

## No celular

1. Conecte-se ao Wi-Fi da **mesma rede local** do computador. Evite a rede de convidados se ela bloquear comunicação entre clientes. O computador pode estar no cabo e o celular no Wi-Fi do mesmo roteador.
2. Abra Chrome ou Safari e digite `http://IP-DO-COMPUTADOR:PORTA/operadores.html`. Exemplo: `http://192.168.1.50:9999/operadores.html`. Não use `localhost` nem `127.0.0.1` no telefone: eles apontam para o próprio celular.
3. Se a autenticação do QLC+ estiver habilitada, use o usuário e a senha configurados pelo responsável. Espere **Conectado**, a conferência do projeto e a liberação dos controles.
4. Navegue pelas cinco páginas no seletor superior. Expanda **Ritmos** para ver os respectivos botões. A sexta página, Movimento Avançado, fica no acesso técnico.
5. Após atualizar a interface, recarregue a página; se o tema antigo persistir, limpe os dados/cache desse endereço. Opcionalmente adicione o endereço à tela inicial. Isso é um atalho: o computador continua necessário e a interface não opera offline.

## Conferir o espelhamento

Os controles são construídos a partir de `/vc.json` do QLC+, usando os IDs da mesma Virtual Console; não há uma segunda programação independente de cenas. A posição dos controles se adapta ao telefone.

| Página | O que conferir |
| --- | --- |
| CULTO | Cenas, brilho geral e ritmos |
| PAR LED | Cores e nível dos 16 PARs, bordas/velocidade e ritmos |
| OUTRAS LUZES | Cores, níveis individuais e de grupo, ritmos e controles existentes de fumaça |
| RESSONÂNCIA | Dez estados, [Tap BPM](../ressonancia/README.md#tap-bpm), cinco velocidades fixas, Intensidade Geral e Parar |
| MOVIMENTOS | Cenas de posição, cores, efeitos, acender, apagar e brilho dos quatro MOVEs |
| MOVIMENTO AVANÇADO | Quatro pads, centralização, sincronismos e edição de posições no perfil técnico |
| Demais abas | PARAR EFEITOS e BLACKOUT no topo |

A exigência é espelhar todos os **controles operacionais visíveis** da console. Fontes internas ocultas, controles fora da tela e o SpeedDial interno não se tornam comandos extras no celular. Os focos reservados mantêm o bloqueio. A verificação de navegador compara os controles visíveis do XML com os elementos disponíveis em cada página, inclusive ao expandir os ritmos.

**Limites atuais:** compartilhar os mesmos comandos não significa reproduzir cada indicação visual instantaneamente. Os pontos dos pads seguidores não acompanham visualmente o pad que comanda o sincronismo; a digitação numérica complementa a edição dos focos no desktop. Os limites gravados no projeto continuam ativos, sem campos para editá-los na web; posições de cada foco são editadas na área POSICOES da mesa ou EDITAR POSIÇÕES da web e gravadas com Salvar no QLC+. Não se deve interpretar o último botão tocado como confirmação de luz física. Sincronização visual completa entre console e múltiplos celulares ainda precisa de validação no local.

Faça primeiro o ensaio em uma cópia sem saída física. No local, com o responsável e apenas nos recursos liberados, confira uma cena e um nível pelo celular e depois pelo computador. Confira retorno de estados e reconexão. Não use fumaça, ritmos ou movimentos só para testar a rede. Safari/iPhone, telefone físico e Wi-Fi da igreja ainda aguardam ensaio.

## Resolver problemas

| Sintoma | Conferir |
| --- | --- |
| Não abre nem no computador | Servidor Web em execução, porta e instalação do QLC+ |
| Abre no computador, mas não no celular | IPv4 correto, mesma rede, firewall e isolamento de clientes/convidados |
| 404 em operadores.html | Os seis arquivos foram copiados para a pasta web usada pela instalação ativa |
| Conecta, mas controles ficam bloqueados | QLC+ 5.2.2 e projeto/interface da mesma revisão; leia o aviso da página |
| Alterações não aparecem | Recarregar página/cache; conferir se foi atualizada a instalação realmente aberta |
| A tela responde, mas aparelhos não | Saída USB/DMX e liberação local com o responsável; conexão web não comprova saída física |
| Sem conexão após funcionar | Computador suspenso, QLC+ fechado, IP alterado ou queda de Wi-Fi; a página bloqueia e tenta reconectar sem guardar comandos |

BLACKOUT não para motores nem emissão de fumaça. Queda de Wi-Fi também não interrompe a emissão: use os controles da mesa conforme o procedimento de operação.

## Diagnóstico durante o culto

Atualize o QXW e execute novamente o instalador acima. Na mesa, abra
[Diagnóstico](http://127.0.0.1:9999/diagnostico.html). No tablet, troque
`operadores.html` por `diagnostico.html` no endereço da mesa. A página só
consulta dados. Mantenha-a em primeiro plano num dispositivo durante o ensaio.
Antes de recarregar ou fechar, exporte o JSON com os horários em UTC. As últimas
3.600 amostras e mudanças de estado ficam apenas na memória desse navegador.

| Indício | Como investigar |
|---|---|
| Conexão perdida ou resposta lenta | Compare o tablet com a mesa. Verifique Wi-Fi e servidor web. O tempo de ida e volta inclui o navegador. |
| Sem atualização do motor | Confirme a versão do QXW e se a função 960 está rodando. O alerta aparece após 3,5 s sem avanço da sequência. |
| Atraso no motor | Houve intervalo superior a 80 ms. Compare o pico de cálculo com o de intervalo e a carga do PC. |
| Leitura instável | O motor detectou instabilidade na cópia interna dos canais. Registre a cena e o horário para reproduzir. |
| Blackout ativo | Confira a função 967 e a intenção do operador antes de liberar a luz. |
| Motor ativo durante uma queda | Compare com o Monitor DMX. Se os valores seguem corretos, verifique saída USB, SL1000, cabo e terminação. |

A função 960 publica aproximadamente uma janela por segundo. O alvo de 25 ciclos/s
é do motor de software. A frequência física de saída é independente. O cálculo
exclui a espera e a própria publicação. Os picos em ms e contadores saturam em
255 (indicados por +). Uma aba suspensa ou rede lenta pode perder janelas.
