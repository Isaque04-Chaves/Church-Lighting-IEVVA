> **MOVEs:** controles manuais de luz, intensidade e movimento juntos na tela MOVIMENTO. Cenas/ritmos não alteram os MOVEs; os grupos espelham somente Pan, com Tilt igual.

> **Fades:** três botões na tela CULTO: Rápido 0,8 s, Padrão 1,6 s e Lento 3,2 s. Valem para as transições de cenas e cores em todas as abas; selecione antes de trocar a cor/cena.

> **Versão atual:** mapas oficiais 10CH/14CH/8CH, fade 1,6 s e três sincronismos. Posição e limites dos BEAMs em campos de 0–100% na tela MOVIMENTO pelo navegador, ligados aos joysticks nativos. [Mapas vigentes](../wiki/canais-oficiais.md).

# Controle da iluminação pelo celular

O computador da mesa mantém o QLC+ 5.2.2 aberto. O celular usa o navegador, na mesma rede, para operar as mesmas cenas e controles do projeto. Não precisa de aplicativo no celular.

## Preparar no computador da mesa

1. Abra **infraestrutura-iluminacao-igreja-univ1.qxw** no QLC+ **5.2.2**.
2. Habilite o servidor web do QLC+ e confira a porta configurada.
3. Instale os três arquivos **operadores.html**, **operadores.css** e **operadores.js** na pasta **web** da instalação do QLC+, junto de **webaccess-v5.js** e **webaccess-v5.css**. Preserve os arquivos originais. Não coloque os arquivos apenas ao lado do `.qxw`: ele não incorpora a página web.
4. Com Python disponível, o auxiliar faz a cópia e verifica a pasta de destino:

   ```text
   python instalar-controle.py --web-dir "CAMINHO DA PASTA WEB DO QLC+"
   ```

5. No celular, abra **http://IP-DO-COMPUTADOR:PORTA/operadores.html** e espere aparecer **Conectado**. A porta e o IP são os do computador da mesa; não são os do celular.

Se necessário, permita o acesso à porta do QLC+ no firewall do computador apenas na rede local. Use a autenticação e as permissões do servidor QLC+ quando configuradas. Esta página usa o servidor existente; não oferece uma segunda autenticação. Não é necessário publicar a mesa na internet.

## Operar

- Escolha **CULTO**, **PAR LED**, **OUTRAS LUZES** ou **MOVIMENTO** no topo.
- **PARAR EFEITOS** e **BLACKOUT** ficam no topo mesmo ao rolar a página.
- Em **PAR LED**, cada cartão reúne as cores e o nível daquele aparelho. **TODOS OS PAR** fica ao final.
- Em **OUTRAS LUZES**, role até o grupo desejado.
- No celular, toque **Ritmos** para abrir os padrões. A seção começa recolhida para dar espaço às cenas e aos ajustes.
- Em **MOVIMENTO**, use **CONTROLE MANUAL / LIBERAR FOCOS** antes do pad. **CALIBRAR** permanece bloqueado.
- Se aparecer **Sem conexão**, os controles ficam bloqueados. Espere reconectar e confira a mesa; os comandos feitos sem conexão não são guardados para executar depois. A perda do celular não apaga nem para automaticamente a iluminação.

Use ritmos e movimento nos aparelhos somente após o ensaio e a liberação do responsável. Os percentuais exibidos não são uma recomendação de brilho para o culto.

## O que já foi conferido

Chromium em telas de 360 × 800, 390 × 844, 768 × 1024 e 1920 × 1080, usando o QLC+ real e uma cópia sem Input/Output. Foram conferidos layout, controles por toque, conexão, focos bloqueados e comandos gerais. Não houve teste em telefone físico, Safari/iPhone, rede da igreja ou interface USB-DMX.

O layout usa os widgets e IDs recebidos do QLC+, sem duplicar funções no projeto. Ele exige o QLC+ 5.2.2 e as quatro páginas vigentes. A interface web padrão continua disponível no endereço principal do servidor.

## Repetir a validação técnica

O auxiliar **validar-controle.py** requer Python, lxml, Playwright e Chromium. Inicie o QLC+ com uma cópia sem Input/Output e um servidor web local antes de executar. Ele exige essa cópia como argumento e grava capturas/relatório na pasta indicada:

```text
python validar-controle.py --porta 18766 --workspace /CAMINHO/copia-sem-saida.qxw --saida /CAMINHO/relatorios
```

[Guia dos operadores](../README.md) · [Evidências desta revisão](../wiki/evidencias/2026-10-06-console-web/README.md)

## Ampliação para 20 PARs — 12/10/2026

O projeto vigente fornece um único cartão PAR e uma barra para os 20 aparelhos; são 20 faders no conjunto. A apresentação web lê esses controles diretamente do arquivo; mantenha os mesmos arquivos de apresentação instalados. [Captura histórica da revisão individual](../wiki/evidencias/2026-10-12-20-pars/web/390-1.png) · [Validação atual](../wiki/evidencias/2026-10-12-20-pars/README.md).

## Grupo único e CAUDA

Atualize operadores.js e operadores.css no computador da mesa junto do projeto: a apresentação agora usa o grupo único de PARs e reconhece o sétimo ritmo CAUDA. [Validação vigente](../wiki/evidencias/2026-10-12-grupo-cauda/README.md).

## Fumaça

Em OUTRAS LUZES, VENTOINHAS e EJECAO DE FUMACA controlam ambas as máquinas. A emissão é contínua até zerar a barra ou PARAR FUMACA; a barra volta a zero ao parar. Atualize operadores.js/css junto do projeto. Perda de conexão não interrompe emissão; operar a parada pela mesa.

## Bordas e fades

PAR LED ganhou BORDA OFF, cinco funções e VELOCIDADE BORDA para o grupo inteiro. Reinstale operadores.js/css junto do projeto atualizado. As cenas RGB usam fade de 1,6 segundos, e os ritmos usam rampas nativas. As luzes começam em 100%, com fumaça/ventilação em zero.

MOVIMENTO inclui AJUSTES DOS MOVES com nove barras DMX para os quatro aparelhos juntos: velocidade, shutter/strobo, cores, gobo, rotações, prisma, foco e zoom. São ajustes manuais em 0–255; confirmar resposta dos aparelhos. Macros e reset não têm acionamento. Reinstale operadores.js/css para ver o quadro.

A console nativa Full HD é a referência principal do layout. O celular é uma interface complementar, sem ditar a geometria da mesa. Fumaça agora usa VENTOINHAS e EJECAO DE FUMACA para ambas as máquinas; PARAR FUMACA zera também a barra de ejeção. Perda de conexão não cancela emissão contínua: parar pelo QLC+ ou zerar a barra.

Em MOVIMENTO, SINCRONIZAR MOVES oferece 1/2, 1/4, 2/3, 3/4 e 1/2/3/4. Qualquer pad do grupo controla os membros; INDEPENDENTES libera. Os pontos dos seguidores não se reposicionam automaticamente.

Estrobos: doze opções de cor/apagar na coluna. PULSO SUAVE usa curva contínua e ÂMBAR inclui branco.
