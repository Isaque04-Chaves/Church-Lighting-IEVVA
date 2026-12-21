# Como identificar a fonte correta

A referência de operação é a revisão em uso do [QXW](../../infraestrutura-iluminacao-igreja-univ1.qxw) com seus oito QXF. O mapa abaixo registra por que a leitura de um arquivo antigo pode divergir do painel.

| Informação | Origem e uso |
|---|---|
| Distribuição do palco | Fotografia do culto e relato da equipe. A [implantação](../07-fontes-infra-real.md) registra uma fileira de 16 PARs, MOVEs em dois pares, painéis e frente. |
| Modos | [Mapas de canais](../canais-oficiais.md) consolidados a partir das tabelas recebidas, dos perfis locais e das correções da operação. |
| Patch | `Engine/Fixture` no QXW. Consulte [ID por família](03-equipamentos-dmx.md) e [endereço por aparelho](../enderecos-dmx.md). |
| Fontes recebidas | [PAR](../../../Info/DMX%20Manual/IMG_20261003_093958.jpg.jpeg), [MOVE](../../../Info/DMX%20Manual/IMG_20261003_093829.jpg.jpeg), [COB](../../../Info/DMX%20Manual/IMG_20261003_093843.jpg.jpeg), [painel](../../../Info/DMX%20Manual/IMG_20261003_094007.jpg.jpeg), [distribuidor](../../../Info/DMX%20Manual/IMG_20261003_094010.jpg.jpeg) e [perfis FreeStyle](../../../Info/README.md). São registros de origem. |
| Movimentos | Memórias da Virtual Console e rotas incorporadas nas funções 643 e 960. Os arquivos de [calibração](../../calibracao/README.md) guardam versões anteriores. |
| Saída | SL1000 em Open TX a 30 Hz conforme o operador. O QXW portátil usa o plugin DMX USB, com nome e UID de dispositivo livres. |
| Rede | IPv4, porta efetiva, configuração de firewall e dispositivo USB associados pertencem ao PC da igreja. Os exemplos usam endereço de loopback ou marcador de texto. |

## Resoluções de divergências

- BEAM 230W em 14 canais. Pan/Tilt nos quatro primeiros canais, brilho em CH6, CH7 em zero para luz contínua. Cores fixas utilizadas em 0, 20, 55 e 110. A identificação comercial de todo o conjunto não se deduz de um rótulo local.
- COB em 8 canais. A correção do operador agrupa **CH2/3 quente e CH4/5 frio**. O estrobo está em 10 canais, com W em CH5. O slider de branco altera só W. O botão Branco também usa RGB.
- Fumaça em dois canais, ejeção primeiro e ventoinha depois. O modo de operação usa os dois aparelhos juntos.
- Para o patch atual, descarte instruções antigas de 20 PARs, estrobo 15CH e MOVE 16CH. Na análise histórica, leia o documento junto ao commit a que se refere.

Ao atualizar uma fonte, registre procedência, versão, equipamento, modo, canal, valores e responsável pela informação. Compare o efeito da mudança no QXF, na cena, nas rotas de software, no simulador e nos materiais de formação. Preserve o original recebido.
