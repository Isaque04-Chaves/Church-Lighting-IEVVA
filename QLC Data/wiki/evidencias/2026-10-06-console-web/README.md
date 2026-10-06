# Console Full HD, ritmos e controle web

Revisão em **05/10/2026 (America/Sao_Paulo)**; os relatórios registram o instante UTC, já em 06/10. QLC+ **5.2.2**, Qt **6.8.2**, código oficial **87a7cdedc00b01cf9f882176d1194d38229bcc43**. Não houve alteração no motor nem ensaio com aparelhos físicos.

## Diagnóstico da leitura dos ritmos

A API `getChannelsValues` chama `SimpleDesk::getAbsoluteChannelValue` para cada canal e lê `Universe::preGMValue`. No código oficial, `Universe::processFaders` primeiro zera os canais de intensidade e depois recompõe os faders. A API pode ler essa memória intermediária; o mutex da lista de universos não sincroniza a leitura com a recomposição na thread de cada universo.

Isso explica as divergências de cor observadas nos testes antigos. [Reprodução](reproducao-api.log) e [diagnóstico inicial](diagnostico-api.log) preservam as falhas observadas, inclusive em grupos diferentes dos anteriores.

A [comparação direta](diagnostico-leitura-api.json) fez 500 consultas: uma amostra da API divergiu das cores esperadas, enquanto os 504 quadros completos verificados permaneceram corretos. Não filtramos, suavizamos ou ignoramos falhas dos quadros finais.

## Medição corrigida

O teste com `--artnet` recebe pacotes ArtDMX completos **após** a composição dos faders. A cópia de teste remove Input/Output/Feedback e adiciona **somente** ArtNet: interface **127.0.0.1**, destino **127.0.0.2:6454**, universo ArtNet 0, modo Full. A interface USB e as saídas do arquivo original são preservadas. Os scripts verificam os parâmetros do arquivo de teste antes de receber os dados.

Nenhum pacote deste ensaio foi direcionado à rede externa ou a aparelhos. As asserções de preservação de cores, grupo, limite de intensidade e recuperação continuam presentes; todos os quadros recebidos durante a observação de cada ritmo são conferidos, em vez de apenas uma amostra.

- [Primeira bateria completa](ritmos-quadros-primeira.json): 30 ritmos, controles, cenas, recuperação e centralização aprovados.
- [Segunda bateria, com o layout atual](ritmos-quadros-segunda.json): mesma bateria aprovada; inclui contagem dos quadros conferidos.
- [Movimento](movimento.json): pads independentes, centralização individual, bytes finos e geral aprovados.
- [Web](validacao-web.json): quatro páginas em quatro tamanhos, preservação dos 27 faders e quatro pads, alvos de pelo menos 44 × 44 px, comandos por toque e reconexão.

Os relatórios de 03/10 continuam no histórico e não foram sobrescritos. A API original ainda pode retornar valores intermediários: isso é uma limitação de medição conhecida do QLC+ 5.2.2, não uma aprovação dos testes antigos nem um patch no software instalado.

## Repetir os testes dos ritmos

1. Prepare uma pasta fora do repositório com a cópia sem saída física, os perfis locais e os arquivos `validar-console-nativa.cjs`, `diagnosticar-leitura-api.cjs`, `console-nativa-audit.json` e `native-test-session.json`. Este último deve apontar para a porta de teste.
2. Execute `preparar-teste-loopback.py --entrada COPIA-SEM-SAIDA.qxw --saida PASTA-DE-TESTE/loopback.qxw`.
3. Confira que o plugin ArtNet do QLC+ está disponível e inicie **loopback.qxw**, sem abrir o original. A saída deve usar a interface loopback; não substitua pelo IP da rede ou por broadcast.
4. Na pasta de teste, execute `node validar-console-nativa.cjs --artnet`. Confira o status de saída, `success`, as 37 verificações e os quadros no relatório.
5. Separadamente, `node diagnosticar-leitura-api.cjs` reproduz a comparação das duas leituras. Não execute clientes que acionem controles durante a bateria.

Na nuvem, o plugin ArtNet oficial foi compilado com o CMake já instalado e colocado em `/workspace/.cloud-setup/runtime/usr/lib/qt6/plugins/qlcplus/`. Os perfis e auxiliares ficam em `/workspace/.cloud-setup`; processos precisam ser reiniciados. Não é preciso compilar o plugin na instalação normal do QLC+ que já o inclui.

## Layout e limites

A console nativa ocupa **1888 × 1040 px** da janela Full HD de **1920 × 1080**, descontando abas e a faixa lateral do QLC+ em kiosk. Geometrias e fontes foram dimensionadas; funções, calibrações, monitor 2D, patch, perfis, USB e valores iniciais são preservados. `organizar-console.py` redimensiona o projeto existente, sem executar o gerador que recria funções.

O controle web usa layout fluido e rolagem vertical no celular. As capturas nativas do guia foram atualizadas; [prints web](../../imagens/web/README.md) mostram a apresentação no navegador. A pasta `controle-web` precisa ser instalada no computador da mesa para acesso pelo telefone. O teste cloud não comprova instalação no Windows, Safari/iPhone, Wi-Fi da igreja, resposta USB-DMX ou funcionamento dos aparelhos. Ritmos e percursos dos moves continuam dependendo de ensaio físico.
