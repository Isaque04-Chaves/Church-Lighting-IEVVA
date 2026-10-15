# Protótipo histórico — CULTO / 24 aparelhos

Exploração visual e de integração criada a partir do commit `0ea8ba4`, antes de sincronizar esta sessão com a main. **Não é a interface de operação vigente.** Os IDs, cenas e testes pertencem ao antigo arquivo `infraestrutura-24-aparelhos-centralizado.qxw`, substituído na main.

A página foi mantida somente em demonstração, sem carregamento do transporte e sem opção de conexão. Abra localmente:

```sh
python3 -m http.server 8080 --directory prototipos/interface-web-mobile-24
```

O controle oficial está em [QLC Data/controle-web](../../QLC%20Data/controle-web/README.md). A documentação vigente está em [QLC Data/README.md](../../QLC%20Data/README.md).

`transport.js`, `preparar-teste.py` e `tests/integracao.cjs` são fontes históricas da investigação. Não os execute contra o projeto atual: dependem do XML, dos perfis e da auditoria da base de 24 aparelhos. As verificações realizadas naquela base estão registradas em [HISTORICO.md](HISTORICO.md); não equivalem a ensaios físicos nem a validação da main atual.
