# Revisão de MOVIMENTOS — 17/10/2026

Base: commit f11592e do operador. Os 64 widgets de memória, 33 de limites, fixtures e mapa de entrada/saída foram comparados estruturalmente e preservados. As duas cenas foram somente renomeadas, inclusive editor/web e nomes das funções; comandos e IDs mantidos. Valores calibrados constam do relatório de preservação.

QLC+ 5.2.2 / Linux, cópias somente Loopback:

- Nove verificações: 64 valores carregados e oito cenas aplicadas com os valores calibrados, preservando demais canais.
- Treze verificações de combinações: somente as primeiras duas escrevem cor; as quatro restantes preservam CH8; CH12 não ativa colorido; manual pode assumir; repetição, quatro botões de CH7, Padrão e retorno aos pads preservam os canais fora do escopo.
- Web Chromium: 35 layouts, controles alcançáveis, toque e conexão, sem erros JS. Corrigida seleção de página do próprio validador (a aba avançada agora é índice 4).
- Auditoria estática: nove grupos, sete perfis no XSD oficial.

Prévia 3D: o perfil original tinha capacidades CH7 sem Preset. Acrescentados ShutterOpen em 0 e 251–255, StrobeSlowToFast em 1–250. Faixas/valores DMX preservados. A rotina C++ real FixtureUtils::shutterTimings (objeto da compilação QLC+ 5.2.2) foi chamada com 0, 1, 25, 90, 180, 250, 251 e 255; todos reconhecidos corretamente. Código do renderizador consultado: qmlui/mainview3d.cpp, qmlui/fixtureutils.cpp e qmlui/qml/fixturesfunctions/ShutterAnimator.qml. `shutter-interpretacao.cpp` mostra o ensaio; `shutter-interpretacao.txt` são os resultados. A temporização é a aproximação visual do QLC+, não a frequência física medida. Não houve validação visual de uma cena 3D completa nem teste nos aparelhos.

Prints nativos da Virtual Console recapturados, sem edição gráfica; valores visíveis são estado do ensaio, não calibração alterada no arquivo. Guias, materiais de impressão e pacotes regenerados. Nenhum commit/push solicitado nesta alteração.
