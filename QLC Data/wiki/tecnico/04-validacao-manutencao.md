# Validação, manutenção e controle de versões

[Índice](../../README.md) · [Metodologia](../10-operacao-revisada.md) · [Fontes](07-fontes-infra-real.md)

**Capítulo técnico.** O voluntário usa as rotinas de preparação, operação e consulta rápida. Alterar perfis, endereços, funções, saídas e calibrações exige o responsável pelo projeto.

**Bateria vigente:** [como executar](../../verificacao/README.md) e [resultados/pendências atuais](../revisao-comandos.md). As tabelas de onboarding abaixo são históricas. Não execute migrações antigas para reorganizar a console atual.

## O que cada verificação comprova

| Verificação | Comprova | Não comprova |
| --- | --- | --- |
| XML e esquema de perfil | Estrutura dos arquivos e compatibilidade com o formato | Resposta dos aparelhos |
| Patch e referências | Canais sem sobreposição e vínculos internos | Endereços/modos configurados no equipamento físico |
| Teste no motor QLC+ sem saída | Valores DMX e comportamento observado dos controles | Interface USB, luz real ou percurso mecânico |
| Ensaio físico | Resposta dos equipamentos naquele ensaio | Todas as sequências e futuras alterações |

## Histórico do onboarding de 03/10/2026

Os arquivos [validacao-console-nativa.json](../validacao-console-nativa.json) e [validacao-movimento-nativo.json](../validacao-movimento-nativo.json) registram testes anteriores. Foram preservados. Os resultados recentes não os substituem nem repetem automaticamente suas conclusões.

Na preparação do ambiente cloud, foi compilado QLC+ **5.2.2**, a partir da tag oficial, com Qt **6.8.2**. As instâncias usaram cópias sem saídas físicas. Não houve ensaio de aparelhos.

| Nova verificação | Resultado |
| --- | --- |
| Cinco perfis no XSD oficial | Passou |
| 24 aparelhos, 260 canais, último endereço 376, sem sobreposição | Passou |
| Instalação repetida, motor e interface Web | Passou |
| Quatro páginas vigentes na resposta da console | Passou |
| Pads independentes, centralização individual, bytes finos e geral | Quatro verificações passaram |
| Primeira bateria completa | 24 verificações passaram; falhou na preservação de cor durante MOVES:PULSO SUAVE |
| Segunda bateria completa | 12 verificações passaram; falhou na preservação de cor durante COB:PULSO SUAVE |
| Bateria isolada com pulso dos moves e cenários finais | Dez verificações passaram |
| Transições rápido → pulso de COB e MOVES em diagnóstico isolado | 12 repetições passaram; escopo restrito à cor do PAR 01 |
| Interface USB e aparelhos reais | Não executado |

Em ambas as falhas completas, o canal 4, correspondente ao azul do PAR 01, variou inesperadamente de 0 para 255. Naquele ensaio, a causa intermitente **não havia sido estabelecida**. A aprovação dos testes isolados não equivale à aprovação da bateria completa nem dos ritmos para o culto.

Evidências desta execução: [resumo](../evidencias/2026-10-03-nuvem/resumo.json), [primeira bateria](../evidencias/2026-10-03-nuvem/console-execucao-1.json), [segunda bateria](../evidencias/2026-10-03-nuvem/console-execucao-2.json), [movimento](../evidencias/2026-10-03-nuvem/movimento.json) e [bateria isolada](../evidencias/2026-10-03-nuvem/console-isolada.json).

## Revisão Full HD, ritmos e web

O diagnóstico posterior identificou que a API lê valores preGM durante a recomposição da intensidade. A medição foi corrigida para receber quadros ArtDMX completos, exclusivamente em loopback, sem alterar as asserções de preservação de cor. Duas baterias completas passaram, com 30 ritmos e 37 verificações por bateria; movimentos e controle web também passaram. [Diagnóstico e relatórios](../evidencias/2026-10-06-console-web/README.md). Os resultados antigos são históricos e permanecem preservados. O motor oficial não foi modificado.

A console está dimensionada para Full HD em tela inteira/kiosk. Configure o atalho do QLC+ com `--fullscreen --kiosk` e o caminho do arquivo de operação. `organizar-console.py` redimensiona somente geometrias/fontes, mantendo funções e calibrações; não execute o gerador de funções para ajustar tamanho. A área útil depende da densidade de pixels: o perfil testado usa 1888 × 1040 de uma janela 1920 × 1080. Com outra escala do sistema, confira a área disponível e ajuste `--largura`/`--altura` numa cópia antes de aplicar.

Para o celular, veja [instalação do controle web](../../controle-web/README.md). A adaptação usa o servidor e os widgets do QLC+; os arquivos de apresentação precisam ser instalados no computador da mesa.

## Ensaiar e liberar

Antes de liberar o uso pelos voluntários, confira no local: cores independentes dos PARs; aparelho/grupo/GERAL; APAGAR LUZES e retomada; interface e endereços; percursos e limites dos moves. Para ritmos, valide no local também trocas entre padrões, uso prolongado, parada e preservação das cores.

Registre data, responsável, versão do software/projeto, aparelhos presentes, sequência realizada, resultado esperado e resultado observado. Marque cada item como aprovado, falhou ou não testado. Uma parte aprovada não libera automaticamente as demais.

## Alterar o projeto

1. Preserve uma cópia datada do arquivo vigente, fora da pasta de operação.
2. Faça a alteração em cópia de trabalho; testes automáticos devem ter as saídas físicas removidas.
3. Confira estrutura, perfis, patch, referências e o comportamento afetado no motor.
4. Faça o ensaio físico correspondente com o responsável.
5. Atualize CONTEXTO.md, a wiki e as pendências; identifique a versão aprovada.
6. Entregue um único arquivo de operação e regenere o manual para impressão.

Não execute scripts históricos de migração sobre o projeto atual. **reconstruir-console.py** substitui cenas e controles; qualquer calibração/manual desejado precisa ser incorporado ao gerador antes de regenerar. Na nuvem, use o checkout existente; não é necessário criar worktree para cada tarefa.

Os testes Node existentes gravam relatórios na pasta em que estão. Copie testes e dados para uma pasta de ensaio antes de executá-los, preservando os resultados rastreados. Arquivos de auditoria antigos não são um certificado da versão atual.

## Backup e recuperação

Mantenha o histórico no Git e uma cópia local identificada antes de editar. GitHub não armazena chats locais como parte do projeto. Não trate um arquivo autosave como versão aprovada: preserve-o e confira suas alterações antes de decidir usá-lo.

O ambiente cloud tem instruções de instalação e inicialização salvas. Publicação do snapshot e restauração em outra tarefa não foram verificadas no onboarding. Processos precisam ser reiniciados. A operação física continua no computador ligado à interface DMX.

## Impressão

O manual consolidado é gerado das páginas atuais pela ferramenta **gerar-manual.py**. Use o PDF A4 ou a versão HTML em **impressao/**; não imprima os guias de historico/ para orientar a mesa. Após uma alteração, regenere ambos e confira tabelas, títulos e páginas antes de distribuir.
