# Interface para iPhone 16e — 17/10/2026

Revisão de UI para reduzir rolagem e tornar a troca de páginas direta. Área de referência: 390×844 CSS px; teste adicional em área útil reduzida de 390×664 e horizontal de 780×300, para considerar o espaço tomado pelas barras do navegador. Não é execução em iPhone físico.

- Quatro abas fixas numa linha: CULTO, PAR LED, OUTRAS LUZES e MOVIMENTO; sem abrir seletor.
- Feedback da conexão e PARAR EFEITOS/BLACKOUT sempre no topo. Alvos operacionais de pelo menos 44×44 px.
- Geral horizontal em CULTO; cenas compactas, sem legendas decorativas repetidas. Não há zoom global nem bloqueio do zoom manual.
- Pads de 176 px e posição/limites em seção expansível. No desktop, essa seção inicia aberta.
- Oito indicadores nativos PAN/TILT ENVIADO, antes ocultos na web, expostos compactamente e sem interação. São posição enviada pelo software, não medição física.

## Validação

36 layouts, seis verificações de toque/conexão, auditoria estática e teste específico de toque no fader horizontal aprovados. Abas conferidas por toque; abertura/fechamento dos ajustes conferidos; sem overflow horizontal. Cobertura atual: 135 elementos operacionais visíveis do XML (inclui oito leituras de posição e focos bloqueados), distribuição {'CULTO': 24, 'PAR LED': 25, 'OUTRAS LUZES': 47, 'MOVIMENTO': 39}.

Motor QLC+ 5.2.2, projeto atual de 855 funções e 233 widgets em cópia sem saída física, apenas Loopback interno preservado. Não modifica arquivo de iluminação, USB ou perfis. Testes anteriores nesta tarefa usaram também a base antiga e não substituem este relatório final.

[ CULTO vertical ](culto-vertical.png) · [ CULTO horizontal ](culto-horizontal.png) · [ MOVIMENTO vertical ](movimento-vertical.png) · [ MOVIMENTO horizontal ](movimento-horizontal.png).

Dados completos: `validacao-web.json`, `interacoes-iphone.json` e `auditoria.json`. Imagens são capturas diretas do navegador; estados e percentuais são exemplos da sessão de teste. Safari/iPhone físico, rede local e sincronização visual de todos os estados continuam pendentes.

## Atualizar no computador da mesa

Copie os quatro arquivos de `QLC Data/controle-web/` para a pasta Web usada pelo QLC+ e abra `/operadores.html?v=iphone17` no mesmo servidor. O HTML referencia CSS/JS próprios com a versão `20261017-iphone` para atualizar o cache. Use o IP/porta reais do computador.
