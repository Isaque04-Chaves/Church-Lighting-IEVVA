# Material de formação e impressão

| Material | Documento A4 | Leitura offline no navegador |
|---|---|---|
| Manual ilustrado do voluntário | [PDF de 16 páginas](manual-voluntarios-ievva.pdf) | [HTML com as imagens incorporadas](manual-voluntarios-ievva.html) |
| Consulta rápida da mesa | [PDF de uma página](consulta-rapida-ievva.pdf) | [HTML de consulta](consulta-rapida-ievva.html) |

Para ler no celular, abra o PDF. Para usar a versão HTML, baixe o arquivo e abra-o no navegador. Os dois formatos funcionam sem servidor da igreja. As telas são [capturas da interface](../imagens/formacao/README.md). Os valores mostrados são exemplos.

## Distribua o material

Imprima o manual em A4, tamanho original, frente e verso pela borda longa. Em uma turma, use o [roteiro de aula](../08-console-avancada.md) e deixe a folha avulsa ao lado do operador.

| Páginas | Conteúdo |
|---|---|
| 1 | Capa e roteiro de leitura |
| 2–3 | Preparação, reconhecimento do palco e vocabulário |
| 4–7 | Culto, PAR LED, Outras Luzes e ritmos |
| 8–11 | Repertório, paletas, Tap BPM, Movimentos e acesso técnico |
| 12–15 | Celular, roteiro de culto, recuperação e formação pelo líder |
| 16 | Consulta rápida, também disponível separadamente |

## Como manter os arquivos

Atualize os capítulos correspondentes na [wiki](../../README.md). A lista `TRILHA` em [gerar-manual.py](../gerar-manual.py) organiza 15 capítulos e uma capa. A última página e a consulta avulsa usam o mesmo arquivo [11-console-nativa.md](../11-console-nativa.md).

Com Python 3, Pandoc e WeasyPrint instalados, execute a partir da raiz do repositório.

```sh
python3 "QLC Data/wiki/gerar-manual.py"
```

O gerador insere as imagens no HTML, ajusta a navegação ao documento e confere a quantidade de páginas. Revise o PDF em A4 e abra o HTML em largura de celular. Verifique a leitura das tabelas, das imagens e dos rótulos. A geração destes documentos é independente do pacote do QLC+.
