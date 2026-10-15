"""Cria cópia de teste ArtNet restrita ao loopback; nunca abre o projeto original.

O receptor deve escutar 127.0.0.2:6454; o plugin usa a interface 127.0.0.1.
"""
from argparse import ArgumentParser
from pathlib import Path
from lxml import etree as E

parser = ArgumentParser(description=__doc__)
parser.add_argument('--entrada', required=True, type=Path)
parser.add_argument('--saida', required=True, type=Path)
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
universe = tree.find('.//q:InputOutputMap/q:Universe[@ID="0"]', ns)
assert universe is not None
output = E.SubElement(universe, q('Output'), Plugin='ArtNet', Line='0', UID='127.0.0.1', Name='127.0.0.1')
E.SubElement(output, q('PluginParameters'), outputIP='127.0.0.2', outputUni='0', transmitMode='Full')
tree.write(str(args.saida), encoding='UTF-8', xml_declaration=True)
print('Cópia restrita ao loopback:', args.saida)
