#!/usr/bin/env python3
"""Gera os materiais A4 da wiki com Pandoc e WeasyPrint, sem serviços externos."""
from pathlib import Path
from tempfile import TemporaryDirectory
import re
import shutil
import subprocess

try:
    from weasyprint import HTML
except ImportError:
    raise SystemExit("Instale WeasyPrint: python3 -m pip install weasyprint")

WIKI = Path(__file__).resolve().parent
SAIDA = WIKI / 'impressao'
CAPITULOS = [
    '01-preparacao.md', '05-operacao-culto.md', '02-operacao.md',
    '12-outras-luzes.md', '09-ritmos-focos.md', '14-movimentos.md', '11-console-nativa.md',
]

CSS = '''
@page {
 size: A4; margin: 17mm 16mm 19mm;
 @bottom-left { content: "IEVVA · Iluminação · Revisão de 16/10/2026";
  font: 8pt Arial, "DejaVu Sans", sans-serif; color: #52616b; }
 @bottom-right { content: counter(page) " / " counter(pages);
  font: 8pt Arial, "DejaVu Sans", sans-serif; color: #52616b; }
}
* { box-sizing: border-box; }
body { max-width: 178mm; margin: 24px auto; padding: 0 8px; color: #18212a;
 font: 10pt/1.3 Arial, "DejaVu Sans", sans-serif; }
h1 { font-size: 21pt; line-height: 1.18; margin: 0 0 4mm; color: #142a39; }
h2 { font-size: 13pt; line-height: 1.25; margin: 4mm 0 2.5mm; }
h3 { font-size: 11pt; margin: 4mm 0 2mm; }
h1, h2, h3 { break-after: avoid; }
p { margin: 0 0 3mm; orphans: 3; widows: 3; }
a { color: #18212a; text-decoration: underline; text-underline-offset: 2px; }
img { display: block; width: 100%; height: auto; border: 0.2mm solid #9ba7ae; }
figure { margin: 0 0 3mm; break-inside: avoid; }
figcaption { font-size: 8.5pt; color: #52616b; margin-top: 1.5mm; }
li { margin-bottom: 1.5mm; break-inside: avoid; }
ul, ol { margin: 2mm 0 4mm; padding-left: 6mm; break-inside: avoid; }
strong { font-weight: 700; }
table { width: 100%; border-collapse: collapse; margin: 3mm 0 5mm; font-size: 9.5pt; }
th, td { border: 0.25mm solid #9ba7ae; padding: 2mm 2.2mm; vertical-align: top;
 overflow-wrap: anywhere; text-align: left; }
th { background: #eaf0f3; font-weight: 700; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
code { font: 9pt/1.4 "DejaVu Sans Mono", monospace; overflow-wrap: anywhere; }
.quick { font-size: 9.5pt; line-height: 1.28; }
.quick h1 { font-size: 21pt; margin-bottom: 4mm; }
.quick h2 { font-size: 11.5pt; margin: 4mm 0 2mm; }
.quick table { font-size: 8.5pt; margin: 2mm 0 3mm; }
.quick td, .quick th { padding: 0.9mm 1.8mm; }
@media print {
 body { max-width: none; margin: 0; padding: 0; }
 .chapter { break-before: page; }
 a { text-decoration: none; }
}
'''


def capitulo(nome):
    texto = (WIKI / nome).read_text(encoding='utf-8')
    # Os menus da wiki não são úteis no papel.
    texto = '\n'.join(linha for linha in texto.splitlines()
                      if not linha.startswith(('[Índice]', '[Início]', '[Guia dos operadores]')))
    numero = nome[:2]
    texto = re.sub(r'^# (.+)$', rf'# \1 {{#capitulo-{numero}}}', texto, count=1, flags=re.M)
    def destino(match):
        rotulo, alvo = match.groups()
        if alvo in CAPITULOS:
            return f'[{rotulo}](#capitulo-{alvo[:2]})'
        if alvo.startswith(('https://', 'http://', '#', 'mailto:')):
            return match.group(0)
        return f'[{rotulo}](../{alvo})'
    texto = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', destino, texto)
    return texto


def gerar(nome, fontes, temporario, rapido=False):
    md = temporario / f'{nome}.md'
    trechos = []
    for fonte in fontes:
        classe = 'chapter'
        if fonte[:2] == '11':
            classe += ' .quick'
        texto = capitulo(fonte)
        trechos.append(texto if rapido else f'::: {{.{classe}}}\n\n{texto}\n\n:::')
    md.write_text('\n\n'.join(trechos), encoding='utf-8')
    css = temporario / 'manual.css'
    css.write_text(CSS, encoding='utf-8')
    html = SAIDA / f'{nome}.html'
    titulo = 'Consulta rápida — IEVVA' if rapido else 'Iluminação IEVVA — Guia dos operadores'
    comando = [shutil.which('pandoc'), str(md), '--standalone', '--embed-resources',
               '--css', str(css), '--resource-path', str(SAIDA), '--metadata', 'lang=pt-BR', '--metadata', f'pagetitle={titulo}',
               '--output', str(html)]
    subprocess.run(comando, check=True)
    conteudo = html.read_text(encoding='utf-8')
    if rapido:
        conteudo = conteudo.replace('<body>', '<body class="quick">')
    html.write_text(conteudo, encoding='utf-8')
    pdf = SAIDA / f'{nome}.pdf'
    HTML(filename=str(html)).write_pdf(str(pdf))
    if not pdf.exists() or pdf.stat().st_size < 1000:
        raise RuntimeError(f'PDF não foi gerado corretamente: {pdf}')
    print(f'Gerado: {pdf.name} e {html.name}')


if __name__ == '__main__':
    for ferramenta in ['pandoc']:
        if not shutil.which(ferramenta):
            raise SystemExit(f'Instale {ferramenta} antes de gerar o manual.')
    SAIDA.mkdir(exist_ok=True)
    with TemporaryDirectory(prefix='manual-ievva-') as temp:
        gerar('manual-voluntarios-ievva', CAPITULOS, Path(temp))
        gerar('consulta-rapida-ievva', ['11-console-nativa.md'], Path(temp), rapido=True)
