# MOVIMENTOS — validação de 16/10/2026

QLC+ 5.2.2 / Qt 6.8.2, Linux, cópias isoladas somente Loopback. Sem saída USB ou aparelhos. Relatórios: combinações (13 verificações), focos (11), indicadores (18), graus/limites/grupos (23), edição/chamada web (3), layouts (35 com toque/conexão), auditoria estática (9 grupos, sete perfis no XSD oficial).

Gesto Tilt antes/depois: ações reais nos quatro sliders verticais via XTest, observando os canais DMX do motor. Na versão anterior, subir na metade inferior aumenta Tilt; na atual, subir na metade superior reduz Tilt. As metades diferem por causa do recorte dos limites. Pan permaneceu inalterado. Isso valida software/DMX; a resposta mecânica depende dos aparelhos.

Capturas nativas reais, sem redesenho, em [Movimentos](../../imagens/console/movimentos.png), [configuração](../../imagens/console/movimento-avancado-posicoes.png) e [efeitos manuais](../../imagens/console/movimento-avancado-efeitos.png). Cinco abas verificadas em janela normal, inclusive clique nativo entre as duas. Na inicialização --kiosk a lista de abas pode ficar com quatro itens; abrir normalmente a Virtual Console carrega as cinco. Nenhuma alteração no binário QLC+.

As cores e gobos das combinações usam faixas documentadas; sua aparência não foi calibrada. Sem novo teste de Holyrics, hardware ou persistência por Ctrl+S nesta revisão (os mesmos 64 widgets persistentes foram preservados). Guias e pacotes foram regenerados.

`preservacao.json`: comparado ao commit 71e31db, fixtures físicos, mapa de entrada/saída e seis perfis inalterados. Apenas a função existente 643 mudou; novas funções 863–873.
