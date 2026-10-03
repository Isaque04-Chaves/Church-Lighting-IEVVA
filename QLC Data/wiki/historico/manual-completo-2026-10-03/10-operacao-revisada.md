# Metodologia de operação

**Igreja IEVVA · QLC+ 5.2.2 · Revisão de 03/10/2026**

[Índice](../../../README.md) · [Preparação](01-preparacao.md) · [Consulta rápida](11-console-nativa.md)

## A ideia do projeto

A equipe escolhe a iluminação do momento, ajusta o brilho e acompanha o culto. A console organiza essas decisões em quatro páginas. O voluntário opera os controles visíveis; a manutenção dos equipamentos e a edição do projeto ficam com o responsável técnico.

| Página | O que fazer nela |
| --- | --- |
| CULTO | Escolher o momento e ajustar o brilho geral |
| PAR LED | Escolher a cor e o brilho de cada PAR |
| OUTRAS LUZES | Ajustar COBs, estrobos e luz dos moves |
| MOVIMENTO | Posicionar os quatro moves e liberar posições fixas |

Trocar de página mantém a iluminação em execução. O arquivo usado é **infraestrutura-24-aparelhos-centralizado.qxw**, dentro de **QLC Data**. Uma tela com outras abas pertence a uma versão anterior.

## Quatro decisões separadas

1. **Cena:** escolhe as cores e a abertura de luz dos aparelhos. As cenas de culto oferecem oito escolhas para a equipe.
2. **Intensidade:** a barra deslizante de um aparelho muda seu brilho; a do grupo muda o conjunto; GERAL muda todas as luzes.
3. **Ritmo:** varia o brilho de um grupo ou de todos. O projeto foi desenhado para preservar as cores, com um ritmo por vez.
4. **Posição:** os pads controlam Pan/Tilt dos moves. Escolher uma cena de culto preserva a direção solicitada.

Exemplo: escolher LOUVOR, baixar o brilho do PAR 01 e mudar sua cor altera aquele PAR. Escolher PREGACAO depois volta a aplicar as cores da cena de culto, mantendo os níveis das barras e a direção dos moves.

## O que é ajustado em cada nível

O brilho depende do controle do aparelho, do controle do grupo, do GERAL e do BLACKOUT. Se qualquer nível estiver zerado, subir apenas o aparelho pode não produzir luz. Uma cor em APAGAR também precisa ser selecionada novamente para acender.

As porcentagens são valores de controle. **50% na tela não garante metade da luminosidade percebida.** Ajuste observando o ambiente, com orientação da equipe.

## Metodologia de trabalho da equipe

- **Antes:** confira o arquivo, a console, os equipamentos disponíveis e o roteiro do culto.
- **Durante:** use as cenas combinadas; faça ajustes graduais; evite experimentar funções desconhecidas.
- **Depois:** apague pela console no momento combinado, registre problemas e entregue a operação ao responsável.
- **Em ensaio:** teste uma mudança por vez e registre o resultado esperado e o observado.
- **Na manutenção:** faça backup, trabalhe em cópia e atualize esta documentação após uma alteração aprovada.

## Situação desta revisão

As quatro páginas e os controles estão presentes no projeto. A configuração usa intensidades nativas do QLC+, controles por grupo e cenas de cor separadas do brilho. A sincronização automática entre moves das versões antigas foi retirada.

**Os ritmos permanecem em ensaio.** A bateria completa na nuvem encontrou alteração inesperada de cor em um PAR durante PULSO SUAVE de outro grupo. Testes isolados passaram, mas a causa não foi estabelecida. Para a rotina dos voluntários, use cenas estáticas; a equipe técnica deve validar e liberar ritmos antes de usá-los no culto. Os botões continuam no arquivo; esta é uma orientação de operação.

Focos como MINISTRO e PULPITO aguardam calibração e estão desabilitados. A console não emite fumaça. Os testes do software não comprovam o comportamento dos aparelhos na igreja.

Consulte [validação e manutenção](04-validacao-manutencao.md) para evidências e pendências. Os guias anteriores ficam em [Histórico](../../historico/README.md) e não orientam a operação atual.
