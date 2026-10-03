# Materiais para impressão — IEVVA

Revisão de 03/10/2026, para QLC+ 5.2.2.

- **manual-voluntarios-ievva.pdf:** 24 páginas A4. Páginas 1–16: metodologia, operação, exercícios e consulta rápida. Páginas 17–24: anexos do responsável técnico.
- **consulta-rapida-ievva.pdf:** uma página A4 para ficar junto à mesa.
- Os arquivos HTML correspondentes permitem leitura no navegador.

Imprima em A4. O manual pode ser impresso frente e verso, virando pela borda longa; a consulta rápida deve ficar visível na mesa. Os arquivos usam contraste adequado para impressão em preto e branco.

Antes de distribuir como procedimento aprovado, o responsável deve conferir o ensaio local e preencher as liberações. Ritmos estão em ensaio e focos aguardam calibração. Não inclua os guias de historico/ na impressão vigente.

As fontes são as 11 páginas Markdown da wiki. Para atualizar os materiais, instale Pandoc e WeasyPrint com suas bibliotecas Pango e execute, na raiz do repositório:

```bash
python3 'QLC Data/wiki/gerar-manual.py'
```

A ferramenta gera novamente PDF e HTML; confira a revisão, a paginação e as tabelas após qualquer mudança. O número de páginas pode mudar em futuras revisões.
