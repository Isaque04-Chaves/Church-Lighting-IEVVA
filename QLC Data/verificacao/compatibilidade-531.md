# IEVVA • Relatório de compatibilidade com QLC+ 5.3.1

**Em operação** — A mesa foi atualizada para o QLC+ 5.3.1. Esta é a única versão homologada para o painel e os novos ensaios. A comparação abaixo é o registro histórico da migração. Os ensaios de software não estabelecem se os fechamentos inesperados foram resolvidos.

## Ambiente e escopo

Referência do projeto antes da revisão em `2a26540`. Ensaios curtos em Linux com QLC+ 5.2.2 e 5.3.1, Qt 6, Chromium e cópias separadas com apenas Loopback interno. Oito perfis locais. Sem DMX físico, Art-Net, mudança de frequência da interface USB ou teste prolongado. [Histórico oficial da versão](https://github.com/mcallegari/qlcplus/blob/QLC%2B_5.3.1/debian/changelog-v5).

## Motor e encerramento de funções

- Das 938 funções, apenas o script 960 mudou. A comparação do XML com a revisão de origem confirmou a preservação dos demais componentes e IDs. O ZIP de operação foi regenerado e conferido com o QXW.
- O motor compara os canais dos primeiros 24 aparelhos diretamente, sem serializar todo o conjunto em JSON a cada ciclo. Copia a referência quando necessário e ignora o retorno dos pads. A confirmação de uma intervenção manual continua exigindo seis ciclos consecutivos. O filtro de zeros transitórios passou a usar índices numéricos, dispensando listas de canais e chaves de texto criadas a cada leitura. Não foi medido ganho global de CPU ou latência.
- Foram revisados 223 scripts. As 145 ocorrências de `stopOnExit(false)` estão em 143 scripts. Apagar Luzes e Rotear Pads dos MOVEs têm duas cada. Dos 143, 87 contêm chamadas de início de função e 56 não as contêm. Outros 35 scripts iniciam funções sem essa diretiva. As duas versões distinguem funções que devem continuar após o fim do script. Alterar essa política em lote poderia interromper cenas e roteadores. Foram preservadas as regras de encerramento. As referências numéricas explícitas de início, parada, estado e atributos foram verificadas. A análise estática não cobre todas as escolhas dinâmicas.
- Os 37 Chasers usam duração por passo. Foram conferidos 276 passos, sua ordem, durações e referências. Mantidos os tempos atuais e o TAP BPM, sem reativar o motor de compasso.
- Os EFX 968 e 969 guardam níveis gerais, 982 guarda comandos e BPM, 992 guarda dados de controle e paleta e 1100 atende à operação Performance. Nenhum tem aparelhos vinculados. Alterar suas curvas ou fades não melhoraria a movimentação física.

## Interface e verificação

A página Ressonância mudou de ID entre versões. O painel localiza a página pelo título validado, preserva os vínculos de BPM e paleta e recusa versões desconhecidas. Diagnóstico consulta a versão ao conectar e reconectar, separa essa informação do estado do motor e registra a versão no JSON. Oito verificadores passaram a consultar a versão real antes de comandar o QLC+. A página web continua com instalação separada do pacote da mesa.

| Ensaio | 5.2.2 | 5.3.1 |
|---|---|---|
| Chromium em seis dimensões, dois clientes, cinco velocidades e nove paletas | Passou | Passou |
| TAP 120 e 150 BPM, teclado, toque, interrupção de trocas, reconexão e saídas manuais | Passou | Passou |
| Diagnóstico com versão detectada e amostras do motor no histórico | Passou | Passou |
| Partida e parada dos 35 Chasers em loop e encerramento automático dos dois temporizadores | Passou | Passou |
| Pisca Lento, recuperação após interrupção forçada e Parar sem religamento | Passou | Passou |

O ensaio dos Chasers verificou o estado de execução. A forma de onda e a precisão de cada passo no cabo não foram medidas. Entre os oito verificadores atualizados, o de supervisão de ritmos foi executado integralmente nas duas versões. Os demais passaram por verificação de sintaxe e compartilham o leitor de versão testado.

## Regressão offline

Passaram os ensaios de leitura do espelho, telemetria, acentos, blackout, paletas e TAP. O teste de TAP agora representa o banco de controles 1100 e as durações já existentes de Rain e Horizon, de 8 e 12 batidas. Foram exercitados 75 mil quadros das 20 ressonâncias, 24.336 pares de andamento, 900 combinações com master a 50% e 1.440 trocas de paleta. Os relógios simulados não equivalem a tempo de operação física.

**Atualização da verificação** — O checkpoint reconhece o mapa portátil de `59d8600` e exige os 268 canais do Loopback com o banco de indicadores 47. A auditoria do pacote e a geração em cópia passaram sem mudar o patch ou os backups.

## Ensaio presencial

Preservar a configuração USB local e conferir a frequência de 25 Hz na mesa. Validar a passagem Recepção → Louvor, os focos, a devolução ao Culto, o retorno do blackout com paleta ativa e o controle manual. Verificar a estabilidade com o hardware real antes da adoção definitiva.
