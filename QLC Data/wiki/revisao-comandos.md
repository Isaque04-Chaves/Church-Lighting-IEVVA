# Do botão à saída • mapa para manutenção

A fonte da mesa é o QXW. Ele inclui controles, funções e scripts incorporados. Alterar um JS no repositório só altera o que roda na mesa depois que o conteúdo correspondente for incorporado. Para uma mudança de texto da wiki, mantenha o projeto intacto.

## Onde procurar

| Página nativa | Frame | Funções ou objetos de referência |
|---|---|---|
| Culto | 1 | Momentos 192–197, Luz Branca 198, Apagar 199, Todos 100% 880, geral 968 |
| Cores / PAR LED | 44 | Cores e apagar 200–207, bordas 627–632, seletor 899, cenas internas 892–897 |
| Cores / COB, Estrobos e fumaça | 44 | COB 208–211, painel Branco 212, barra de branco 898, ventoinhas 633, ejeção 635, parada 622 |
| Ressonância | 2600 | Motor 960, grade 1060–1069, velocidades 976–980, Tap 981, paletas 983–991, geral 969 |
| Movimentos | 2100 | Acender/Apagar 216/217, destinos 855–862, 874, 875, 891, Aleatório 890, coreografias 1040–1043, Padrão 873 |
| Movimento Avançado | 275 | Centro fixo 382, manual 389, sincronismos 638–640, roteador 643, 88 widgets de memória 800–887 |

A estrutura de referência tem **901 funções** (673 cenas, 187 scripts, 37 chasers e quatro EFX) e **626 widgets** (289 sliders, 157 botões, 94 rótulos, 81 frames, quatro pads e um SoloFrame). A árvore inclui controles internos além dos visíveis. Os totais são úteis para detectar remoções acidentais. Mudanças de grade autorizadas podem alterar os totais.

## Quatro caminhos para investigar

1. **Pregação.** Widget 15 chama 194. Localize a seleção em `operacao/selecoes.json`. A cena monta a base do U5 e pede Púlpito. Leia os oito sliders 824–831 e o roteador 643. A cena e a função manual 858 usam o mesmo pedido 13 no atributo 6 do EFX 1100. O motor 960 compõe a passagem e publica em U1. Uma chamada posterior de Ministro altera a direção sem substituir a cena.
2. **Branco do painel 03.** Compare o slider com a função 898 e o botão Branco 238 → 212. No espelho, examine o fixture 518. No monitor físico, leia U1 314–317. Mover a barra W deve preservar 314–316. Já a receita do botão Branco acende RGB e W. Em uma ressonância, a mistura de painel tem regra de branco própria.
3. **Rupture.** Botão 2740 → função 1060 → atributo 3 do EFX interno 982 → `resolveCommands` em 960. Leia a nova composição em `colecao.js` e os retornos em `resonanceFeedback`. Na saída, 2616 → 377 pede a base estática. O comando 965 de serviço é interno, sem botão de parada próprio.
4. **Todos 100%.** Widget 2290 → função 880. Libera Blackout, encerra efeitos, acende os MOVEs, sincroniza gerais e aciona as funções 881–883. A mudança do atributo 1 em 992 inicia `applyFullLevels`. Nos 24 dimmers de PARs, COBs e painéis, o motor guarda o nível anterior por aparelho e deixa de substituí-lo quando a base muda. Gravar 255 de forma contínua no espelho HTP impediria reduzir os níveis.

## Arbitragem e retorno

O autostart 643 mantém a direção manual e inicia 960. As fontes de MOVEs são ligadas aos IDs de espelho por `ressonancia/integracao.json`. A base fica no U5 e o motor compõe os 28 aparelhos de luz em U1. Os canais das máquinas de fumaça seguem a rota própria. O retorno de pads não entra na comparação da base dos 24 aparelhos de frente, fundo e painéis.

- **377** encerra ritmos, Aleatório e coreografias. O comando de saída alterna 0 e 16 no atributo 3 de 982. Os botões Luz contínua também usam 377.
- **389** libera foco, separa o sincronismo e interrompe a coreografia. Parar movimento, Independentes e Controle manual usam essa função em contextos diferentes.
- **873** recupera Uniforme e CH7 contínuo. **967** atua como sinal persistente de Blackout lido pelo 960. **622** termina a emissão, mantendo ventilação. **199** apaga o conjunto, desliga a borda e solicita a parada da fumaça.
- Ao estudar um pisca, compare o espelho com U1 e o momento da mudança. O QLC+ pode zerar temporariamente canais HTP enquanto combina os níveis. A leitura estável e a confirmação de zero evitam propagar um estado parcial.

## Inspeção em leitura, sem abrir o QLC+

Execute a partir de `QLC Data` com Python. A saída mostra a referência do botão na Virtual Console e a função que realmente é chamada. Troque o ID do botão para rastrear outro caso.

```python
from urllib.parse import unquote
from xml.etree import ElementTree as ET

root = ET.parse("infraestrutura-iluminacao-igreja-univ1.qxw")
ns = {"q": "http://www.qlcplus.org/Workspace"}
button = root.find(".//q:VirtualConsole//q:Button[@ID='2290']", ns)
fid = button.find("q:Function", ns).get("ID")
fn = root.find(f"./q:Engine/q:Function[@ID='{fid}']", ns)
print(button.attrib, fn.attrib)
print("\n".join(unquote(c.text or "") for c in fn.findall("q:Command", ns)))
```

Para uma Scene, examine `FixtureVal` e os pares índice/valor. Para um Chaser, siga os passos. Para um Script, use `unquote` uma única vez por comando. Para um EFX usado como banco, rastreie os atributos por escritor e leitor. Confira o diff por ID e o [roteiro de verificação](../verificacao/README.md).

[Wiki](../README.md) · [Seleções](../operacao/README.md) · [Roteador](../marcacao/README.md) · [Motor](../ressonancia/README.md)
