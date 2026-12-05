"""Cria cópia de teste sem saída física, com Loopback interno e ArtNet local opcional.

O receptor deve escutar 127.0.0.2:6454; o plugin usa a interface 127.0.0.1.
"""
from argparse import ArgumentParser
from pathlib import Path, PurePosixPath
from shutil import copy2
from lxml import etree as E

parser = ArgumentParser(description=__doc__)
parser.add_argument('--entrada', required=True, type=Path)
parser.add_argument('--saida', required=True, type=Path)
parser.add_argument('--somente-interno', action='store_true', help='mantém somente o Loopback interno e copia perfis e texturas junto do QXW')
args = parser.parse_args()
if args.entrada.resolve() == args.saida.resolve():
    parser.error('Entrada e saída devem ser diferentes.')
main = Path(__file__).resolve().parents[1] / 'infraestrutura-iluminacao-igreja-univ1.qxw'
if args.saida.resolve() == main.resolve():
    parser.error('Não é permitido substituir o arquivo de operação.')
tree = E.parse(str(args.entrada))
ns = {'q': tree.getroot().nsmap[None]}
q = lambda name: '{' + ns['q'] + '}' + name
for node in tree.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback', namespaces=ns):
    # Os comandos de brilho, centro e fade dependem deste circuito interno.
    if node.getparent().get('ID') == '2' and node.get('Plugin') == 'Loopback' and node.get('Line') == '0':
        continue
    node.getparent().remove(node)
if args.somente_interno:
    source_dir = args.entrada.resolve().parent
    output_dir = args.saida.resolve().parent
    companions = []
    fixture_models = {
        (fixture.findtext('q:Manufacturer', namespaces=ns), fixture.findtext('q:Model', namespaces=ns))
        for fixture in tree.findall('.//q:Engine/q:Fixture', ns)
    }
    for manufacturer, model in sorted(fixture_models):
        companions.append(PurePosixPath(f'{manufacturer}-{model}'.replace(' ', '-') + '.qxf'))
    for image in tree.findall('.//q:Appearance/q:BackgroundImage', ns):
        path = PurePosixPath(image.text or '')
        if path.parts[:2] == ('ressonancia', 'texturas') and '..' not in path.parts:
            companions.append(path)
    for path in companions:
        if not (source_dir / path).is_file():
            parser.error(f'Arquivo necessário ausente: {source_dir / path}')
    for path in companions:
        source = source_dir / path
        target = output_dir / path
        if source.resolve() == target.resolve():
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        copy2(source, target)
else:
    universe = tree.find('.//q:InputOutputMap/q:Universe[@ID="0"]', ns)
    assert universe is not None
    output = E.SubElement(universe, q('Output'), Plugin='ArtNet', Line='0', UID='127.0.0.1', Name='127.0.0.1')
    E.SubElement(output, q('PluginParameters'), outputIP='127.0.0.2', outputUni='0', transmitMode='Full')
args.saida.parent.mkdir(parents=True, exist_ok=True)
tree.write(str(args.saida), encoding='UTF-8', xml_declaration=True)
print('Cópia restrita ao loopback:', args.saida)
