# Calibração e recuperação de versões

A posição vigente é a salva no QXW da equipe. As pastas datadas são referências de versões específicas. Mantenha cópias e hashes originais. Uma mudança autorizada recebe novo registro com revisão de origem, motivo, itens alterados e método de recuperação.

| Acervo | Finalidade |
|---|---|
| [17/10 · e7c9add](2026-10-17-e7c9add/) | Referência anterior da transformação dos eixos e memórias iniciais |
| [04/11 · bcb3326](2026-11-04-bcb3326/README.md) | Dez destinos confirmados pelo responsável, 80 coordenadas e perfis de referência |
| [09/11 · 730cf65](2026-11-09-marcacao-730cf65/) | Primeira configuração registrada da marcação temporária |
| [15/11 · 2a168a4](2026-11-15-software-2a168a4/) | Base de comparação de software, distinta do levantamento de posições |
| [28/11 · backup da marcação](2026-11-28-backup-marcacao/) | Acervo de recuperação isolada do recurso A/B |

Os JSON `extensao-*` e `referencia-software-*` são insumos de comparação. O nome de um manifesto pode citar recursos antigos ou tempos anteriores. O tempo ativo de foco manual é 700 ms. A grade atual contém onze posições, inclusive Corredor Central. Veja a [tabela completa](../wiki/focos-moves.md) e a [planilha](../wiki/ficha-focos-moves.csv).

## Preservar a mesa

1. Identifique o arquivo aberto pelo operador e guarde o QXW junto aos QXF, texturas e revisão. O Ctrl+S do QLC+ grava a cópia local. Verifique a árvore antes de qualquer sincronização.
2. Leia os 88 widgets 800–887 em ordem numérica. Os primeiros 80 pertencem ao banco 38. Os últimos oito pertencem ao 43. Compare também canais, metadados de precisão, endereços, saídas e transformações da função 643.
3. Em conflito de Git, recupere a intenção de cada lado por objeto. Para um único foco, preserve os demais e transporte só os oito valores do destino solicitado. Preserve o patch e as edições mais recentes da equipe.
4. Atualize a ficha e o relatório de mudança. Para alterações operacionais, siga [geração](../../CONTRIBUTING.md) e [verificação](../verificacao/README.md). Nunca edite um backup para fazer passar a comparação.

**Escopo de retorno** — recuperar um destino, recuperar a grade dos botões e restaurar o projeto inteiro são ações diferentes. Confirme o escopo pelo pedido. Os marcos globais estão no [contexto](../../CONTEXTO.md).
