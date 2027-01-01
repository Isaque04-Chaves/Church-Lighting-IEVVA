"""Gera o catálogo autônomo e a tabela DMX sem editar o projeto QLC+."""
import csv
import json
import re
from pathlib import Path
from html import escape
from trajetorias import gradients

BASE = Path(__file__).resolve().parent
WHEEL = {'white': 0, 'red': 20, 'blue': 55, 'amber': 110}
NAMES = {'white': 'Branco', 'red': 'Vermelho', 'blue': 'Azul', 'amber': 'Âmbar'}


def validate(data):
    engine = (BASE.parent / 'estados.js').read_text(encoding='utf-8')
    wheel = re.search(r'var resonanceMoveColors = \{([^}]+)\}', engine)[1]
    assert dict((k, int(v)) for k, v in re.findall(r'(\w+):\s*(\d+)', wheel)) == WHEEL
    assert data['original'] == {'nome': 'Original', 'modo': 'nativo'}
    assert data['componentes'] == ['Dominante','Secundária','Profundidade','Destaque','Branco','Transição']
    palettes = data['paletas']
    assert len(palettes) == len({p['id'] for p in palettes}) == 8
    for p in palettes:
        assert re.fullmatch('[a-z]+', p['id']) and p['id'] != 'original'
        for key in ('par', 'painel', 'cobFrio', 'roda'):
            assert len(p[key]) == 6, (p['id'], key)
        for row in p['par'] + p['painel']:
            assert len(row) == 4 and all(type(v) is int and 0 <= v <= 255 for v in row)
        assert all(not w or r == g == b == 255 for r,g,b,w in p['painel'])
        assert p['par'][4][3] and p['painel'][4][3] and p['roda'][4] == 'white'
        assert all(type(v) is int and 0 <= v <= 200 for v in p['cobFrio'])
        assert set(p['roda']) <= WHEEL.keys()


def preview(rgbw):
    # Aproximação visual. A soma não é enviada aos aparelhos.
    return '#' + ''.join('%02x' % round(255 * min(1, (v + rgbw[3]) / 255)**0.66)
                         for v in rgbw[:3])


def build():
    data = json.loads((BASE / 'biblioteca.json').read_text(encoding='utf-8'))
    validate(data)
    # Cinco pontos do percurso completo. A abertura varia conforme a partitura.
    curves = gradients(data["paletas"])
    panel = BASE.parents[1] / 'controle-web/operadores.js'
    samples = [[p['uso'].split(' · ')[-1], *[preview(rgb+[0]) for rgb in curves[p['id']][::8]]]
               for p in data['paletas']]
    line = 'const paletteSamples = ' + json.dumps(samples, ensure_ascii=False) + ';'
    script, count = re.subn(r'^const paletteSamples = .*?;$', lambda _: line,
                            panel.read_text(encoding='utf-8'), flags=re.M)
    assert count == 1
    panel.write_text(script, encoding='utf-8')
    cards = []
    with (BASE / 'receitas.csv').open('w', newline='', encoding='utf-8-sig') as out:
        writer = csv.writer(out, delimiter=';', lineterminator='\n')
        writer.writerow(['Paleta','Componente'] + [f'{device} CH{i}' for device in
                         ('PAR','Estrobo','COB') for i in range(2,6)] + ['MOVE CH8','Cor MOVE'])
        for number, p in enumerate(data['paletas'], 1):
            samples, rows = [], []
            for i, label in enumerate(data['componentes']):
                par, panel, cold, wheel = (p[key][i] for key in ('par','painel','cobFrio','roda'))
                cob = [200-cold]*2 + [cold]*2
                writer.writerow([p['nome'],label,*par,*panel,*cob,WHEEL[wheel],NAMES[wheel]])
                samples.append(f'<div><i style="background:{preview(par)}"></i>{label}</div>')
                cells = [label, *(' '.join(map(str, ch)) for ch in (par,panel,cob)),
                         f'{NAMES[wheel]} {WHEEL[wheel]}']
                rows.append('<tr>'+''.join(f'<td>{v}</td>' for v in cells)+'</tr>')
            cards.append(f'''<article><b>{number:02}</b><h2>{escape(p["nome"])}</h2>
<p>{escape(p["uso"])}</p><section>{"".join(samples)}</section>
<details><summary>Ver canais DMX</summary><aside><table><thead><tr>
<th>Componente</th><th>PAR</th><th>Estrobo</th><th>COB</th><th>MOVE</th>
</tr></thead><tbody>{"".join(rows)}</tbody></table></aside></details></article>''')
    template = (BASE / 'modelo.html').read_text(encoding='utf-8')
    (BASE / 'catalogo.html').write_text(template.replace('<!--cards-->', '\n'.join(cards)), encoding='utf-8')


if __name__ == '__main__':
    build()
