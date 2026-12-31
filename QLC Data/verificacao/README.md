# Verificação de software e evidências

Execute os exemplos a partir de **QLC Data**. Use Python 3 com lxml e Node.js 22 ou superior. Vários comandos Node invocam `python3`. Verificações do navegador usam Playwright com Chromium. Não execute cenários que enviam comandos na instância de operação da igreja.

## Compare primeiro a estrutura

```sh
python verificacao/verificar-checkpoint-atual.py
python verificacao/validar-serializacao-checkpoint.py
python verificacao/validar-backup-checkpoint.py
python verificacao/auditar-projeto.py --pacote pacote-operacao-ievva.zip
python ressonancia/atualizar-motor.py --verificar
python controle-web/incorporar-texturas.py --verificar
```

O checkpoint compara referências de calibração, perfil e infraestrutura. A auditoria aceita também `--saida ARQUIVO.json` e `--xsd CAMINHO`. Os dois últimos comandos comparam fontes e artefatos incorporados, sem regenerar o operacional.

**Alcance do Loopback.** Em U3, o banco 45 termina em 248. Depois de oito canais livres, o banco 47 ocupa 257–268. A guarda confere a definição completa do banco e soma o endereço XML 256 aos 12 canais. O resultado deve coincidir com `UniverseChannels`. A saída USB do projeto portátil não tem dispositivo fixo. O verificador confere o mapa completo de `59d8600` e só então reconstitui o vínculo do backup em memória para comparar as demais referências. Nenhum arquivo de calibração é regravado.

## Testes sem QLC+ e sem saída

```sh
node verificacao/validar-leitura-espelho.cjs
node verificacao/validar-telemetria.cjs
node verificacao/validar-tap.cjs
node verificacao/validar-paletas.cjs
node verificacao/simular-ressonancias.cjs
```

| Cenário | Resultado observado na revisão documental |
|---|---|
| Fontes do motor e texturas | Conteúdo incorporado coincide com as fontes nas verificações individuais. |
| Espelho | Leitura estável, zero transitório, instabilidade, mudança e apagamento passaram. |
| Telemetria | Atraso, Blackout, relógio e renovação da sequência passaram. |
| Tap | Cobertura das vinte composições, incluindo 75.000 quadros com acentos musicais, pausas e retorno. |
| Paletas | 180 combinações de estado e paleta, 1.440 trocas e 240 interrupções passaram. |
| Simulação dos estados | 1.140 interrupções e 42 códigos de indicador em duas fases passaram. |

O simulador Node executa os comandos incorporados com ambiente de software controlado. A prévia HTML mostra as composições para estudo. A leitura do motor isolado é outra camada de evidência. Para comparar cadência de foco use `node verificacao/medir-eixos.cjs` e o [modelo dos eixos](../ressonancia/ensaio-eixos.md). Comparações históricas dependem da presença dos commits originais no Git.

## Prepare uma cópia descartável

Exemplo em shell Linux. Escolha uma pasta exclusiva. A opção `--somente-interno` preserva o Loopback de U3 e copia os perfis e texturas. Confira que o arquivo de entrada continua intacto.

```sh
python wiki/preparar-teste-loopback.py --somente-interno --entrada infraestrutura-iluminacao-igreja-univ1.qxw --saida /tmp/ievva-sessao/isolado.qxw
```

1. Inspecione todos os Input, Output e Feedback do XML da cópia. Com a opção acima, só pode haver Loopback 1 na linha 0 do universo de índice 2. Confira a ausência de saída USB e de rede externa.
2. Abra a cópia em QLC+ 5.3.1 isolado da produção, no modo de operação. Para testes web, instale a [interface da mesma revisão](../controle-web/CONFIGURACAO.md) nessa instância. Verifique o processo que possui a porta e o endereço real antes de abrir clientes.
3. Nos exemplos seguintes, substitua `PORTA` pelo número de porta do processo isolado e `COPIA.qxw` pelo caminho completo da cópia. O arquivo e o processo precisam corresponder. A validação pode mudar a memória da sessão de teste. Reabra a cópia entre cenários que exigem abertura limpa.

```sh
node verificacao/validar-ressonancia.cjs COPIA.qxw PORTA --intensidade
node verificacao/validar-ressonancia.cjs COPIA.qxw PORTA --loopback
node verificacao/validar-ressonancia.cjs COPIA.qxw PORTA --colecao
node verificacao/validar-ressonancia.cjs COPIA.qxw PORTA --tap
node verificacao/validar-ressonancia.cjs COPIA.qxw PORTA --batidas
node verificacao/validar-recepcao.cjs COPIA.qxw PORTA
node verificacao/validar-pan-relativo.cjs COPIA.qxw PORTA /tmp/ievva-sessao/pan.json
python verificacao/validar-ressonancia-web.py COPIA.qxw PORTA --somente-layout
python verificacao/validar-recursos-web.py --workspace COPIA.qxw --porta PORTA
python verificacao/validar-reconexao-web.py --workspace COPIA.qxw --porta PORTA --saida /tmp/ievva-sessao/reconexao.json
python verificacao/validar-navegacao-multicliente.py --workspace COPIA.qxw --porta PORTA --saida /tmp/ievva-sessao/navegacao.json --selecoes
python verificacao/validar-memoria-web.py --workspace COPIA.qxw --porta PORTA
python verificacao/validar-rgbw-web.py --workspace COPIA.qxw --porta PORTA
```

**Seleções em dois navegadores.** Use uma cópia nova com `--somente-interno`. A opção `--selecoes` acrescenta à navegação o acionamento dos nove grupos de `operacao/selecoes.json` e dos botões de posição, cor, óptica e coreografia dos MOVEs. O verificador compara o destaque e o estado acessível nos dois clientes, confere a parada das coreografias e verifica se o observador ficou na aba local sem reenviar comandos. Esse percurso altera a sessão de teste. Omita a opção para o ensaio curto.

**Indicadores de U3.** Abra uma cópia nova com `--somente-interno` e use `--loopback`. O ensaio percorre as 20 composições, compara os valores brutos com a seleção da console e confere a liberação por Parar efeitos. Cada indicador deve passar de 128 na entrada para 255 quando ativo e voltar a zero ao sair. Os canais 249–256 ficam livres. Rupture usa o 267 e Ignition usa o 268. Essa leitura cobre o retorno interno do QLC+, sem medir a saída USB.

**RGBW em dois clientes.** Use outra cópia nova com `--somente-interno`. O ensaio `validar-rgbw-web.py` usa Chromium e confere os canais manuais de U5 antes e depois de disparar uma cena entre duas leituras do tablet. Verifica também PARs e estrobos separadamente, a prioridade da última aplicação e a preservação de edição parcial.

**Captura local de quadros** — sem `--somente-interno`, o preparador gera outro tipo de cópia. Mantém o Loopback interno e acrescenta Art-Net local em 127.0.0.1 para 127.0.0.2, universo Art-Net 0, modo Full. Use outro caminho de saída em diretório isolado com os perfis e texturas correspondentes. Confira o XML e o vínculo real no processo. Só use esse modo nos cenários que leem ArtDMX local, como `validar-ressonancia.cjs COPIA.qxw PORTA --borda --artnet`. A instalação da igreja utiliza DMX USB.

## Roteiro por tipo de alteração

| Área | O que observar |
|---|---|
| Dimmer | Acionar Todos 100%, reduzir geral, grupo e individual, trocar de página, repetir e confirmar a liberação do nível. |
| PARs e painéis | Borda 1 → 5 → 2 → OFF, cor e velocidade independentes. Reduzir W dos painéis sem mudar RGB. |
| MOVEs | Conferir os 88 valores do XML, escalas, bytes finos, centro fixo e editável, liberação das coreografias e espelhamento apenas de Pan. O teste de Pan usa referências de uma versão específica. |
| Ressonâncias | Compor em Normal e Tap, alterar paleta, interromper a transição, retornar à base, usar Estático e retomar. Verificar as 90 trocas dirigidas da grade de dez e as 380 da biblioteca de vinte quando o escopo abranger ambas. |
| Web | Conferir a grade, as amostras, perda de conexão, retomada, perfis, rolagem e persistência da aba por dispositivo. |
| QXW | Comparar objetos por ID, perfis e caminhos. Em salvamento de cópia, confirmar que as cenas de intensidade de ritmos não receberam `Hidden=True`. |
| Material de aula | Gerar [PDF e HTML](../wiki/impressao/README.md), verificar links, telas, paginação e consistência do mapa com o XML. |

## Interprete cada resultado

Registre revisão, comando, versão das ferramentas, porta isolada quando aplicável, escopo e saída. Relate diferenças em relação à base. Não converta um número de quadros simulados em garantia de transmissão USB.

Há verificadores históricos para oito ou dez destinos, limites antigos e fades de outras revisões. Leia os asserts antes de usá-los. Os 88 widgets atuais incluem Corredor Central. Os arquivos de `wiki/evidencias/` identificam os resultados da época. A [lista histórica de comandos](https://github.com/Isaque04-Chaves/Church-Lighting-IEVVA/blob/752291a/QLC%20Data/verificacao/README.md) pode ajudar a reproduzir uma revisão anterior. Scripts de migração como `aplicar-par16-e-branco.py` escrevem arquivos e não são testes de leitura.

## Dependências das funções da mesa

Na revisão da base `1a983bb`, as referências literais em botões, controles Adjust, passos de chasers e chamadas de função dos scripts apontaram para IDs existentes. A comparação de conteúdo XML, desconsiderando ID, nome e pasta, encontrou 75 grupos de cenas iguais, dois grupos de scripts iguais e um par de EFX iguais. A identidade da função também participa do controle de execução e da memória do QLC+.

| Funções | Dependência operacional |
|---|---|
| 881–883 | A função 880 percorre esses IDs em um laço para sincronizar as intensidades. |
| 884–887 | O roteador 643 escolhe os pares conforme o estado dos MOVEs. |
| 892–897 | O seletor 899 usa uma lista de seis cenas internas para a borda dos PARs. |
| 968 e 969 | Os controles gerais de Culto e Ressonância usam IDs distintos. A função 880 atualiza ambos. |
| 961–964 e 970–975 | São os comandos da coleção anterior de dez ressonâncias, preservada para reativação. |

A revisão preservou os 901 IDs. Antes de consolidar duas cenas de conteúdo igual, confira quem inicia, consulta e interrompe cada ID, incluindo comandos web e intervalos calculados pelos scripts.

Veja o [ensaio de compatibilidade](compatibilidade-531.md). Os verificadores de motor e MOVEs que emitem relatórios consultam a versão real em `/vc.json` antes dos comandos e rejeitam versões fora desse par.
