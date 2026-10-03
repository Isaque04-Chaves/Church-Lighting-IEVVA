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
    '10-operacao-revisada.md', '01-preparacao.md', '05-operacao-culto.md',
    '02-operacao.md', '06-sincronizacao-efeitos.md', '09-ritmos-focos.md',
    '08-console-avancada.md', '11-console-nativa.md', '03-equipamentos-dmx.md',
    '04-validacao-manutencao.md', '07-fontes-infra-real.md',
]

CSS = '''
@page {
 size: A4; margin: 17mm 16mm 19mm;
 @bottom-left { content: "IEVVA · Iluminação · Revisão de 03/10/2026";
  font: 8pt Arial, "DejaVu Sans", sans-serif; color: #52616b; }
 @bottom-right { content: counter(page) " / " counter(pages);
  font: 8pt Arial, "DejaVu Sans", sans-serif; color: #52616b; }
}
* { box-sizing: border-box; }
body { max-width: 178mm; margin: 24px auto; padding: 0 8px; color: #18212a;
 font: 10.5pt/1.42 Arial, "DejaVu Sans", sans-serif; }
h1 { font-size: 21pt; line-height: 1.18; margin: 0 0 7mm; color: #142a39; }
h2 { font-size: 13pt; line-height: 1.25; margin: 6mm 0 2.5mm; }
h3 { font-size: 11pt; margin: 4mm 0 2mm; }
h1, h2, h3 { break-after: avoid; }
p { margin: 0 0 3mm; orphans: 3; widows: 3; }
a { color: #18212a; text-decoration: underline; text-underline-offset: 2px; }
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
#title-block-header { padding-bottom: 6mm; border-bottom: 1mm solid #142a39; margin-bottom: 7mm; }
#title-block-header h1 { font-size: 28pt; }
#TOC { margin-bottom: 8mm; }
#TOC ul { list-style: decimal; }
 .technical { font-size: 10pt; line-height: 1.32; }
.technical h2 { margin-top: 4mm; }
.technical table { font-size: 9pt; }
.technical td, .technical th { padding: 1.4mm 1.8mm; }
.quick { font-size: 9.5pt; line-height: 1.28; }
.quick h1 { font-size: 21pt; margin-bottom: 4mm; }
.quick h2 { font-size: 11.5pt; margin: 4mm 0 2mm; }
.quick table { font-size: 9pt; margin: 2mm 0 3mm; }
.quick td, .quick th { padding: 1.6mm 2mm; }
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
                      if not linha.startswith(('[Índice]', '[Início]')))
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
    if numero == '03':
        texto = re.sub(r'^(# .+)$', r'\1\n\n**ANEXOS DO RESPONSÁVEL TÉCNICO**', texto, count=1, flags=re.M)
    return texto


def gerar(nome, fontes, temporario, rapido=False):
    md = temporario / f'{nome}.md'
    trechos = []
    for fonte in fontes:
        classe = 'chapter'
        if fonte[:2] in ['03', '04', '07']:
            classe += ' .technical'
        if fonte[:2] == '11':
            classe += ' .quick'
        texto = capitulo(fonte)
        trechos.append(texto if rapido else f'::: {{.{classe}}}\n\n{texto}\n\n:::')
    md.write_text('\n\n'.join(trechos), encoding='utf-8')
    css = temporario / 'manual.css'
    css.write_text(CSS, encoding='utf-8')
    html = SAIDA / f'{nome}.html'
    titulo = 'Consulta rápida — IEVVA' if rapido else 'Iluminação IEVVA — Manual dos voluntários'
    comando = [shutil.which('pandoc'), str(md), '--standalone', '--embed-resources',
               '--css', str(css), '--metadata', 'lang=pt-BR', '--metadata', f'pagetitle={titulo}',
               '--output', str(html)]
    if not rapido:
        comando += ['--toc', '--toc-depth=1', '--metadata', f'title={titulo}',
                    '--metadata', 'date=QLC+ 5.2.2 · Revisão de 03/10/2026 · Treinamento e ensaio local pendentes',
                    '--metadata', 'toc-title=Conteúdo']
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
