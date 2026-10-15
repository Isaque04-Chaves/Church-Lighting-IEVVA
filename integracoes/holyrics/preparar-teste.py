"""Gera uma cópia sem saída física, com Loopback interno e um ZIP para o teste no Windows."""
from pathlib import Path
import shutil
import xml.etree.ElementTree as ET
import zipfile

BASE = Path(__file__).resolve().parent
DATA = BASE.parents[1] / 'QLC Data'
NS = {'q': 'http://www.qlcplus.org/Workspace'}


def preparar():
    destino = BASE / 'teste-sem-dmx'
    destino.mkdir(exist_ok=True)
    for old in destino.glob('*.qxf'): old.unlink()
    tree = ET.parse(DATA / 'infraestrutura-iluminacao-igreja-univ1.qxw')
    root = tree.getroot()
    removidos = 0
    for mapa in root.findall('.//q:InputOutputMap', NS):
        for parent in mapa.iter():
            for child in list(parent):
                if child.tag in {f"{{{NS['q']}}}Input", f"{{{NS['q']}}}Output", f"{{{NS['q']}}}Feedback"} and not (parent.get('ID') == '2' and child.get('Plugin') == 'Loopback' and child.get('Line') == '0'):
                    parent.remove(child)
                    removidos += 1
    assert all(u.get('ID') == '2' and c.get('Plugin') == 'Loopback' and c.get('Line') == '0' for u in root.findall('.//q:InputOutputMap/q:Universe', NS) for c in u if c.tag in {f"{{{NS['q']}}}Input", f"{{{NS['q']}}}Output", f"{{{NS['q']}}}Feedback"})
    ET.register_namespace('', NS['q'])
    # QLC+ exige o DOCTYPE Workspace; ElementTree não o preserva ao ler.
    xml = ET.tostring(root, encoding='utf-8')
    (destino / 'ievva-teste-sem-dmx.qxw').write_bytes(
        b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE Workspace>\n' + xml)
    for profile in (DATA / 'perfis-orcamento').glob('*.qxf'):
        p = ET.parse(profile).getroot()
        pn = {'q': 'http://www.qlcplus.org/FixtureDefinition'}
        name = (p.findtext('q:Manufacturer', namespaces=pn) + '-' +
                p.findtext('q:Model', namespaces=pn)).replace(' ', '-') + '.qxf'
        shutil.copy2(profile, destino / name)
    for name in ['culto.js', 'README.md', 'ENSAIO.md', 'ensaio-culto.json',
                 'validacao.json', 'ensaio-resultado.json']:
        shutil.copy2(BASE / name, destino / name)
    archive = BASE / 'holyrics-teste-sem-dmx.zip'
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as z:
        for file in sorted(destino.iterdir()):
            if file.is_file(): z.write(file, file.name)
    print(f'{removidos} associações Input/Output removidas da cópia; ZIP: {archive}')
    return destino


if __name__ == '__main__':
    preparar()
