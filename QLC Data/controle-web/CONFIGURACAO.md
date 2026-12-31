# Instalar a mesa web no Windows

O QLC+ 5.3.1 no computador da igreja hospeda o painel e a conexão de comandos. O tablet ou celular precisa apenas de navegador e acesso à mesma rede autorizada. O endereço de exemplo usa a porta padrão 9999. Substitua a porta se a instalação usar outra.

## 1. Prepare o computador

1. Preserve a pasta do QXW que a equipe usa e os arquivos web instalados. Consulte [manutenção e retorno](../wiki/tecnico/04-validacao-manutencao.md).
2. Use o projeto e a pasta `controle-web` da mesma revisão. Em uma instalação nova, extraia o [pacote de operação](../pacote-operacao-ievva.zip) completo. Mantenha os oito QXF e a estrutura de pastas das texturas ao lado do QXW.
3. Localize o diretório **web** do QLC+. Identifique-o por conter **webaccess-v5.js** e **webaccess-v5.css**. O local varia com a instalação. A pasta do projeto e a pasta do servidor têm finalidades diferentes.
4. Abra um terminal em `QLC Data/controle-web`. Com Python 3, substitua o caminho de exemplo pelo diretório web encontrado e execute o instalador.

```powershell
python instalar-controle.py --web-dir "CAMINHO DA PASTA WEB DO QLC+"
```

O instalador verifica os dois recursos nativos e atualiza os arquivos IEVVA do [guia do cliente](README.md) que mudaram. Mantenha os recursos nativos no diretório. Use permissão administrativa apenas se exigida para gravar a pasta da instalação.

Confira o código de 12 caracteres exibido ao instalar. Ele identifica a revisão web pelo conteúdo. Após recarregar cada dispositivo, compare esse código na engrenagem de **Preferências** ou em `/diagnostico.html`. Para conferir os arquivos instalados sem alterá-los, execute o comando abaixo.

```powershell
python instalar-controle.py --web-dir "CAMINHO DA PASTA WEB DO QLC+" --verificar
```

## 2. Habilite o servidor

1. Abra uma instância do QLC+ com `infraestrutura-iluminacao-igreja-univ1.qxw`. Confira as cinco páginas da Virtual Console e deixe a mesa em operação. Mantenha a saída local da igreja.
2. No menu de rede, abra **Server setup / Configuração do servidor**. Verifique **Web server** e o estado **Running / Em execução**. Se estiver parado, use **Start server**. Confira a porta efetiva. O serviço Native server atende outro tipo de cliente.
3. Abra [operadores no próprio PC](http://127.0.0.1:9999/operadores.html). Aguarde **Conectado** e os controles habilitados. O endereço raiz `/` abre o painel nativo do QLC+. O caminho `/operadores.html` abre a mesa IEVVA.

## 3. Entre pelo tablet

No PC, use `ipconfig` e identifique o IPv4 do adaptador ligado à rede de operação. No navegador do tablet, use `http://IP-DO-PC:9999/operadores.html` substituindo o marcador. Salve o favorito. O PC pode estar cabeado ao roteador e o tablet conectado por Wi-Fi à mesma LAN. Dispositivos em rede de visitantes ou com isolamento entre clientes podem não alcançar o servidor.

Limite o acesso à rede privada e aos equipamentos autorizados. Confira o firewall do Windows para o QLC+ e a porta TCP usada. Evite publicação na internet e encaminhamento de porta no roteador. O PIN protege contra alteração acidental na apresentação. Ele não autentica a API do QLC+.

## 4. Identifique onde a conexão parou

| Sintoma | Ação |
|---|---|
| Conexão recusada também no PC | Confira processo, servidor web em execução e porta. Evite duas instâncias disputando a mesma porta. |
| Página nativa abre, painel dá 404 | Confira o caminho e reinstale na pasta web que contém os dois recursos nativos. |
| Funciona apenas no PC | Confira IPv4 atual, Wi-Fi correto, isolamento e regra de firewall. No tablet, 127.0.0.1 é o próprio tablet. |
| Abre mas pede versão compatível | Confira o QLC+ 5.3.1, o QXW em uso e os arquivos web da mesma revisão. Feche e reabra a página. Se necessário, limpe os dados desse site. |
| Sem texturas ou com controles antigos | Confira a revisão em Preferências. Execute a verificação, reinstale se houver divergências e recarregue os clientes. |
| Fica reconectando | Confira `/vc.json`, o serviço WebSocket `/qlcplusWS` e o [diagnóstico](../wiki/estabilidade-qlc.md). Assuma a operação no desktop. |

[Uso no celular](../wiki/13-interface-mobile-web.md) · [Acesso técnico e kiosk](../wiki/perfis-e-kiosk.md) · [Wiki](../README.md)
