"""Reincorpora as fontes do motor ao QXW vigente sem reescrever outras funções."""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import quote, unquote
import json
import re

from lxml import etree as E
from integracao import BASE, LIGHTS

DATA = BASE.parent
PROJECT = DATA / 'infraestrutura-iluminacao-igreja-univ1.qxw'
NS = {'q': 'http://www.qlcplus.org/Workspace'}


def context(workspace):
    engine = workspace.find('q:Engine', NS)
    fixtures = {int(f.findtext('q:ID', namespaces=NS)): f for f in engine.findall('q:Fixture', NS)}
    router = engine.find('q:Function[@ID="643"]', NS)
    code = '\n'.join(unquote(row.text or '') for row in router.findall('q:Command', NS))
    metadata = json.loads((DATA / 'wiki/console-nativa-audit.json').read_text())
    return {
        'resonancePalettes': json.loads((BASE / 'paletas/biblioteca.json').read_text(encoding='utf-8'))['paletas'],
        'resonanceFixtures': [
            [id, int(fixtures[id].findtext('q:Address', namespaces=NS)),
             int(fixtures[id].findtext('q:Channels', namespaces=NS)) - (id in (10, 11, 22, 23))]
            for id in LIGHTS
        ],
        **{f'resonance{axis}Snapshots': json.loads(re.search(
            rf'var calibrated{axis}Targets=(\[.*?\]);', code)[1]) for axis in ('Pan', 'Tilt')},
        # Encerra supervisores antes dos sequenciadores para impedir que os reiniciem.
        'resonanceEffectFunctions': [
            *sorted({890, *range(1040,1044), *metadata['effects'].values()}),
            *sorted(set(metadata['chasers'].values())),
        ],
    }


def update(file, check):
    text = file.read_text()
    root = E.fromstring(text.encode())
    head = '\n'.join(f'var {name} = {json.dumps(value)};' for name, value in context(root).items())
    source = head + '\n' + '\n'.join((BASE / name).read_text() for name in ('estados.js', 'curvas.js', 'musicalidade.js', 'tap.js', 'paletas/compor.js', 'motor.js'))
    pattern = r'(<Function\b[^<>]*\bID="960"[^<>]*>)(.*?)(</Function>)'

    def replace(match):
        body = match[2]
        commands = list(re.finditer(r'<Command(?:/>|>.*?</Command>)', body, re.S))
        if not commands:
            raise ValueError('Função 960 sem comandos')
        previous = root.find('q:Engine/q:Function[@ID="960"]', NS)
        decoded = '\n'.join(unquote(row.text or '') for row in previous.findall('q:Command', NS))
        if decoded == '\n'.join(source.splitlines()):
            return match[0]
        indent = body[body.rfind('\n', 0, commands[0].start()) + 1:commands[0].start()]
        values = ('\n' + indent).join('<Command>' + quote(line, safe='') + '</Command>' for line in source.splitlines())
        return match[1] + body[:commands[0].start()] + values + body[commands[-1].end():] + match[3]

    result, count = re.subn(pattern, replace, text, flags=re.S)
    if count != 1:
        raise ValueError('Função 960 não identificada de forma única')
    if check and result != text:
        raise SystemExit('Fonte do motor diverge da função 960')
    if not check and result != text:
        file.write_text(result)


if __name__ == '__main__':
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('--verificar', action='store_true')
    args = cli.parse_args()
    update(PROJECT, args.verificar)
