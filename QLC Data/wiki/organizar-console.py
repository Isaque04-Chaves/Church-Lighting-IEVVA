"""Dimensiona a console existente sem recriar funções ou perder calibrações.

Exemplo: python3 organizar-console.py --aplicar
Sem --aplicar, grava somente uma cópia de teste sem saída física.
"""
from argparse import ArgumentParser
from copy import deepcopy
from pathlib import Path
from lxml import etree as E

base = Path(__file__).resolve().parents[1]
parser = ArgumentParser(description=__doc__)
parser.add_argument('--largura', type=int, default=1888)
parser.add_argument('--altura', type=int, default=1040, help='Área útil em Full HD/kiosk, descontando abas e barra lateral')
parser.add_argument('--aplicar', action='store_true')
parser.add_argument('--saida', type=Path, default=Path('/tmp/console-organizada.qxw'))
args = parser.parse_args()
if args.largura < 800 or args.altura < 500:
    parser.error('Use pelo menos 800 × 500 para a console nativa; celular usa o controle web.')
main = base / 'infraestrutura-24-aparelhos-centralizado.qxw'
tree = E.parse(str(main))
ns = {'q': tree.getroot().nsmap[None]}
before = deepcopy(tree)
pages = tree.xpath('/q:Workspace/q:VirtualConsole/q:Frame', namespaces=ns)
assert len(pages) == 4
for page in pages:
    root_geometry = page.find('q:WindowState', ns)
    sx = args.largura / int(root_geometry.get('Width'))
    sy = args.altura / int(root_geometry.get('Height'))
    for geometry in page.xpath('.//q:WindowState', namespaces=ns):
        for attr, scale in [('X', sx), ('Y', sy), ('Width', sx), ('Height', sy)]:
            geometry.set(attr, str(round(int(geometry.get(attr)) * scale)))
    for font in page.xpath('.//q:Appearance/q:Font', namespaces=ns):
        parts = font.text.split(',')
        parts[1] = str(max(11, round(int(parts[1]) * min(sx, sy))))
        font.text = ','.join(parts)
    root_geometry.set('X', '0'); root_geometry.set('Y', '0')
    root_geometry.set('Width', str(args.largura)); root_geometry.set('Height', str(args.altura))
    for child in page:
        g = child.find('q:WindowState', ns)
        if g is not None and int(g.get('X')) >= 0:
            assert int(g.get('X')) + int(g.get('Width')) <= args.largura
            assert int(g.get('Y')) + int(g.get('Height')) <= args.altura
# All behavior, monitor positions, equipment, functions and output remain identical.
comparison = deepcopy(tree)
for other in (before, comparison):
    vc = other.find('q:VirtualConsole', ns)
    for g in vc.xpath('.//q:WindowState | .//q:Appearance/q:Font', namespaces=ns):
        g.getparent().remove(g)
assert E.tostring(before) == E.tostring(comparison)
if not args.aplicar:
    for node in tree.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback', namespaces=ns):
        node.getparent().remove(node)
target = main if args.aplicar else args.saida
tree.write(str(target), encoding='UTF-8', xml_declaration=True, doctype='<!DOCTYPE Workspace>')
print(f'Console: {args.largura} × {args.altura}; arquivo: {target}; funções e calibrações preservadas.')
