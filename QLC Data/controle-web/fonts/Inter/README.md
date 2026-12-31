# Inter Variable

A interface usa uma seleção latina da [Inter Variable](https://github.com/rsms/inter/tree/master/docs/font-files), com os eixos de peso de 100 a 900 e tamanho óptico de 14 a 32. A versão original foi preservada. Os dois arquivos estão sob [SIL Open Font License 1.1](OFL.txt).

| Arquivo | SHA-256 |
|---|---|
| InterVariable.woff2 · original | `693b77d4f32ee9b8bfc995589b5fad5e99adf2832738661f5402f9978429a8e3` |
| InterLatin.woff2 · seleção IEVVA | `1f7e1ba782d99ed2a73569d4183b8d359c27ea691d7944eb6f3b18eb8e1cdf22` |

O pacote web `recursos-inter.css` funciona na rede da mesa sem internet. A instalação usa os arquivos prontos. Para refazer a seleção após atualizar a fonte, rode nesta pasta com FontTools 4.61.1 e Brotli 1.2.0.

```bash
pyftsubset InterVariable.woff2 --output-file=InterLatin.woff2 --flavor=woff2 --unicodes='U+0000-00FF,U+0100-017F,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212,U+2215,U+25A0-25FF,U+2600-26FF,U+2700-27BF,U+FEFF,U+FFFD' --layout-features='*' --name-IDs='*' --name-legacy --name-languages='*' --notdef-glyph --recommended-glyphs
python ../../incorporar-texturas.py
```

Confira as métricas, os acentos do português e os símbolos das cinco páginas antes de atualizar a instalação.
