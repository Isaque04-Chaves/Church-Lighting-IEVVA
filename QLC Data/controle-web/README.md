# Painel IEVVA • navegador

[Instalação e solução de acesso](CONFIGURACAO.md) · [Como operar](../wiki/13-interface-mobile-web.md) · [Diagnóstico](../wiki/estabilidade-qlc.md)

![Exemplos do painel no celular](../wiki/imagens/formacao/celular.png)

## Preferências no navegador

Abra a engrenagem no modo Operador. Escolha **Pulse** (ciano), **Studio** (âmbar) ou **Orbit** (violeta) e toque em **Fechar**. O navegador guarda a escolha localmente quando permitido. O PIN continua reservado ao acesso técnico. A vibração opcional depende do navegador e indica o toque, sem confirmar a saída DMX.

Em **Culto**, **Enviado** indica que o navegador enviou o pedido. **Selecionada** e a marca ✓ mostram a seleção informada pela mesa. Se a cena já estava selecionada, esse retorno pode ser a atualização periódica da mesma seleção. Confira o resultado no palco. **Sem confirmação** aparece após 3,5 segundos sem retorno da seleção pedida.

Em Ressonância, a barra segmentada representa a agitação da composição. Durante uma troca, a barra dourada indica o progresso. Confira o nome ativo e a marca de seleção. Os quatro pontos do TAP BPM acompanham o andamento informado pela mesa, com fase local estimada. Não identificam o compasso da música. A animação respeita a preferência de movimento reduzido do dispositivo.

## O que é compartilhado

O PC com QLC+ é a autoridade sobre a iluminação. Cada navegador monta a interface a partir dos dados reais da Virtual Console. As abas são locais. O código filtra mensagens `VC_PAGE` de navegação para evitar reconstruções de página no desktop e nos demais clientes. Comandos de cena, nível, posição, Tap e paleta vão à mesa. Acesso técnico vale só para a sessão que o liberou.

O cliente aguarda conexão e verificação da estrutura antes de liberar os controles. Ao reconectar, recupere o estado da mesa. Não reaplique automaticamente a última interação do usuário. Durante o culto, passe explicitamente o comando de um dispositivo para outro.

## Arquivos instalados

| Arquivo | Papel |
|---|---|
| [operadores.html](operadores.html) | Estrutura, bibliotecas nativas, painel, status, diálogo de acesso e referências de cache |
| [operadores.css](operadores.css) | Estilos responsivos, cores, indicadores, texturas incorporadas |
| [operadores.js](operadores.js) | Compatibilidade, adaptação da Virtual Console, seleções, níveis, velocidade, Tap, paletas e estados |
| [posicoes-moves.js](posicoes-moves.js) | Campos numéricos das onze memórias e sincronização de edição |
| [perfis-acesso.js](perfis-acesso.js) | Operador, acesso técnico local e retorno ao perfil inicial |
| [diagnostico.html](diagnostico.html) | Cliente de leitura e exportação local de eventos, separado da operação |

O [instalador](instalar-controle.py) exige os arquivos nativos `webaccess-v5.js` e `webaccess-v5.css`. A página usa o servidor da mesa, `/vc.json` e `/qlcplusWS`. Abrir operadores.html diretamente como arquivo não cria uma sessão de controle. Para estudo offline use o [simulador](../ressonancia/simulacao/index.html).

## Contrato da interface

- `operatorCompatibility` verifica a versão, ordem e grafia das páginas, escalas, pads, destinos e vínculos. A sequência é CULTO, CORES, RESSONÂNCIA, MOVIMENTOS, MOVIMENTO AVANÇADO. O perfil Operador oculta a última. Movimentos mantém Parar efeitos no cabeçalho e Padrão óptico em Efeitos.
- Pads 283/287/291/295, barras de memória 800–887 com máximo 100 e botões 900–910 são verificados em conjunto. Os indicadores 2004–2036 usam faixa interna 255. A apresentação traduz os valores relativos dos eixos.
- Acender/Apagar usa 258/259 → 216/217. O brilho dos quatro fica em 503. O botão 2290 chama a função 880. O slider de memória 880 é outro objeto. As quatro combinações de cor são verificadas em 2160–2163 → 876–879.
- O painel confere os estados disponíveis, cinco velocidades, Tap e indicadores. A grade com dez botões usa 2740–2749. A presença de botões originais 2660–2669 permite a grade completa. Preserve `resonancePresets` e a ordem usada pelo motor. Os LEDs distinguem seleção e transição. O andamento continua compartilhado quando o operador muda de aba.
- Em Cores, o slider Branco dos painéis atua só em W. O botão Branco usa o painel RGBW. O controle de fumaça permanece separado dos níveis de luz.

## Alterações seguras

1. Localize o botão pelo ID no QXW e compare a versão de `/vc.json` da cópia. Veja [rotas de comando](../wiki/revisao-comandos.md).
2. Atualize as regras web e os recursos gerados quando aplicável. As texturas vêm de `incorporar-texturas.py` e as amostras de paleta de `../ressonancia/paletas/gerar.py`. Atualize a referência de cache da página que carrega o recurso.
3. Instale em cópia isolada. Verifique desktop, tablet e celular em retrato e paisagem, legibilidade, rolagem até os controles inferiores e reconexão. Confira se o segundo navegador permanece na sua página e recebe o novo nível uma única vez.
4. Após Todos 100%, reduza separadamente geral, grupo e individual. Saia da página e retorne. Repita a verificação de branco isolado e do desligamento de borda. Consulte os [scripts de validação](../verificacao/README.md).

## Navegação compacta

Atualize o QXW e os arquivos web juntos. Os quadros nativos 3000 a 3002 organizam Culto, Cores e Movimentos. A web abre as seções localmente, mesmo se a mesa estiver em outra página do quadro. Teste os três grupos de Cores e confira em cada um os controles 471, 473 e 475 das duas máquinas. O seletor de velocidade reutiliza os comandos 2680 a 2684. O botão 3003 chama Parar efeitos em Movimentos.
