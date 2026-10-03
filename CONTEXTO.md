# Estado do projeto

Atualizado em 03/10/2026 a partir da documentação existente. Este registro não representa uma nova execução dos testes.

## Objetivo

Operar a iluminação da Igreja IEVVA com QLC+ e permitir continuidade do desenvolvimento por GitHub e Codex Cloud, sem depender de copiar links de chats locais.

## Estado documentado

- QLC+ 5.2.2; arquivo vigente: QLC Data/infraestrutura-24-aparelhos-centralizado.qxw.
- 24 equipamentos: 22 luzes e duas máquinas de fumaça. A console não dispara fumaça.
- Universo 1, 260 canais ocupados, último endereço 376.
- Quatro páginas: CULTO, PAR LED, OUTRAS LUZES e MOVIMENTO.
- Intensidade com controles nativos; ritmos atuam somente no dimmer. Um ritmo ativo por vez.
- Cenas preservam faders e direção dos moves; cores de PARs podem ser controladas individualmente.
- Quatro pads Pan/Tilt de 16 bits, liberação manual e centralização; focos reservados são cenas vazias com botões desabilitados.
- A documentação registra testes em uma instância real do QLC+, sem saídas físicas, e inspeção da interface Web. Evidências em wiki/validacao-console-nativa.json e wiki/validacao-movimento-nativo.json.

## Pendências

1. Testar os aparelhos físicos: cores independentes dos PARs, níveis, ritmos, parada e recuperação da luz.
2. Conferir endereço/modo de cada aparelho e interface USB no computador de operação.
3. Após instalação definitiva dos moves, calibrar os focos por Pan/Tilt, testar percursos e habilitar os botões correspondentes.
4. Incorporar calibração ao gerador antes de qualquer regeneração.
5. Obter tabelas corretas para faixas ainda não documentadas, especialmente roda de cores dos moves.
6. Concluir envio ao repo privado e criar o ambiente Codex Cloud.

## Referências

O guia vigente é QLC Data/wiki/11-console-nativa.md. Guias anteriores são históricos. Perfis específicos estão em QLC Data/perfis-orcamento/. Materiais recebidos estão em Info/. Consulte wiki/07-fontes-infra-real.md para limitações.

## Regra de continuidade

Ao terminar uma alteração, atualize este documento com o que mudou, a validação realmente executada e a próxima ação. Não declare calibração ou teste físico concluído sem confirmação do operador.
