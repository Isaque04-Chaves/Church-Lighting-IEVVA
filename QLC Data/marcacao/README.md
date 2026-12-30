# Roteador de movimento • função 643

O nome desta pasta é histórico. A operação usa o roteador dos quatro BEAMs. Os controles sazonais A/B estão arquivados em [calibração](../calibracao/README.md).

## Caminho dos pedidos

1. O autostart do projeto chama 643. O prefixo da integração inicializa a seleção da borda e inicia 960 se necessário. Abertura dos MOVEs com feixe apagado, Uniforme e eixos em 170/0/127/0.
2. Os pads vivem no U4, os comandos e memórias no U3. Banco 38 para controles internos e as primeiras dez memórias, 41 reservado para compatibilidade, 42 para retorno, 43 para Corredor Central. O banco 45 publica as [seleções](../operacao/README.md) e o 44 fica reservado.
3. Cada memória tem pares de Pan e Tilt para 01, 02, 03 e 04. O roteador lê seus percentuais e as referências de precisão. O espelhamento inverte só Pan. O Tilt mantém o mesmo sentido nos pares.
4. A versão integrada escreve nos fixtures 510, 511, 522 e 523 de U5. O motor 960 mistura a base e dirige os aparelhos 10, 11, 22 e 23 de U1. O feedback atualiza a representação do pad e da seleção. Evite realimentar a saída final como se fosse um pedido manual.

## Responsabilidades e tempos

| Chamada | Efeito |
|---|---|
| 855–862, 874, 875, 891 | Onze posições. O foco manual usa 700 ms. |
| 382 e 389 | Referência física central e devolução ao controle independente, respectivamente |
| 638 / 639 / 640 | Par 1/4, par 2/3 e grupo A 1/2 espelhado com B 3/4 |
| 216 / 217 | Rampa de CH6 para acender ou apagar em 700 ms |
| 890 | Aleatório, 438 ms de movimento mais 625 ms de espera |
| 1040–1043 | Leque 6,4 s, Onda 5,6 s, Órbita 7,2 s e Cruzado 8 s. Aproximação de 1,55 s e amplitude gradual. |

Cada foco, o controle manual, o Aleatório e as quatro coreografias publicam o último pedido no atributo 6 do EFX interno 1100. Os valores 10–20 selecionam as onze memórias. O bit 64 permite repetir o mesmo pedido. O roteador só inicia o deslocamento depois da leitura estável dos oito percentuais. O apagamento cancela pedidos pendentes. As cenas publicam o foco junto com o brilho, sem uma segunda chamada atrasada.

Os canais 48–111 de U3 contêm as primeiras oito memórias e passam pela mistura HTP. O QLC+ pode ler zeros temporários antes de completar um quadro. O roteador compara o conjunto de oito eixos em instantes diferentes e exige uma confirmação adicional quando há zeros nesses canais. Não substitui o Tilt 0% de Teto por um valor anterior. Um novo comando durante a leitura cancela o destino antigo.

A entrada do pad em U4 precisa ficar estável por 40 ms. A sincronização usa essa mesma janela para enviar o pulso e o destino por U3. Enquanto a página está oculta, um pedido sem confirmação é repetido no máximo a cada 400 ms e fica suspenso durante o deslocamento. O retorno recente do destino anterior não assume o controle. Um movimento manual diferente continua cancelando a automação.

Os botões usam três atributos do EFX 992, sem aparelhos vinculados. O atributo 2 pede acender ou apagar (20/21), o 5 pede óptica ou estrobo (1–13) e o 6 pede roda de cor (30–37). O bit 64 alterna a cada toque para permitir repetir o preset. O roteador registra esses três valores antes da espera inicial. As cenas de Culto pedem brilho e Uniforme de forma independente.

Quando o roteador está parado, o comando que solicita a partida reserva o atributo de brilho com um código de 1 a 8 (Culto) ou 11 e 12 (Acender e Apagar). Esses valores não acendem a luz. Depois da espera de 600 ms, o emissor só publica o brilho se o roteador estiver ativo e a reserva ainda for sua. Um segundo toque substitui a reserva. Em operação normal não há essa espera.

Os índices 144/145 do banco 38 permanecem reservados. Não os use para novos pedidos. Na troca para Recepção, o monitor do QLC+ 5.3.1 mostrou um par antigo reaparecendo e acionando novamente a função 884. Para repetir o ensaio em cópia interna, use [validar-recepcao.cjs](../verificacao/validar-recepcao.cjs).

O valor isolado de uma barra avançada não descreve necessariamente o último preset aplicado. [Valores dos efeitos](../wiki/combinacoes-moves.md).

## Manutenção

Leia [roteador.js](roteador.js), [transformador](atualizar-roteador.py), [seleções](../operacao/README.md) e [vínculos](../ressonancia/integracao.json). A função incorporada inclui trechos do projeto e substituições da integração. Para uma comparação com os arquivos fonte, use `original_router` de `integracao.py` sobre os comandos decodificados. Preserve os destinos de espelho ao reincorporar.

[Escalas numéricas](../wiki/limites-graus.md) · [Memórias por aparelho](../wiki/focos-moves.md) · [Análise temporal](../ressonancia/ensaio-eixos.md) · [Verificação](../verificacao/README.md)
