# Vista 3D e palco virtual

| Recurso | O que mostra | Para que usar |
|---|---|---|
| Monitor DMX do QLC+ | Valores enviados à saída lógica | Localizar um dimmer, posição ou canal discreto no U1 |
| Vista 3D do QLC+ | Modelo, localização e feixes a partir do QXW e dos QXF | Ler direções relativas e relação entre os conjuntos |
| [Simulador HTML](../ressonancia/simulacao/index.html) | Desenho didático das vinte composições | Estudar repertório sem ligar a saída da mesa |

## Interprete a montagem

Use o conjunto completo de QXW, perfis e texturas. A montagem de referência considera a linha de PARs como fundo e os COBs e painéis no lado da frente. Pan 170 e Tilt 127 com finos em zero representam os feixes para baixo. A referência de direção em Pan 170 e Tilt 72 aponta para o lado dos COBs e painéis.

A orientação visual é tratada em `Monitor/FxItem`. O [registro do modelo](../simulacao/moves-3d.json) documenta os padrões visuais do QLC+ 5.2.2 de 360° e 270°. São parâmetros gráficos. No aplicativo, PAR e COB podem compartilhar `par.dae`. Painéis usam a categoria Strobe e máquinas de névoa usam Hazer.

Para a geometria da revisão em uso, leia sempre os itens atuais no QXW. Como a implantação é esquemática, a projeção, as dimensões e a resposta luminosa da tela servem a comparações relativas. Preserve os [focos dos aparelhos](focos-moves.md) ao ajustar uma representação visual.

**Estudo sem DMX** — abra a prévia HTML local, mantenha pausada e use +0,5 s para comparar fases. Já a vista 3D acompanha o QLC+ aberto. Para estudar sem enviar sinal ao palco, use uma [cópia isolada](../verificacao/README.md).

[Voltar ao guia](../README.md)
