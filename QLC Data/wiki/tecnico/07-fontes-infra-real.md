> **Fonte vigente:** [mapas oficiais recebidos em 14/10/2026](../canais-oficiais.md). A documentação de mapas ilustrativos abaixo é histórica. Estrobos 10CH, BEAMs 14CH, COB quente CH2/4 e frio CH3/5. CH6 dos BEAMs é dimmer confirmado pelo operador; CH7=0/251–255 contínua, 1–250 estrobo.

> **Estado vigente em 13/10/2026:** o mapa de 16 canais foi fornecido novamente pelo operador em imagem. Controles reativados nos mesmos endereços. A suspensão registrada abaixo é histórica; valores/faixas de efeitos e shutter ainda não informados.

> **Estado vigente em 13/10/2026:** o operador revogou o mapa dos MOVEs descrito abaixo. Perfil sem funções atribuídas; controles, cenas e ritmos desvinculados. Endereços mantidos, reserva de 16 canais até confirmação do modo. O mapa e comandos anteriores abaixo são referência histórica, não instrução de operação.

# Fontes e limites dos perfis

[Início](../../README.md) · [Mapa DMX](03-equipamentos-dmx.md)

Atualização: **05/10/2026**. Os cinco perfis ativos foram derivados das fontes recebidas. Um perfil convertido de um arquivo fornecido pela equipe não é automaticamente um perfil oficial do fabricante. Este é um anexo para o responsável técnico; a operação dos voluntários está nos capítulos de preparação e culto.

## Mapa operacional dos MOVEs — tabela de 16 canais solicitada em 12/10/2026

A pedido do usuário, o perfil passou a usar a tabela ilustrativa: CH1 Pan, CH2 Pan fino, CH3 Tilt, CH4 Tilt fino, CH5 velocidade, CH6 dimmer, CH7 shutter/strobo, CH8 roda de cores, CH9 gobo, CH10 rotação de gobo, CH11 prisma, CH12 rotação do prisma, CH13 foco, CH14 zoom, CH15 macros e CH16 controle/reset. Essa tabela substitui o mapa de cinco canais informado anteriormente, mas não é uma confirmação do fabricante nem um ensaio físico.

Os quatro aparelhos usam modo de 16 canais, mantendo endereços 201/221/241/261. Barras, cenas e ritmos comandam CH6; pads e centralizações CH1–4. Nesta revisão foram acrescentadas barras manuais para CH5 e CH7–14, em valores DMX 0–255, sem presets de cores/efeitos; CH15/16 permanecem sem comandos. Isso inclui shutter: ainda não há valor confirmado para abertura da luz. A seleção ACENDER apenas libera o dimmer, sem escolher cor ou abrir shutter. Instale o perfil atualizado junto do projeto e selecione o modo de 16 canais nos aparelhos.

As referências abaixo são históricas e não prevalecem sobre a tabela solicitada nesta revisão.

## Evidências utilizadas

| Aparelho | Fonte principal | Resultado |
| --- | --- | --- |
| PAR | [Manual SOG](../../../Info/DMX%20Manual/IMG_20261003_093958.jpg.jpeg), PAR 64 RGBW.fxt e duas capturas | SOG-1864F-1, modo 10 CH. Ordem dos dez canais confirmada pelo manual. |
| Move | MOV 230W.fxt, MOVING 230W 2.png e [correção manuscrita](../../../Info/DMX%20Manual/IMG_20261003_093829.jpg.jpeg) | 16 CH; Pan 9/10, Tilt 11/12. CH15 e CH16 sem descrição. |
| COB | COB 400W.fxt, COB 400W.png e [anotações](../../../Info/DMX%20Manual/IMG_20261003_093843.jpg.jpeg) | 8 CH; dois LEDs quentes e dois frios. Não possui RGBW no mapa fornecido. |
| Estrobo | STROBO 1000W.fxt e [manual 48+8 segmentos](../../../Info/DMX%20Manual/IMG_20261003_094007.jpg.jpeg) | 15 CH, com intensidade + RGBW e dez canais de efeitos. |
| Fumaça | FOG HAZER 1500W.fxt e FOG HAZET 1500w ( fumaça ).png | 2 CH: ventilador no 1, fumaça no 2. |
| Distribuição | [Manual do splitter](../../../Info/DMX%20Manual/IMG_20261003_094010.jpg.jpeg) e mapa de barras | Splitter 1/8 isolado; quatro linhas por barra. |

Os arquivos `.fxt` e as oito capturas estão em [From FreeStyle X2](../../../Info/From%20FreeStyle%20X2). A documentação anterior registra a leitura das quinze fotos. Nesta revisão editorial, foram usados esses registros, os perfis e o projeto vigente; não houve nova conferência física das etiquetas. Parte das fotos é documentação de endereçamento preparada para a igreja, não manual do fabricante.

## Conflitos resolvidos

- **Moves vigentes: 4 × 16 canais**, endereços 201/221/241/261, conforme a tabela ilustrativa solicitada posteriormente. A reserva anterior de 20 canais foi substituída por 16 canais ativos, mantendo os endereços e quatro lacunas livres por aparelho. O mapa não foi confirmado no fabricante; valores de funções discretas continuam pendentes.
- **PARs:** o projeto contém 20 aparelhos de 10 canais, nos endereços 001–191, ocupando 001–200. Os novos PARs 11–20 usam 101–191; modo e modelo precisam ser conferidos nos aparelhos.
- **Barra 2:** a tabela detalhada mostra FUM01 em 281, STB01 em 283, STB02 em 298, STB03 em 313, STB04 em 328 e FUM02 em 343. Uma tabela resumida contradiz esses limites; prevaleceu a tabela detalhada, sem sobreposição.
- **Identidade dos moves:** orçamento anterior dizia 200 W Vorlane; o pastor usa MOV 230W. O perfil segue o mapa MOV 230W recebido. Marca, revisão e potência física precisam ser conferidas na etiqueta; não foi inventado um fabricante. “IEVV - perfil local” identifica a origem da configuração.
- **Potência do estrobo:** arquivo diz 1000 W, nomes de imagens dizem 100 W e o manual declara 120 W. A identificação comercial foi preservada no perfil; não use “1000 W” para dimensionar circuitos sem conferir a etiqueta física.

## O que foi adaptado no projeto

- Endereços e canais conforme fontes; IDs dos aparelhos preservados. A console e suas funções foram reconstruídas; veja o guia 11.
- COB: neutro, quente, frio e misturas. O botão NEUTRO usa 190 nos quatro emissores como ponto inicial, não uma temperatura de cor medida.
- Moves: ligar/apagar luz e níveis por CH6. Não há comandos de roda de cores, shutter ou gobo; faixas ainda não fornecidas para o mapa ilustrativo atual. ACENDER libera o dimmer, sem escolher cor.
- Pan/Tilt reconhecidos como 16 bits. A console atual oferece quatro pads independentes, centralização e focos reservados para calibração; a sincronização automática anterior foi removida.
- Os seis ritmos foram desenhados para variar somente o dimmer do grupo e conservar as cores escolhidas. A API usada inicialmente nos testes retornava quadros intermediários. Duas baterias completas passaram medindo quadros finais no loopback; a liberação nos aparelhos continua pendente. Veja [validação](04-validacao-manutencao.md).
- Efeitos e programas internos ficam em zero nas cenas comuns. As cenas de operação não escrevem em reset/lâmpada, CH15/16 ou fumaça. O foco dos moves fica em zero, como no perfil recebido, até calibração.
- Layout 2D representa barras 1A/1B/2/3, mantendo espaçamento simétrico. Não é uma medição de instalação.

## Pendências específicas

1. Tabela completa do MOV 230W: faixas da roda de cores, gobos, prisma, macros, shutter, reset/lâmpada e CH15/16. Sem ela não podemos montar presets coloridos confiáveis nem comandos de manutenção.
2. COB: limites dos programas, strobe e reset; hoje temos nomes e ordem, não faixas completas.
3. Estrobo: o manual apresenta funções, mas não enumera os presets por valor nos canais de efeitos. Controle RGBW direto está mapeado; efeitos nativos exigem ensaio.
4. Fumaça: a captura configura ventilador 180–255 e fumaça 40–100; a equivalência exata com porcentagem não foi documentada. O painel atual tem barras conjuntas: 0 desliga; 1–100% mapeia para ventilação 180–255 e emissão 40–100. A emissão é contínua até zero/parada. Controladores nativos e observadores aplicam zero ao parar e sincronizam a barra. Não há gatilhos de fumaça nas cenas de culto nem nos ritmos.
5. Confirmar modos e endereços nos aparelhos, interface USB e limites físicos dos moves.

## Referência do formato QLC+

Os perfis são `.qxf`, com canais semânticos e modos numerados a partir de zero internamente. Os cinco perfis passaram novamente na nuvem pelo [esquema da versão 5.2.2](https://github.com/mcallegari/qlcplus/blob/QLC%2B_5.2.2/resources/schemas/fixture.xsd). Isso verifica o formato, não a equivalência física das faixas DMX. Instalação conforme [documentação oficial](https://docs.qlcplus.org/v5/fixture-definition-editor), diretamente na pasta pessoal Fixtures.

## Pendência de comportamento no motor

Os 30 padrões passaram em duas baterias completas no motor oficial, medindo quadros finais no loopback. As falhas anteriores vieram da leitura intermediária da API; veja o diagnóstico na página de validação. Isso cobre os cenários automatizados, sem confirmar todas as sequências possíveis ou uso prolongado nos aparelhos. Mantenha o uso de ritmos em ensaio até a liberação local. Esta pendência é separada da falta de tabelas de canais dos fabricantes.
