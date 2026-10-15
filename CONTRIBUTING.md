# Desenvolvimento e manutenção

A branch `main` é a referência vigente. Comece pela leitura de [AGENTS.md](AGENTS.md), [CONTEXTO.md](CONTEXTO.md) e do [manual atual](QLC%20Data/README.md).

## Fluxo de trabalho

1. Atualize as referências remotas antes de criar sua branch. Compare a versão do projeto, os perfis e a interface web: IDs de uma revisão antiga não devem comandar a revisão atual.
2. Trabalhe em uma branch por alteração. Preserve configurações USB, patch, equipamentos e calibrações, salvo solicitação explícita.
3. Execute a [auditoria vigente](QLC%20Data/verificacao/README.md). Testes que enviam comandos só podem apontar para uma cópia isolada sem saída física, com os perfis corretos.
4. Atualize a documentação e registre no CONTEXTO o que foi alterado, as verificações executadas e as pendências. Identifique testes históricos pela data e pela versão.
5. Revise o diff e integre à `main`. Atualize pacote e cópia de ensaio somente quando os arquivos que eles contêm forem alterados.

## Destino dos arquivos

- Operação, perfis e pacote: `QLC Data/`; mantenha os perfis adjacentes ao QXW.
- Interface vigente: `QLC Data/controle-web/`.
- Verificações atuais: `QLC Data/verificacao/`.
- Documentação/evidências: `QLC Data/wiki/`, com experimentos datados em `evidencias/` e textos substituídos em `historico/`.
- Integrações: `integracoes/<nome>/`.
- Protótipos: `prototipos/<nome>/`, com README indicando a base e os limites.
- Relatórios temporários, logs, dependências e capturas exploratórias: fora do repositório. Evidências selecionadas entram com origem e contexto.

Não reorganize QXFs, scripts e referências por simples renomeação: antes, verifique imports, links, empacotamento e dependências do computador de operação.
