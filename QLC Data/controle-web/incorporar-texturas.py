"""Gera os pacotes visuais independentes do cliente web, sem dependências externas."""
from argparse import ArgumentParser
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
import json

WEB = Path(__file__).resolve().parent
TEXTURES = WEB.parent / 'ressonancia' / 'texturas'
GROUPS = {
    'grade': ('rupture', 'ignition', 'echo', 'kaleido', 'pendulum', 'gravity', 'rain', 'horizon', 'ember', 'sanctum'),
    'originais': ('supernova', 'voltage', 'pulse', 'prisma', 'vortex', 'tidal', 'aurora', 'eden', 'nebula', 'glory')
}
MARKER = '  const packs = '


def assets():
    font = b64encode((WEB / 'fonts/Inter/InterLatin.woff2').read_bytes()).decode('ascii')
    yield 'inter', {'inter': len(font)}, (
        '@font-face { font-family: "Inter"; font-weight: 100 900; font-style: normal; '
        f'font-display: swap; src: url("data:font/woff2;base64,{font}"); }}\n')
    for name, names in GROUPS.items():
        images = {key: b64encode((TEXTURES / f'{key}.svg').read_bytes()).decode('ascii') for key in names}
        rules = ''.join(f'[data-resonance="{key}"] {{ --resonance-texture: url("data:image/svg+xml;base64,{image}"); }}\n'
                        for key, image in images.items())
        yield name, {key: len(image) for key, image in images.items()}, rules


def render():
    packs = {}
    for name, sizes, css in assets():
        packs[name] = {'version': sha256(css.encode()).hexdigest()[:16], 'sizes': sizes}
        yield WEB / f'recursos-{name}.css', css
    script = WEB / 'recursos.js'
    before, marker, rest = script.read_text(encoding='utf-8').partition(MARKER)
    if not marker:
        raise ValueError(f'Marcador ausente em {script.name}')
    catalog = json.dumps(packs, separators=(',', ':'))
    yield script, before + marker + catalog + ';\n' + rest.split('\n', 1)[1]


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--verificar', action='store_true')
    args = parser.parse_args()
    for path, content in render():
        if path.exists() and path.read_text(encoding='utf-8') == content:
            continue
        if args.verificar:
            parser.error(f'{path.name} desatualizado. Execute {Path(__file__).name}.')
        path.write_text(content, encoding='utf-8', newline='\n')
