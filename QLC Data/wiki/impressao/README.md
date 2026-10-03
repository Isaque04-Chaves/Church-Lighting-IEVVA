# Impressão do guia dos operadores

- **manual-voluntarios-ievva.pdf:** seis páginas A4 com as quatro telas da Virtual Console e instruções de operação. Sem anexos técnicos.
- **consulta-rapida-ievva.pdf:** uma folha para ficar junto à mesa.
- Os arquivos HTML correspondentes servem para leitura no navegador.

Imprima em A4, no tamanho original. O guia pode ser impresso frente e verso, virando pela borda longa. A consulta rápida deve ficar visível na mesa.

Os prints ficam em imagens/console/ e foram capturados no QLC+ nativo. Valores de brilho nas imagens são exemplos. Ritmos aguardam liberação; focos CALIBRAR permanecem desabilitados.

Para atualizar os arquivos, o responsável usa Pandoc e WeasyPrint e executa, na raiz do repositório:

```bash
python3 'QLC Data/wiki/gerar-manual.py'
```

As fontes são os seis capítulos selecionados em gerar-manual.py. A referência técnica e o histórico ficam fora do PDF dos operadores.
