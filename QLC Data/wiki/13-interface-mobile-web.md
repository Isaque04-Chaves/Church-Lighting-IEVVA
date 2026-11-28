## Inter — revisão atual de tipografia / 17/10/2026

A interface agora usa **Inter**, com peso 500 nos botões/abas, 400 nos rótulos e 600 nos títulos/valores. Algarismos tabulares mantêm percentuais alinhados. A fonte está incorporada no CSS para operação sem Internet. A geometria e as molduras da revisão de alinhamento foram preservadas; as referências a Fira Code abaixo são históricas.

Após atualizar os quatro arquivos, use `/operadores.html?v=inter17`. [Prévias e validação](evidencias/2026-10-17-inter/README.md).

## Revisão de alinhamento — 17/10/2026

Letras menores com Fira Code, molduras uniformes e últimas linhas das grades preenchendo a largura disponível. A varredura conferiu cinco telas e ajustes avançados nas duas orientações, tablet e desktop: [capturas e 63 inspeções](evidencias/2026-10-17-alinhamento-fira/README.md). Sem alteração nos comandos da mesa. URL de atualização: `/operadores.html?v=alinhado17`.

# Revisão atual — controles juntos, sem subpainéis

**17/10/2026:** a paginação interna foi retirada conforme preferência do operador. As cinco abas principais permanecem. Botões compactos aparecem juntos; a rolagem é permitida se o conteúdo exceder a tela. MOVIMENTO AVANÇADO usa o layout contínuo anterior, com rolagem.

Tipografia **Fira Code**, incorporada no CSS. Instale os quatro arquivos da interface; a fonte não exige download externo. Nenhum comando DMX foi alterado.

[Instalação e atualização](../controle-web/README.md) · [Capturas e verificação da Fira Code](evidencias/2026-10-17-continuo-fira/README.md). Os registros abaixo descrevem revisões anteriores, preservadas para comparação.

---

# Interface web atual — cinco telas e painéis sem rolagem

**17/10/2026:** atualizada pela interface desktop mais recente. MOVIMENTOS contém os comandos/cenas dos MOVEs; pads, limites e configuração ficam em MOVIMENTO AVANÇADO, com aba curta AVANÇADO no celular.

As cinco abas permanecem no topo. Dentro de cada tela, setas e seletor fixo trocam os painéis. Botões e campos ficam na área visível, com paginação de grupos/formulários em vez de rolagem. Os controles gerais continuam no topo. Nenhuma calibração ou configuração DMX foi alterada.

[Galeria atual e relatório dos painéis](evidencias/2026-10-17-mobile-cinco-telas/README.md) · [Instalar interface](../controle-web/README.md).

Os textos e imagens abaixo documentam revisões anteriores e não representam a estrutura atual de cinco abas.

---

# Interface mobile web — guia inicial

> A galeria abaixo registra a revisão anterior de quatro abas. A versão atual tem MOVIMENTO AVANÇADO e MOVIMENTOS; veja a [nova operação](14-movimentos.md). Os hashes e datas das capturas antigas permanecem preservados.
**QLC+ 5.2.2 · tema azul escuro compacto · revisão visual de 15/10/2026**

A interface abre no navegador do celular e controla os mesmos widgets da Virtual Console do computador. As cinco páginas são CULTO, PAR LED, OUTRAS LUZES e MOVIMENTO AVANÇADO. O layout se adapta à orientação; não é necessário abrir outra página ao girar o telefone.

[Voltar ao manual](../README.md) · [Configurar QLC+ e celular](../controle-web/CONFIGURACAO.md) · [Instalar/atualizar interface](../controle-web/README.md)

## Galeria das cinco telas

As prévias mostram a área inicial em **390 × 844 px na vertical** e **844 × 390 px na horizontal**. A página inteira contém o restante dos controles por rolagem; nessas capturas completas, os ritmos foram expandidos para documentação. O topo mantém PARAR EFEITOS e BLACKOUT acessíveis.

São capturas reais do Chromium conectado ao motor QLC+ em uma cópia sem saída física, somente com Loopback interno. Não são fotografias de telefone real nem ensaio nos aparelhos. Valores, cores selecionadas e posições são exemplos da sessão de teste, sem recomendação de níveis.

## CULTO

Escolha uma cena de culto e ajuste o nível geral. O fade padrão é de 0,7 s. Na vertical, o geral fica acima das cenas; na horizontal, à direita. As cenas ficam em duas colunas. As cenas de culto comandam também o brilho dos MOVEs.

| Vertical — área inicial | Horizontal — área inicial |
| --- | --- |
| ![CULTO na vertical](imagens/web/mobile-azul/vertical-culto.png) | ![CULTO na horizontal](imagens/web/mobile-azul/horizontal-culto.png) |

[Página inteira na vertical](imagens/web/mobile-azul/vertical-culto-completa.png) · [Página inteira na horizontal](imagens/web/mobile-azul/horizontal-culto-completa.png)

## PAR LED

Escolha a cor e ajuste o nível dos 20 PARs pelo grupo. Bordas e velocidade ficam abaixo. As amostras de cor preservam sua identificação visual. Os ritmos podem ser expandidos; uso depende de liberação local.

| Vertical — área inicial | Horizontal — área inicial |
| --- | --- |
| ![PAR LED na vertical](imagens/web/mobile-azul/vertical-par-led.png) | ![PAR LED na horizontal](imagens/web/mobile-azul/horizontal-par-led.png) |

[Página inteira na vertical](imagens/web/mobile-azul/vertical-par-led-completa.png) · [Página inteira na horizontal](imagens/web/mobile-azul/horizontal-par-led-completa.png)

## OUTRAS LUZES

COBs e estrobos têm cores, níveis individuais e de grupo. A seção FUMAÇA reúne os controles existentes das duas máquinas. Os painéis seguem na vertical, inclusive com o telefone deitado, para preservar a legibilidade das barras.

| Vertical — área inicial | Horizontal — área inicial |
| --- | --- |
| ![OUTRAS LUZES na vertical](imagens/web/mobile-azul/vertical-outras-luzes.png) | ![OUTRAS LUZES na horizontal](imagens/web/mobile-azul/horizontal-outras-luzes.png) |

[Página inteira na vertical](imagens/web/mobile-azul/vertical-outras-luzes-completa.png) · [Página inteira na horizontal](imagens/web/mobile-azul/horizontal-outras-luzes-completa.png)

## MOVIMENTO AVANÇADO

Cada MOVE reúne pad e brilho; abaixo ficam posições numéricas e os oito focos, centralização, sincronismos, comandos de luz e ajustes existentes. Na vertical há um cartão por linha; na horizontal, dois. Configure os destinos no local antes de chamar os focos.

| Vertical — área inicial | Horizontal — área inicial |
| --- | --- |
| ![MOVIMENTO AVANÇADO na vertical](imagens/web/mobile-azul/vertical-movimento.png) | ![MOVIMENTO AVANÇADO na horizontal](imagens/web/mobile-azul/horizontal-movimento.png) |

[Página inteira na vertical](imagens/web/mobile-azul/vertical-movimento-completa.png) · [Página inteira na horizontal](imagens/web/mobile-azul/horizontal-movimento-completa.png)

## Densidade compacta

Fontes, espaçamentos, faders e pads foram reduzidos após uso no celular. O topo ocupa duas linhas na vertical e uma na horizontal; pads têm 210 px e botões operacionais mantêm pelo menos 44×44 px. Campos numéricos usam 16 px para evitar o zoom automático de foco no Safari. O zoom manual permanece disponível. As imagens desta galeria já mostram esta revisão.

Para atualizar, copie os quatro arquivos da interface novamente para a pasta Web do QLC+ e recarregue a página. O HTML novo inclui versão nas referências a CSS/JS. Se o navegador continuar usando o HTML antigo, abra `/operadores.html?v=compacto2` no mesmo servidor. As capturas enviadas pelo operador também mostravam Sem conexão: a redução de escala não resolve desconexão; confira servidor e rede separadamente.

## Preparação resumida

1. No computador, abra o projeto vigente `infraestrutura-iluminacao-igreja-univ1.qxw` no QLC+ 5.2.2 com os sete QXFs adjacentes. Confira as cinco páginas e o modo de operação.
2. Copie `operadores.html`, `operadores.css`, `operadores.js` e `posicoes-moves.js` para a pasta **web da instalação do QLC+**. Preserve `webaccess-v5.js` e `webaccess-v5.css` originais.
3. Habilite **Web server** no menu de configuração do servidor. Confira estado em execução e porta; a porta padrão é 9999 quando não sobrescrita.
4. Teste no computador `http://127.0.0.1:9999/operadores.html`, ajustando a porta. Espere Conectado e a liberação dos controles.
5. Conecte o telefone à mesma rede local. Abra `http://IP-DO-COMPUTADOR:PORTA/operadores.html` com o IPv4 real da mesa. Não use localhost no celular.
6. Confira as cinco páginas e experimente a rotação. Se houver atualização dos arquivos, recarregue o navegador. O computador precisa continuar ligado, com QLC+ aberto.

O [passo a passo completo](../controle-web/CONFIGURACAO.md) inclui instalação, firewall, localização do IP, autenticação e solução de falhas. Faça o primeiro ensaio em cópia sem saída física; a operação nos equipamentos depende de conferência e liberação do responsável.

## Espelhamento e comportamento

Os controles vêm de `/vc.json`, vinculados aos IDs do projeto nativo. A apresentação reorganiza os mesmos widgets, sem uma programação independente das cenas. Botões e barras continuam disponíveis ao girar o telefone; a página selecionada e os elementos são preservados.

| Página | Controles operacionais visíveis conferidos |
| --- | ---: |
| CULTO | 24 |
| PAR LED | 25 |
| OUTRAS LUZES | 47 |
| MOVIMENTO AVANÇADO | 31 |
| Total | 127 |

A contagem inclui os controles de topo de cada página e os focos visíveis que permanecem bloqueados. Fontes internas ocultas e SpeedDial interno não viram controles extras. No celular, expanda Ritmos para acessar os respectivos botões.

Quando a conexão cai, os controles são bloqueados. A interface tenta reconectar e conferir o projeto antes de liberar a operação, sem guardar comandos para enviar depois. Uma queda de rede não interrompe automaticamente o estado atual dos aparelhos.

## Limites e pendências

- Disponibilidade dos mesmos controles não comprova atualização visual bidirecional de todos os estados. Os pontos dos pads seguidores ainda não acompanham visualmente o pad que comanda o sincronismo.
- A digitação de posições é um complemento da web. O desktop oferece POSICOES para os oito focos; a web oferece EDITAR POSIÇÕES. [Limites em graus](limites-graus.md) são digitados no painel de navegador, inclusive no próprio PC da mesa; Pan −90°/+90° e Tilt −100°/0° por padrão. Após editar, salve no QLC+.
- BLACKOUT não para motores nem emissão de fumaça. Não use fumaça, ritmos ou movimentos apenas para testar a conexão.
- Telefone físico, Safari/iPhone, Wi-Fi da igreja e uso simultâneo da console com múltiplos celulares aguardam conferência local.

## Evidências e manutenção

Foram aprovados 28 layouts (cinco páginas em sete tamanhos), seis verificações de toque/conexão e auditoria estática do projeto. A cobertura compara os controles visíveis do XML com a interface, com ritmos expandidos. Isso não substitui ensaio físico.

- [Tema azul e cobertura da console](evidencias/2026-10-15-mobile-azul/README.md).
- [Layouts nas duas orientações](evidencias/2026-10-15-mobile-responsivo/README.md).
- [Origem e integridade das capturas](imagens/web/mobile-azul/README.md).
- [Como repetir as verificações](../verificacao/README.md).

Após mudar widgets, perfis ou interface, mantenha projeto e apresentação na mesma revisão; repita as verificações aplicáveis e atualize as capturas. Não interprete imagens desta página como aprovação de saída USB/DMX ou dos aparelhos.

## Revisão de toque e leitura —04/11/2026

Botões com texto mínimo12px e área de48px; porcentagens em16px. Duas colunas para cenas/efeitos em telas estreitas e três nas mais largas. Controles juntos, sem nova paginação, e brilho dos MOVEs no final da tela. [Registro de verificação e capturas](evidencias/2026-11-04-mobile-checkpoint/README.md).

[Correção de palavras e alinhamento05/11/2026: capturas e50 layouts](evidencias/2026-11-05-alinhamento-web/README.md).
