"""Prepara uma cópia isolada, sem entradas/saídas. Nunca altera o original."""
import argparse
from pathlib import Path
import shutil
import xml.etree.ElementTree as ET

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--destino', type=Path, required=True)
args = parser.parse_args()
source = Path(__file__).resolve().parent.parent
args.destino.mkdir(parents=True, exist_ok=True)
target = args.destino / 'mobile-test.qxw'
if target.resolve() == (source / 'infraestrutura-24-aparelhos-centralizado.qxw').resolve():
    parser.error('O destino deve ser separado do projeto de operação.')
ET.register_namespace('', 'http://www.qlcplus.org/Workspace')
tree = ET.parse(source / 'infraestrutura-24-aparelhos-centralizado.qxw')
ns = {'q': 'http://www.qlcplus.org/Workspace'}
for universe in tree.findall('.//q:InputOutputMap/q:Universe', ns):
    for node in list(universe):
        if node.tag.rsplit('}', 1)[-1] in ('Input', 'Output'):
            universe.remove(node)
assert not tree.findall('.//q:InputOutputMap//q:Output', ns)
assert not tree.findall('.//q:InputOutputMap//q:Input', ns)
assert len(tree.findall('.//q:Engine/q:Fixture', ns)) == 24
xml = ET.tostring(tree.getroot(), encoding='unicode')
target.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE Workspace>\n' + xml, encoding='utf-8')
for profile in (source / 'perfis-orcamento').glob('*.qxf'):
    root = ET.parse(profile).getroot()
    pns = {'q': root.tag[1:].split('}')[0]}
    name = (root.findtext('q:Manufacturer', namespaces=pns) + '-' + root.findtext('q:Model', namespaces=pns)).replace(' ', '-') + '.qxf'
    shutil.copy2(profile, args.destino / name)
print(f'Cópia com 24 aparelhos e sem entradas/saídas: {target}')
