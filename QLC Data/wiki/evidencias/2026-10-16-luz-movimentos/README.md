# Acender/apagar na janela MOVIMENTOS

Botões 258/259 movidos para a quinta aba; vínculos 216/217 mantidos. Comandos internos 20/21 enviados ao roteador 643, que altera apenas CH6 dos quatro MOVEs e sincroniza as barras ao voltar ao avançado. Funções 216/217 deixam de depender de Input entregue a widgets ocultos. Nenhum fixture, perfil ou mapa de entrada/saída alterado em relação a 83ed0d6 (comparação estrutural/bytes).

QLC+ 5.2.2 real, Linux, cópia somente Loopback, sem saída física. Três verificações específicas: acender em 255, apagar em zero (demais 372 canais preservados), retornar ao avançado com cinco barras sincronizadas e retomar controle manual em 140. Mais 13 regressões de cenas, combinações, retomada manual, quatro opções de pisca e parada aprovadas. Auditoria estática com XSD oficial aprovada. Não houve teste nos aparelhos ou nova bateria de layouts web nesta revisão.

Prints nativos recapturados em wiki/imagens/console; guias e pacotes regenerados. Sem commit/push solicitado nesta alteração.
