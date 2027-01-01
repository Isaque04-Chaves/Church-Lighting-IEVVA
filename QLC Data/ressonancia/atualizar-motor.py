"""Reincorpora as fontes do motor ao QXW vigente sem reescrever outras funções."""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import quote, unquote
import json
import re

from lxml import etree as E
from paletas.trajetorias import gradients
from integracao import BASE, LIGHTS, motor_source

DATA = BASE.parent
PROJECT = DATA / 'infraestrutura-iluminacao-igreja-univ1.qxw'
NS = {'q': 'http://www.qlcplus.org/Workspace'}


def context(workspace):
    engine = workspace.find('q:Engine', NS)
    fixtures = {int(f.findtext('q:ID', namespaces=NS)): f for f in engine.findall('q:Fixture', NS)}
    router = engine.find('q:Function[@ID="643"]', NS)
    code = '\n'.join(unquote(row.text or '') for row in router.findall('q:Command', NS))
    metadata = json.loads((DATA / 'wiki/console-nativa-audit.json').read_text())
    palettes = json.loads((BASE / 'paletas/biblioteca.json').read_text(encoding='utf-8'))['paletas']
    return {
        'resonancePalettes': palettes,
        'resonanceGradients': gradients(palettes),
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


def performance(text):
    # EFX sem aparelhos, como 982. Cada atributo tem um único propósito.
    fields = {1101+i: (f'Expressão {5*i}%', 2, str(5*i)) for i in range(21)}
    for i, name in enumerate(['Impacto', 'Expansão', 'Suspensão', 'Crescendo'], 1):
        fields[1121+i] = (name, 3, f'{i} + (Engine.getFunctionAttribute(1100,3)<8 ? 8 : 0)')
        fields[1130+i] = ('Segurar ' + name, 3, str(16+i))
    # Offset X independente do acento principal (rotação).
    fields[1137] = ('Segurar Impacto paralelo', 4, '17')
    fields[1138] = ('Pulso de Impacto paralelo', 4, 'Engine.getFunctionAttribute(1100,4)==1 ? 9 : 1')
    fields[1139] = ('Soltar Impacto paralelo', 4, '0')
    fields[1140] = ('Manter Impacto paralelo', 4, 'Engine.getFunctionAttribute(1100,4)==32 ? 40 : 32')
    fields[1135] = ('Soltar acento', 3, '0')
    fields[1136] = ('Manter acento', 3, 'Engine.getFunctionAttribute(1100,3)==32 ? 40 : 32')
    for i, name in enumerate(['Suave','Direta','Imersiva','Suspensa','Expansiva']):
        fields[1126+i] = ('Transição ' + name, 5, str(i))
    # O botão pede um destino explícito. O motor confere se ainda é o anterior.
    for i in range(10):
        name = re.search(fr'<Function ID="{1060+i}" Type="Script" Name="([^"]+)"', text)[1]
        fields[1141+i] = ('Retomar ' + name, 1, f'{i+1} + (Engine.getFunctionAttribute(1100,1)<16 ? 16 : 0)')
    template = re.search(r'  <Function ID="982" .*?</Function>', text, re.S)[0]
    bank = template.replace('ID="982"', 'ID="1100"').replace('Comandos e BPM / Ressonância','Performance IEVVA')
    for tag, value in [('Height',100), ('Rotation',0), ('StartOffset',0)]:
        bank = re.sub(fr'<{tag}>.*?</{tag}>', f'<{tag}>{value}</{tag}>', bank)
    # O atributo 5 é o deslocamento Y. O valor 4 de 982 ativaria Expansiva na abertura.
    bank = re.sub(r"<Offset>.*?</Offset>", "<Offset>0</Offset>", bank)
    front = bank.replace('ID="1100"', 'ID="1151"').replace('Performance IEVVA','Protecao frontal IEVVA')
    entries = {1100: bank, 1151: front.replace('<Height>100</Height>', '<Height>0</Height>')}
    fields[1152] = ('Proteger ministração', 2, '1')
    fields[1153] = ('Liberar ministração', 2, '0')
    for key, (name, attr, value) in fields.items():
        target = 1151 if key in (1152,1153) else 1100
        code = quote(f'Engine.setFunctionAttribute({target},{attr},{value});', safe='')
        entries[key] = f'  <Function ID="{key}" Type="Script" Name="{name}" Path="Ressonancia/Performance" Version="2">\n   <Speed FadeIn="0" FadeOut="0" Duration="0"/>\n   <Direction>Forward</Direction>\n   <RunOrder>Loop</RunOrder>\n   <Command>{code}</Command>\n  </Function>'
    for key, entry in entries.items():
        pattern = fr'  <Function ID="{key}" .*?</Function>'
        current = re.search(pattern, text, re.S)
        if current:
            names = {1100:'Performance IEVVA', 1151:'Protecao frontal IEVVA'}
            expected = f'Name="{names[key]}"' if key in names else 'Path="Ressonancia/Performance"'
            if expected not in current[0]:
                raise ValueError(f'ID ocupado {key}')
            text = text[:current.start()] + entry + text[current.end():]
        else:
            text = text.replace(' </Engine>', entry + '\n </Engine>')
    return text


def update(file, check):
    text = file.read_text()
    root = E.fromstring(text.encode())
    head = '\n'.join(f'var {name} = {json.dumps(value)};' for name, value in context(root).items())
    source = head + '\n' + motor_source()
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
    result = performance(result)
    if check and result != text:
        raise SystemExit('Fonte do motor diverge da função 960')
    if not check and result != text:
        file.write_text(result)


if __name__ == '__main__':
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('--verificar', action='store_true')
    args = cli.parse_args()
    update(PROJECT, args.verificar)
