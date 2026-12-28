"""Atualiza somente o motor e os dados embarcados na prévia autônoma."""
import json
from base64 import b64encode
from urllib.parse import unquote
from lxml import etree as E
from integracao import BASE

project = BASE.parent / 'infraestrutura-iluminacao-igreja-univ1.qxw'
target = BASE / 'simulacao/index.html'
root = E.parse(str(project))
function = root.find('.//{*}Engine/{*}Function[@ID="960"]')
source = '\n'.join(unquote(c.text or '') for c in function.findall('{*}Command'))
# Somente definições. A prévia fornece seu próprio Engine e relógio.
definitions = source[:source.index('Engine.stopOnExit(false);')]
if '</script' in definitions.lower():
    raise ValueError('Texto incompatível com o script da prévia')
levels = {}
for widget in (*range(800,864), *range(2004,2036)):
    level = root.find(f'.//{{*}}Slider[@ID="{widget}"]/{{*}}Level')
    levels[int(level.findtext('{*}Channel'))] = int(level.get('Value'))
if set(levels) != set(range(47,143)):
    raise ValueError('Memórias ou limites incompletos')
textures = []
originais = E.parse(str(BASE / 'botoes-originais.xml'))
for widget in (2660,2661,2668,2662,2663,2664,2665,2669,2666,2667,*range(2740,2750)):
    name = root.findtext(f'.//{{*}}Button[@ID="{widget}"]/{{*}}Appearance/{{*}}BackgroundImage')
    if name is None:
        name = originais.findtext(f'./Button[@ID="{widget}"]/Appearance/BackgroundImage')
    path = BASE.parent / name
    if path.resolve().parent != (BASE/'texturas').resolve():
        raise ValueError(name)
    textures.append('data:image/svg+xml;base64,' + b64encode(path.read_bytes()).decode('ascii'))
html = target.read_text(encoding='utf-8')
start = html.index('var resonancePalettes = ')
end = html.index(',photos=[',start)
body = (definitions + 'var resonancePositions={}, Engine={getChannelValue:(u,c)=>('
        + json.dumps(levels) + ')[c]}, textures=' + json.dumps(textures))
target.write_text(html[:start] + body + html[end:], encoding='utf-8')

# A versão Performance usa o mesmo motor e texturas, sem o arquivo de fotos.
performance = BASE / 'simulacao/performance.html'
page = performance.read_text(encoding='utf-8')
begin = page.index('var resonancePalettes = ')
finish = page.index(';\nconst $=id=>', begin)
page = page[:begin] + body + page[finish:]
web = (BASE.parent / 'controle-web/operadores.js').read_text(encoding='utf-8')
first, last = '// Início dos controles compartilhados', '// Fim dos controles compartilhados'
controls = web[web.index(first):web.index(last)]
performance.write_text(page[:page.index(first)] + controls + page[page.index(last):], encoding='utf-8')
