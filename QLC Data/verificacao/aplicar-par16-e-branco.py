"""Migracao pontual do QXW: remove reservas e aplica branco RGBW integral."""
from pathlib import Path
from urllib.parse import unquote, quote
import re
from lxml import etree as E

BASE = Path(__file__).resolve().parents[1]
PROJECT = BASE / 'infraestrutura-iluminacao-igreja-univ1.qxw'
RESERVE = {'30', '31', '32', '33'}
STROBES = {'16', '17', '18', '19'}
WHITE = {'96', '100', '104', '108', '188', '189', '190', '191'}
SWEEPS = {239: range(530, 534), 353: range(540, 544),
          544: range(561, 565), 584: range(601, 605)}


def migrate():
    tree = E.parse(str(PROJECT))
    ns = {'q': tree.getroot().nsmap[None]}
    engine = tree.find('q:Engine', ns)
    fixtures = {x.findtext('q:ID', namespaces=ns): x for x in engine.findall('q:Fixture', ns)}
    functions = {x.get('ID'): x for x in engine.findall('q:Function', ns)}
    assert {fixtures[i].findtext('q:Name', namespaces=ns) for i in RESERVE} == {
        f'PAR LED {i}' for i in range(17, 21)}
    removed = set()
    for chase_id, steps in SWEEPS.items():
        chase = functions[str(chase_id)]
        omitted = set(map(str, steps))
        assert {s.text for s in chase.findall('q:Step', ns)} >= omitted
        for step in chase.findall('q:Step', ns):
            if step.text in omitted:
                peak = [v.get('ID') for v in functions[step.text].findall('q:FixtureVal', ns) if v.text == '0,255']
                assert len(peak) == 1 and peak[0] in RESERVE
                chase.remove(step)
        for index, step in enumerate(chase.findall('q:Step', ns)):
            step.set('Number', str(index))
        removed.update(omitted)

    # Keep the tail continuous across the former reserve positions.
    for first in (545, 605):
        for i in range(3):
            vals = {v.get('ID'): v for v in functions[str(first + i)].findall('q:FixtureVal', ns)}
            for offset in range(3 - i):
                vals[str(29 - offset)].text = vals[str(33 - offset)].text

    for fid, fn in functions.items():
        values = fn.findall('q:FixtureVal', ns)
        if values and all(v.get('ID') in RESERVE for v in values):
            removed.add(fid)
    for fid in RESERVE:
        engine.remove(fixtures[fid])
    for fid in removed:
        engine.remove(functions[fid])
    for node in tree.xpath('//q:FixtureVal[@ID="30" or @ID="31" or @ID="32" or @ID="33"] | //*[@Fixture="30" or @Fixture="31" or @Fixture="32" or @Fixture="33"]', namespaces=ns):
        node.getparent().remove(node)
    for node in tree.xpath('//q:Function[not(@ID)]', namespaces=ns):
        if (node.text or '').strip() in removed:
            node.getparent().remove(node)
    calls = re.compile(r'Engine\.(startFunction|stopFunction|setFixture)\(\s*(\d+)\s*([,\)])[^;]*;')
    for cmd in tree.xpath('//q:Command', namespaces=ns):
        original = unquote(cmd.text or '')
        updated = calls.sub(lambda m: '' if m[2] in (RESERVE if m[1] == 'setFixture' else removed) else m[0], original)
        if updated != original:
            if updated.strip():
                cmd.text = quote(updated, safe='')
            else:
                cmd.getparent().remove(cmd)
    for fid in WHITE:
        values = functions[fid].findall('q:FixtureVal', ns)
        assert len(values) == 1 and values[0].get('ID') in STROBES
        val = values[0]
        fields = val.text.split(',')
        channels = dict(zip(fields[::2], fields[1::2]))
        assert [channels[str(i)] for i in range(1, 5)] == ['0', '0', '0', '255']
        channels.update({str(i): '255' for i in range(1, 5)})
        val.text = ','.join(item for pair in channels.items() for item in pair)
    for label in tree.xpath('//q:Label[@ID="46" or @ID="57"]', namespaces=ns):
        label.set('Caption', label.get('Caption').replace('20 aparelhos', '16 aparelhos').replace('20 PAR LEDs', '16 PAR LEDs'))
    assert len([f for f in engine.findall('q:Fixture', ns) if f.findtext('q:Name', namespaces=ns).startswith('PAR LED ')]) == 16
    for step in tree.xpath('//q:Step', namespaces=ns):
        assert step.text not in removed
    data = E.tostring(tree, encoding='UTF-8', xml_declaration=True)
    E.fromstring(data)
    PROJECT.write_bytes(data)
    print(f'16 PARs; {len(removed)} cenas exclusivas removidas; 8 cenas RGBW atualizadas.')


if __name__ == '__main__':
    migrate()
