# Backup da Marcação de Cena A/B

O backup preserva a sequência que estava no projeto do commit `fd0d68f`, incluindo as posições A/B dos quatro MOVEs, os tempos gravados, o painel do QLC+, o editor web e os testes da função.

O ZIP contém um patch que restaura apenas a Marcação. As duas cenas de formatura ficam fora da restauração. O patch preserva os focos, as calibrações e as demais alterações do projeto.

1. Use uma cópia de trabalho limpa e extraia `retirada-marcacao.patch` para fora do repositório.
2. Na raiz do repositório, confira a restauração com `git apply --reverse --check /caminho/retirada-marcacao.patch`.
3. Aplique com `git apply --reverse /caminho/retirada-marcacao.patch` e revise `git diff`. Se houver conflito com mudanças futuras, integre os trechos de Marcação manualmente. O histórico do commit `fd0d68f` serve como referência.
4. Valide a sequência em uma cópia com Loopback e regenere o pacote com `python "QLC Data/gerar-pacote-operacao.py"`. Reinstale os arquivos web junto do QXW restaurado.
