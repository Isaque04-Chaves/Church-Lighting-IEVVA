"""Atualiza as texturas embutidas no CSS a partir das artes da Virtual Console."""
from argparse import ArgumentParser
from base64 import b64encode
from pathlib import Path

WEB = Path(__file__).resolve().parent
TEXTURES = WEB.parent / 'ressonancia' / 'texturas'
CSS = WEB / 'operadores.css'
MARKER = '/* Texturas da Ressonância. Geradas por incorporar-texturas.py. */'
NAMES = ('supernova', 'voltage', 'pulse', 'prisma', 'vortex', 'tidal', 'aurora', 'eden', 'nebula', 'glory',
         'rupture', 'ignition', 'echo', 'kaleido', 'pendulum', 'gravity', 'rain', 'horizon', 'ember', 'sanctum')


def render():
    rules = [MARKER]
    for name in NAMES:
        image = b64encode((TEXTURES / f'{name}.svg').read_bytes()).decode('ascii')
        rules.append(f'[data-resonance="{name}"] {{ --resonance-texture: url("data:image/svg+xml;base64,{image}"); }}')
    return '\n'.join(rules) + '\n'


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--verificar', action='store_true')
    args = parser.parse_args()
    current = CSS.read_text(encoding='utf-8')
    before, _, after = current.partition(MARKER)
    lines = after.removeprefix('\n').splitlines(keepends=True)
    while lines and lines[0].startswith('[data-resonance="') and '--resonance-texture:' in lines[0]:
        lines.pop(0)
    updated = before.rstrip() + '\n\n' + render() + ''.join(lines)
    if args.verificar:
        if current != updated:
            parser.error('As texturas embutidas estão desatualizadas.')
    elif current != updated:
        CSS.write_text(updated, encoding='utf-8')
