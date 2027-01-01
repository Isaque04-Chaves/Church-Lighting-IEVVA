# Como manter a iluminação IEVVA

A referência de integração é `main`. Leia [CONTEXTO.md](CONTEXTO.md), [AGENTS.md](AGENTS.md), [wiki](QLC%20Data/README.md) e [mapa dos comandos](QLC%20Data/wiki/revisao-comandos.md) antes de alterar um comportamento. As orientações valem para pessoas e agentes de IA.

## 1. Entenda a origem

Na raiz, identifique a revisão, estado local e diferenças já existentes.

```sh
git status -sb
git log -1 --oneline
git diff --stat
git diff --cached --stat
```

Verifique a origem e a relação com o remoto quando a tarefa envolver integração. Preserve o QXW salvo pelo responsável. Para conflitos, compare objetos XML por ID e os oito valores de cada posição. Não resolva um conflito de arquivo inteiro escolhendo um lado sem verificar os ajustes da equipe. Mantenha segredos, logs temporários e configurações de rede fora do Git.

## 2. Delimite o alcance

| Solicitação | Editar e conferir |
|---|---|
| Texto ou imagem de treinamento | Fontes em `wiki/`, [gerador do manual](QLC%20Data/wiki/impressao/README.md) e índices. O pacote da mesa só muda se o conteúdo de operação mudar. |
| Cor de paleta | `ressonancia/paletas/biblioteca.json`, amostras da web, receita no motor, prévia e catálogo |
| Nova composição | `estados.js` ou `colecao.js`, listas paralelas, parâmetros, indicadores, botões, web e simulador |
| Ação de botão | Widget e função reais, emissor, roteador, consumidores, feedback e atalhos. Comparar nativo e web. |
| Posição | [Memórias](QLC%20Data/wiki/focos-moves.md), pares finos e dependências nas cenas e trajetórias |
| Ajuste do roteador | `marcacao/roteador.js`, `operacao/selecoes-roteador.js`, transformação do script, integração com espelho, calibração e função 643 |
| Layout web | Arquivos de `controle-web/`, referências de cache e [instalação](QLC%20Data/controle-web/CONFIGURACAO.md) |
| Perfil ou instalação | QXF de origem e adjacente, endereço, limites, universo, saída, pacote e documentação técnica. Exige alteração solicitada do hardware ou mapa. |

## 3. Geração e validação

Entre em `QLC Data`. Os exemplos abaixo usam Python 3 com lxml. Os testes dos scripts usam Node.js 22 ou posterior e alguns invocam `python3`. O navegador automatizado usa Playwright e Chromium. A impressão usa Pandoc e WeasyPrint.

```sh
python verificacao/verificar-checkpoint-atual.py
python ressonancia/atualizar-motor.py --verificar
python controle-web/incorporar-texturas.py --verificar
python controle-web/offline/gerar.py --verificar
python gerar-projeto.py
```

O último comando constrói em diretório temporário e compara. A geração verifica a referência, reconstrói o roteador quando necessário, atualiza paletas, texturas, motor, simulador e ZIP, confere o motor e audita o resultado. Se houver um XSD da versão correta, forneça `--xsd CAMINHO`. A opção `--aplicar` escreve os artefatos modificados. Use-a somente para mudanças de projeto solicitadas e após revisar os resultados. Ela também verifica se os arquivos mudaram durante a geração.

**Loopback e saída USB** — Preserve os 268 canais do U3. A guarda valida a posição e o tamanho do banco 47 antes de conferir o alcance do Loopback. O mapa portátil de `59d8600` não fixa a interface USB da igreja. Mudanças de linha, dispositivo, conexões ou memória precisam ser investigadas. Veja a [matriz de verificação](QLC%20Data/verificacao/README.md).

## 4. Revisão e entrega

- Registre o problema reproduzido, a mudança, o resultado esperado, as versões dos arquivos e os comandos executados. Diferencie inspeção, simulação, QLC+ isolado e observação do operador.
- Se uma cena mudar, atualize a referência de operação, o capítulo do aluno e a folha rápida. Se uma regra técnica mudar, registre a decisão em CONTEXTO e a orientação de manutenção em AGENTS. Mantenha material datado em sua versão original.
- Execute `git diff --check`, revise arquivos novos e binários e confirme que o diff respeita o escopo. Na implementação por etapas, faça um commit e um push por etapa concluída, salvo orientação diferente do responsável. Inclua apenas os arquivos da etapa e confirme a ponta remota antes de avançar.
- Relatórios e experimentos históricos ficam em `wiki/evidencias/` e `wiki/historico/`. Protótipos ficam separados. Uma restauração histórica deve usar o [procedimento de retorno](QLC%20Data/wiki/tecnico/04-validacao-manutencao.md).
