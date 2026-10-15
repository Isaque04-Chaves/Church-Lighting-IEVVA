# Pan/Tilt em porcentagem na Virtual Console nativa

QLC+ 5.2.2 / Qt 6.8.2, Linux. O projeto anterior tinha percentuais numéricos somente na página web. Agora MOVIMENTO também mostra **PAN ENVIADO / TILT ENVIADO**, abaixo dos quatro pads, sem precisar abrir navegador para consultar.

## O que significam os valores

A leitura acompanha o comando DMX de 16 bits que o software envia a cada aparelho, inclusive aos seguidores espelhados e após aplicar limites. A escala 0–100% segue a faixa 0–255 do QLC+ (0–65280 em 16 bits); os números são arredondados para porcentagem inteira. Não mede o ângulo/posição física do motor.

Abertura em 0%/0%; centralização em 50%/50%. Com os eixos invertidos, os percentuais enviados podem diferir dos campos web de posição do joystick. O pad e os campos web continuam sendo os comandos de posição. Os novos indicadores não comandam equipamentos; tentativas de ajustá-los alteram apenas marcadores sem DMX e a leitura correta é reposta.

## Implementação

O modo Monitor padrão do slider pode escrever em canais ao ser manipulado. Por isso ele não foi usado no resultado final. Os oito widgets Adjust de leitura se ligam apenas aos scripts 847–854, sem FixtureVal/canais/setFixture. O roteador 643 publica os valores de posição nos atributos desses marcadores; todos os movimentos continuam nos canais e rotinas anteriores.

No QLC+ 5.2.2, o primeiro override de cada marcador é 128. O valor mínimo interno do widget é 1 (exibe 0%), evitando que o próprio slider pare o marcador ao chegar ao mínimo. A transformação da porcentagem compensa essa faixa, mantendo o arredondamento visível correto. O roteador recupera marcadores interrompidos e só atualiza o atributo quando há diferença. Não houve alteração do código do QLC+, perfis ou patch.

A tela continua em 1540×850. Pads e barras individuais mantêm seus tamanhos; botões/grupo foram reposicionados e os nove ajustes CH5–13 foram reduzidos em altura para acomodar as leituras. A interface web oculta os quadros nativos duplicados e mantém os campos percentuais existentes.

## Evidências

- [percentuais.json](percentuais.json): 18 verificações de leitura 0/1/2/25/50/75/100%, centro, todos os pads participantes dos três sincronismos, Tilt igual, ausência de alteração de qualquer canal físico ao ajustar os oito indicadores e retomada dos marcadores.
- [moves-fades.json](moves-fades.json): 24 regressões de pads, bytes finos, centros, sincronismos, limites, CH5–13, ACENDER/APAGAR e fades.
- [estrutura.json](estrutura.json): oito grupos estáticos, incluindo ausência de canais DMX nos indicadores, 855 funções, 233 widgets, 102 scripts compiláveis, sete perfis XSD, referências e pacote atual.
- [web/validacao-web.json](web/validacao-web.json): layouts e operação web com os indicadores nativos ocultos.
- [movimento-nativo.png](movimento-nativo.png): captura real da Virtual Console nativa em 1680×1050, sem saída física.
- [preservacao.json](preservacao.json): comparações com a versão publicada e hashes de origem/cópia/captura.

As tentativas anteriores de implementação foram descartadas: monitor de canal permitia override; publicação do atributo original não substituía o override do widget; marcadores em mínimo zero eram parados pelo slider. A implementação final usa apenas atributos de marcadores sem canais, com mínimo interno 1 e recuperação testada. Os resultados JSON referem-se à implementação final.

Nenhuma interface USB, movimento de aparelho, emissão de fumaça ou reset físico foi acionado. Os demais ensaios físicos continuam pendentes. Não foi repetida a bateria dos 28 ritmos, pois seus comandos e cenas foram preservados; a comparação estrutural distingue essa ausência de um novo teste funcional.

[Como repetir os testes](../../../verificacao/README.md).
