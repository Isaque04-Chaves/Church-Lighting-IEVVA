# Investigação da temperatura dos COBs — 16/10/2026 UTC

Relato: os quatro COBs não parecem mudar de temperatura pelos botões QUENTE, NEUTRO e FRIO. Operador confirmou modo 8CH e endereços 345, 353, 361, 369; não pôde conferir o Monitor DMX nesta sessão.

Ensaio no QLC+ 5.2.2 Linux, cópia do projeto com apenas ArtNet restrito a 127.0.0.1 → 127.0.0.2 e Loopback interno do Universo 3. Sem USB ou aparelhos. Acionamentos dos widgets nativos 218/219/220 pela conexão WebSocket, página OUTRAS LUZES selecionada, leitura de quadros ArtDMX completos. Não é um teste de clique físico no Windows nem de cor real.

| Botão | CH2 quente | CH3 frio | CH4 quente | CH5 frio |
| --- | --- | --- | --- | --- |
| QUENTE | 255 | 0 | 255 | 0 |
| NEUTRO | 190 | 190 | 190 | 190 |
| FRIO | 0 | 255 | 0 | 255 |

O relatório `motor.json` registra os valores dos quatro COBs nos três fades e a alternância FRIO → QUENTE após sete cenas de culto e duas de formatura. Asserções independentes dos valores do XML, baseadas no mapa oficial quente/frio. Aguardar estabilização inclui tanto a entrada como a saída das cenas. Não mede tempo exato do fade nem aparência física.

Sem mudança no QXW ou nos perfis: o problema relatado não se reproduziu na instância de teste. Não há confirmação de causa ou correção no Windows/aparelhos.

## Próxima conferência no PC

No Monitor DMX do Universo 1, após o término da transição, QUENTE deve produzir 255 em 346/348 e zero em 347/349; FRIO deve inverter esses valores. CH345 é o dimmer do COB 01. Os mesmos canais relativos se repetem a partir de 353, 361 e 369.

Se os valores alternarem e a temperatura não mudar, conferir a resposta dos emissores e o mapa efetivo do aparelho. Se não alternarem, investigar o projeto/perfis realmente carregados e funções ativas. Nenhuma dessas hipóteses está confirmada pelo ensaio na nuvem.
