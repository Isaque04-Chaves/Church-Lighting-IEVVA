# Revisão geral — 15/10/2026 (UTC)

Revisão após o commit publicado `1eac663`. Motor oficial QLC+ 5.2.2 Linux/Qt 6.8.2, sem alteração no código do QLC+. Nenhuma saída USB ou equipamento físico nos ensaios.

## Defeito encontrado e corrigido

[motor-antes.json](motor-antes.json) registra a falha reproduzida em COB:PISCA LENTO: o canal global 348, correspondente a CH4 do COB 01, variou de 190 para 107 durante o ritmo. As máscaras herdadas incluíam CH3 e CH4 além de CH1. Foram retiradas essas atribuições extras de 158 cenas (632 FixtureVals dos quatro COBs).

[motor.json](motor.json) registra a bateria após a correção: 70 verificações passaram, incluindo os 28 ritmos com 4.697 quadros completos conferidos. São verificados cores/controles preservados, escopo dos grupos, variação do dimmer, piso da CAUDA e recuperação dos níveis.

## Resultados

| Relatório | Escopo |
| --- | --- |
| [estrutura.json](estrutura.json) | Sete grupos de verificações estáticas, sete perfis pelo XSD oficial, sintaxe de 94 scripts e integridade do pacote |
| [motor.json](motor.json) | 70 verificações, 9.728 quadros recebidos; cenas, cores, ritmos, bordas e fumaça |
| [niveis.json](niveis.json) | Sete verificações de aparelhos/grupos, GERAL e BLACKOUT por quadros completos |
| [moves-fades.json](moves-fades.json) | 24 verificações de pads, centro, todos os membros dos sincronismos, limites, CH5–13, ACENDER/APAGAR e quatro medições de fade |
| [holyrics/validacao.json](holyrics/validacao.json) | 28 verificações do módulo real com adaptação da API `h` e motor QLC+; inclui [ensaio de momentos](holyrics/ensaio-resultado.json) |
| [web/validacao-web.json](web/validacao-web.json) | 16 layouts e seis verificações de toque/conexão; capturas Chromium |
| [reconexao-web.json](reconexao-web.json) | Seis verificações: carregamento atrasado, bloqueio/recuperação, projeto antigo incompatível, limites inválidos, posição numérica com DMX real e centralização |
| [preservacao.json](preservacao.json) | Comparação com a versão publicada e geração reproduzível do pacote |
| [origem.json](origem.json) | Hashes dos arquivos e cópias usados nos ensaios web |

Motor ArtNet: cópia criada pelo auxiliar corrigido, com ArtNet restrito a `127.0.0.1 → 127.0.0.2` no Universo 1 e Loopback interno no Universo 3. Sem USB. Os demais testes funcionais usam cópia com somente o Loopback interno. A API preGM foi usada para posição/ajustes; os ritmos foram avaliados por quadros completos.

A bateria web de layouts usou uma cópia anterior à correção das máscaras dos COBs, com a mesma interface e vínculos. Reconexão/campos, MOVEs/fades, níveis, Holyrics e motor completo foram testados com a correção aplicada. Os hashes distinguem as cópias.

## Ajustes dos testes

A primeira execução do teste novo acionou ACENDER via API sem selecionar MOVIMENTO; o Loopback de widgets depende da página ativa. A preparação passou a selecionar a página, como na operação normal. A medição inicial de fade foi contaminada por uma cena de culto deixada pelo ensaio Holyrics; o teste passou a usar os seletores de cor que encerram as fontes anteriores. O teste web também passou a selecionar a aba pelo clique real, que informa a página ao QLC+. As asserções de DMX e centro foram mantidas.

Durante o teste de reconexão, o bloqueio funcionou mas o aviso desaparecia antes da conferência do projeto; o aviso foi corrigido. Uma tentativa de liberar requisições interceptadas falhou no auxiliar Playwright; a simulação passou a adiar a Promise de fetch. As verificações de bloqueio/retomada foram preservadas e passaram.

## Limites e reprodução

[Como repetir](../../../verificacao/README.md). Não execute scripts históricos de migração sobre o arquivo atual. As validações demonstram o que o software envia; não comprovam instalação física, SL1000, temperatura/cor percebida, percursos mecânicos, fumaça real ou Safari. A execução do módulo no Holyrics Windows não foi repetida. Pendências físicas em [revisao-comandos.md](../../revisao-comandos.md).
