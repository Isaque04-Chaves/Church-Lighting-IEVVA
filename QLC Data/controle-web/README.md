# Controle da iluminação pelo navegador

[Galeria das quatro telas nas duas orientações e guia inicial na wiki](../wiki/13-interface-mobile-web.md).

O computador da mesa mantém o **QLC+ 5.2.2** aberto com o projeto vigente. O celular ou outro computador, na mesma rede, opera os mesmos controles pelo navegador. A console nativa continua sendo a referência principal; o celular é complementar.

[Passo a passo completo: QLC+, rede, celular e espelhamento](CONFIGURACAO.md).

A interface usa densidade compacta no celular, com topo reduzido e pads de 210 px. Após atualizar os quatro arquivos, recarregue; se necessário abra `/operadores.html?v=compacto2` para buscar o HTML novo.

O tema da interface é azul escuro; as paletas conservam as cores que identificam a luz.

## Instalar no computador da mesa

1. Extraia o [pacote de operação](../pacote-operacao-ievva.zip) inteiro e abra `infraestrutura-iluminacao-igreja-univ1.qxw`. Mantenha os sete QXFs junto dele.
2. Habilite o servidor web do QLC+ e confira sua porta.
3. Copie **quatro arquivos** desta pasta para a pasta **web** da instalação do QLC+: `operadores.html`, `operadores.css`, `operadores.js` e `posicoes-moves.js`. Preserve `webaccess-v5.js` e `webaccess-v5.css` originais. Copiar apenas ao lado do QXW não instala a página.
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
- **MOVIMENTO:** ACENDER/APAGAR MOVES, brilhos individuais/coletivo, pads e nove ajustes CH5–13. CH6 é dimmer; CH7=0/251–255 é contínua, 1–250 é estrobo. A roda de cores permanece em slider CH8, sem cores nomeadas não confirmadas. Reset CH14 não tem controle.
- **Sincronismo:** 1/4, 2/3 ou A=[1,2] × B=[3,4]. Centralizam primeiro; qualquer pad participante comanda. Apenas Pan é espelhado; Tilt permanece igual. INDEPENDENTES libera.
- **Posição e limites:** digite Pan/Tilt e seus limites de 0 a 100%, depois APLICAR. Os limites aceitam porcentagens inteiras; começam em **Pan 40–60%, Tilt 20–50%**, para os quatro MOVEs. Também podem ser alterados no desktop, em **MOVIMENTO → AJUSTES DOS MOVEs → LIMITES**; mesa e web compartilham os valores. Os eixos estão invertidos; aumentar a posição reduz o DMX. Os pontos dos seguidores não acompanham visualmente o pad que comanda.
- **Ritmos:** no celular, toque em Ritmos para expandir. Use somente após liberação no local. As cenas e ritmos não comandam os MOVEs.
- **PARAR EFEITOS** e **BLACKOUT** permanecem no topo ao rolar. GERAL e BLACKOUT continuam globais; BLACKOUT não para motores nem emissão de fumaça. Para encerrar, use APAGAR CULTO e APAGAR MOVES.

Os focos CALIBRAR continuam bloqueados até medição física. Os percentuais são ajustes do software, não uma recomendação de intensidade para o culto.

## Se a conexão cair

Os controles ficam bloqueados e nenhum comando é guardado para envio posterior. Ao reconectar, a página só libera a operação após recarregar e conferir o projeto. Se o arquivo estiver desatualizado/incompatível, aparece um aviso. A perda de conexão não apaga a iluminação nem interrompe a emissão contínua de fumaça: pare pela mesa ou após reconectar.

## Vertical e horizontal

A rotação adapta o layout sem recriar os controles. Na vertical, o nível geral fica acima das cenas e os três fades ficam lado a lado. Na horizontal de celular, seletor de página, conexão e controles gerais cabem numa linha; as cenas ficam em duas colunas e o geral à direita. MOVEs ficam em duas colunas. Os botões mantêm área mínima de toque; conteúdo adicional usa rolagem vertical.

Conferidas as quatro páginas em sete tamanhos (28 layouts), incluindo 667×375, 844×390 e 932×430 na horizontal. [Capturas e verificações](../wiki/evidencias/2026-10-15-mobile-responsivo/README.md).

## Espelhamento da Virtual Console

Todos os 127 controles operacionais visíveis do XML vigente foram conferidos na interface web: CULTO 24, PAR LED 25, OUTRAS LUZES 47 e MOVIMENTO 31. A disposição se adapta ao celular; fontes internas ocultas não viram controles extras e focos sem calibração continuam bloqueados. A cobertura inclui ritmos expandidos. Isso não comprova sincronização visual completa de todos os estados: os pontos dos pads seguidores ainda não acompanham o sincronismo. Consulte o [guia de configuração e limites](CONFIGURACAO.md).

## Verificação técnica

[Revisão e pendências vigentes](../wiki/revisao-comandos.md) · [Como repetir os testes](../verificacao/README.md).

Chromium foi conferido em 360 × 800, 390 × 844, 768 × 1024 e 1920 × 1080, com testes de toque, conexão e focos bloqueados. Telefone físico, Safari/iPhone e rede da igreja continuam pendentes. Os testes usam cópias sem saída física; não comprovam os aparelhos.

A interface usa widgets recebidos de `/vc.json`; a entrada numérica também usa os IDs internos dos limites do projeto. Instale projeto e apresentação da mesma revisão. A interface web original continua disponível no endereço principal do servidor.

Os controles 600–615 armazenam limites de 0–100; o roteador aplica a faixa de cada aparelho, inclusive nos grupos. Os campos e as alças de limite da página de operadores escrevem nesses mesmos controles. A janela nativa do pad permanece de curso completo, para não deixar uma restrição antiga ao ampliar os limites pelo desktop. Um par mínimo > máximo conserva a última faixa válida no motor. As leituras PAN/TILT ENVIADOS mostram o DMX após inversão: Tilt 20–50% no pad resulta em 80–50% na saída. Os limites não são ângulos nem uma calibração física.

[Guia dos operadores](../README.md)
