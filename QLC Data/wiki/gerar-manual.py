#!/usr/bin/env python3
"""Produz o treinamento em A4 e HTML autônomo. Não precisa do QLC+."""
from base64 import b64encode
from html import escape
from pathlib import Path
import re
import subprocess

from weasyprint import HTML

WIKI = Path(__file__).resolve().parent
SAIDA = WIKI / 'impressao'
TRILHA = [
    ('Preparação', ['01', '03']),
    ('Ambientes e níveis', ['05', '02', '12', '06']),
    ('Direção musical', ['15', '16', '14', '09']),
    ('Operação em equipe', ['13', '10', '04', '08']),
    ('Na mesa', ['11']),
]
FONTES = {n: next(WIKI.glob(n + '-*.md')) for _, numeros in TRILHA for n in numeros}
CSS = """
@page {
 size:A4; margin:16mm 16mm 17mm;
 @bottom-left {content:"IEVVA     /     ILUMINAÇÃO CÊNICA                                     QLC+   5.2.2";
 font: bold 8pt "Liberation Sans",sans-serif; color:#43606a;}
 @bottom-right {content:counter(page) "   /   " counter(pages);
 font:bold 9pt "Liberation Sans",sans-serif;color:#076e6f}
}
* {box-sizing:border-box}
body {margin:0; color:#192f45; font:11pt/1.35 "Liberation Sans",Arial,sans-serif}
section+section {break-before:page}
header {display:flex;justify-content:space-between;text-transform:uppercase;letter-spacing:1.4px;
 font-size:9pt;font-weight:bold;color:#086f71;border-top:1.2mm solid #096d73;padding:3mm 0 5mm}
h1,h2 {line-height:1.1;margin:0 0 3mm;color:#112f49}
h1 {font-size:23pt;letter-spacing:-.55pt}
h2 {font-size:14pt;color:#08696f;margin:4mm 0 2mm}
strong {color:#0b4357}
p {margin:0 0 2.6mm}
ol,ul {margin:2mm 0 3mm;padding-left:6mm}
li {margin:1.7mm 0;padding-left:1.1mm}
li::marker {color:#027077;font-weight:bold}
img {width:100%;display:block;border-radius:1.5mm;margin:3mm 0}
table {border-collapse:collapse;font-size:10pt;line-height:1.23;margin:3mm 0;width:100%}
th,td {padding:1.7mm 2mm;vertical-align:top;text-align:left}
th {background:#163951;color:white}
tr:nth-child(even) {background:#eef4f6}
td {border-bottom:0.25mm solid #cfdee0}
td:first-child {font-weight:bold}
blockquote {background:#e4f5ef;border-left:1mm solid #008478;margin:3mm 0;padding:2.6mm 3mm}
blockquote p {margin:0}
a {color:#006863}
.cover h1 {font-size:34pt;margin:3mm 0 4mm}
.cover p {font-size:13pt}
.cover img {margin:7mm 0}
nav a {display:flex;justify-content:space-between;padding:2.2mm 0;
 color:#103653; border-bottom:1px solid #b5ccce;text-decoration:none}
nav b {color:#036d6e}
.illustrated {font-size:10.5pt;line-height:1.28}
.illustrated img {max-height:94mm;object-fit:contain}
.illustrated table,.quick table {font-size:9.6pt}
.illustrated td,.illustrated th,.quick td,.quick th {padding:1.25mm 2mm}
.quick {font-size:10.5pt;line-height:1.28}
@media screen {
 body {max-width:870px;margin:auto;padding:4vw 4vw 8vw;font-size:1rem}
 .illustrated,.quick,.cover p {font-size:1rem;line-height:1.45}
 .illustrated img {max-height:none}
 section {margin:0 0 3rem}
 a {overflow-wrap:anywhere}
 header {letter-spacing:.5px;gap:8px}
}
@media screen and (max-width:570px) {
 h1,.cover h1 {font-size:1.6rem}
 h2 {font-size:1.18rem}
 table,.illustrated table,.quick table {font-size:.82rem;overflow-wrap:anywhere}
 td,th,.illustrated td,.illustrated th,.quick td,.quick th {padding:6px 4px}
}
"""


def imagem(caminho):
    return 'data:image/png;base64,' + b64encode((WIKI / caminho).read_bytes()).decode()


def cabecalho(titulo):
    return f'<header><span>IEVVA &nbsp; / &nbsp; Formação</span><span>{escape(titulo)}</span></header>'


def capa():
    links = []
    for titulo, numeros in TRILHA:
        primeira = list(FONTES).index(numeros[0]) + 2
        ultima = primeira + len(numeros) - 1
        paginas = str(primeira) if primeira == ultima else f'{primeira}–{ultima}'
        links.append(f'<a href="#p{numeros[0]}">{titulo}<b>{paginas}</b></a>')
    return f"""<section class="cover">{cabecalho('Manual do voluntário')}
<h1>Iluminação cênica</h1><p>Da abertura das portas à última cena do culto</p>
<img alt="Painel de Ressonância no QLC+" src="{imagem('imagens/formacao/ressonancia.png')}">
<p><strong>Uma mesa, 30 aparelhos e uma equipe.</strong> Aprenda a escolher a luz
para cada momento, acompanhar a banda e conduzir uma troca com segurança.</p>
<h2>Roteiro de leitura</h2><nav>{''.join(links)}</nav>
<blockquote>Na primeira aula, leia com o líder. Para o culto, deixe a consulta rápida junto à mesa.</blockquote>
</section>"""


def capitulo(numero, grupo, avulso):
    texto = FONTES[numero].read_text(encoding='utf-8').split('[Voltar ao guia]')[0]
    # Fora da wiki, só oferecemos links internos que funcionam sem rede.
    def link(m):
        alvo = m[2][:2]
        if not avulso and alvo in FONTES and FONTES[alvo].name == m[2]:
            return f'[{m[1]}](#p{alvo})'
        return m[1]
    texto = re.sub(r'(?<!!)\[([^\]]+)\]\(([^)]+)\)', link, texto)
    corpo = subprocess.run(['pandoc', '-f', 'gfm-autolink_bare_uris', '-t', 'html5', '--wrap=none'],
                           input=texto, encoding='utf-8', check=True, capture_output=True).stdout
    corpo = re.sub('src="([^"]+)"', lambda m: 'src="' + imagem(m[1]) + '"', corpo)
    classe = 'quick' if numero == '11' else ('illustrated' if '<img' in corpo else 'texto')
    return f'<section id="p{numero}" class="{classe}">{cabecalho(grupo)}{corpo}</section>'


def gerar(nome, titulo, avulso=False):
    trechos = [] if avulso else [capa()]
    for grupo, numeros in TRILHA:
        for numero in numeros:
            if not avulso or numero == '11':
                trechos.append(capitulo(numero, grupo, avulso))
    pagina = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{titulo} • IEVVA</title>
<style>{CSS}</style></head><body>{''.join(trechos)}</body></html>"""
    documento = HTML(string=pagina).render()
    if len(documento.pages) != len(trechos):
        raise ValueError(f'{nome} ocupa {len(documento.pages)} páginas, esperado {len(trechos)}. Revise o conteúdo.')
    (SAIDA / (nome + '.html')).write_text(pagina, encoding='utf-8')
    documento.write_pdf(SAIDA / (nome + '.pdf'))
    print(f'{nome} — {len(trechos)} página(s), PDF e HTML')


if __name__ == '__main__':
    SAIDA.mkdir(exist_ok=True)
    gerar('consulta-rapida-ievva', 'Consulta rápida', True)
    gerar('manual-voluntarios-ievva', 'Iluminação cênica')
