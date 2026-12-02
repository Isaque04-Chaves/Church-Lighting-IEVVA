"""Instala somente a apresentação dos operadores no diretório web do QLC+ 5.2.2."""
from argparse import ArgumentParser
from base64 import b64encode
from pathlib import Path
import shutil

parser = ArgumentParser(description=__doc__)
parser.add_argument('--web-dir', required=True, type=Path)
args = parser.parse_args()
target = args.web_dir.resolve()
for filename in ['webaccess-v5.js', 'webaccess-v5.css']:
    if not (target / filename).is_file():
        parser.error(f'{target}: falta {filename}; indique o diretório web do QLC+ 5.2.2.')
for filename in ['operadores.html', 'operadores.js', 'operadores.css', 'posicoes-moves.js', 'perfis-acesso.js']:
    shutil.copy2(Path(__file__).parent / filename, target / filename)
# O servidor do QLC+ 5.2.2 serve CSS local, mas resolve SVG como caminho do sistema.
# Incorpora as mesmas imagens usadas pela console no CSS instalado.
textures = Path(__file__).resolve().parent.parent / 'ressonancia' / 'texturas'
rules = []
for texture in sorted(textures.glob('*.svg')):
    image = b64encode(texture.read_bytes()).decode('ascii')
    rules.append(f'[data-resonance="{texture.stem}"]{{--resonance-texture:url(data:image/svg+xml;base64,{image});}}')
with (target / 'operadores.css').open('a', encoding='utf-8') as stylesheet:
    stylesheet.write('\n' + '\n'.join(rules) + '\n')
print('Instalado. Com o servidor web ativo, abra /operadores.html no endereço do computador da mesa.')
