"""Empacota o painel de operadores e a mesa local em um HTML sem rede."""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import unquote
from xml.etree import ElementTree
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import re
import runpy

HERE = Path(__file__).resolve().parent
WEB = HERE.parent
PROJECT = WEB.parent / 'infraestrutura-iluminacao-igreja-univ1.qxw'
BUNDLE = HERE / 'IEVVA-Offline.html'
BASE = HERE / 'webaccess-5.3.1.zip'
INSTALLER = runpy.run_path(str(WEB / 'instalar-controle.py'))


def compact(data):
    return json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(',', ':')).replace('<', r'\u003c')


def native_files(folder=None, console=None):
    # Única dependência congelada. Não requer acesso ao servidor para regerar.
    if not folder:
        with ZipFile(BASE) as archive:
            return {name: archive.read(name).decode() for name in archive.namelist()}
    files = {name: (folder / name).read_text(encoding='utf-8') for name in INSTALLER['NATIVE']}
    vc = json.loads(console.read_text(encoding='utf-8'))
    # O WebAccess inclui o caminho absoluto dos SVGs do PC. As mesmas
    # texturas já vêm incorporadas nas folhas de recursos do painel.
    for page in vc['pages']:
        for item in [page, *widget_map(page).values()]:
            if item.get('bgImage'):
                item['bgImage'] = ''
    files['vc.json'] = compact(vc)
    files['LICENSE'] = (folder / 'LICENSE').read_text(encoding='utf-8')
    return files


def widget_map(parent):
    result = {}
    for item in parent.get('children', []):
        result[item['id']] = item
        result.update(widget_map(item))
    return result


def controls(vc, root):
    # Lê os valores iniciais e vínculos do projeto, nunca uma sessão do operador.
    pages = root.find('VirtualConsole').findall('Frame')
    if vc['app']['version'] != '5.3.1' or len(pages) != len(vc['pages']):
        raise ValueError('Exporte uma Virtual Console compatível do QLC+ 5.3.1.')
    sliders, pads, buttons = {}, {}, {}
    for source, page in zip(pages, vc['pages']):
        widgets = widget_map(page)
        xml = {int(w.get('ID')): w for w in source.iter()
               if w is not source and w.tag in ('Frame', 'SoloFrame', 'Label', 'Slider', 'XYPad', 'Button')}
        if source.get('Caption') != page['caption'] or widgets.keys() != xml.keys():
            raise ValueError('A estrutura da console mudou. Atualize vc.json da cópia isolada.')
        for key, node in xml.items():
            item = widgets[key]
            if node.get('Caption') != item['caption'] or node.tag != item['type'].replace(' ', ''):
                raise ValueError(f'Atualize a console do WebAccess. Widget {key} divergente.')
            if node.tag == 'Button':
                fn = int(node.find('Function').get('ID'))
                item.update(functionId=fn, state=0)
                buttons[key] = fn
            elif node.tag == 'XYPad':
                item['position'] = {axis: float(node.find(name).get('Position'))
                                    for axis, name in [('x', 'Pan'), ('y', 'Tilt')]}
                pads[key] = [int(node.find('Fixture').get('ID')), int(node.find('Pan/Input').get('Channel'))]
            elif node.tag == 'Slider':
                level = node.find('Level')
                item.update(value=int(level.get('Value')), rangeLow=int(level.get('LowLimit')),
                            rangeHigh=int(level.get('HighLimit')))
                slider = {'value': item['value'], 'max': item['rangeHigh'], 'min': item['rangeLow']}
                adjustment = node.find('Adjust')
                if adjustment is not None:
                    slider['adjust'] = [int(adjustment.get(k)) for k in ('Function', 'Attribute')]
                if len(level):
                    slider['channels'] = [[int(c.get('Fixture')), int(c.text)] for c in level]
                signal = node.find('Input')
                if signal is not None:
                    if signal.get('Universe') != '2':
                        raise ValueError('Entrada diferente do Loopback interno.')
                    slider['input'] = int(signal.get('Channel'))
                sliders[key] = slider
        for frame in source.iter('Frame'):
            members = frame.findall('Slider')
            for fader in members:
                if fader.findtext('SliderMode') == 'Submaster':
                    for target in members:
                        if target.findtext('SliderMode') == 'Level':
                            sliders[int(target.get('ID'))]['master'] = int(fader.get('ID'))
    return dict(sliders=sliders, pads=pads, buttons=buttons)


def program(key, node):
    # O QXW contém o JavaScript original. Suspenda as esperas do QLC+ sem
    # bloquear a UI. As únicas esperas aninhadas ficam no roteador de MOVEs.
    code = '\n'.join(unquote(line.text or '') for line in node.findall('Command'))
    if key == 643:
        names = ('confirmedFocus', 'selectPosition', 'movementTick', 'startDance', 'positionDispatch',
                 'positionTick', 'positionFeedback', 'readPositionPads')
        for name in names:
            code = code.replace('function ' + name + '(', 'function* ' + name + '(')
            code = re.sub(r'(?<!function\* )\b' + name + r'\(([^()]*)\)', r'(yield* ' + name + r'(\1))', code)
    code = re.sub(r'Engine\.waitTime\(([\w.]+)\)', r'(yield \1)', code)
    if 'Engine.waitTime' in code or '</script' in code.lower():
        raise ValueError(f'Script incompatível com a cópia local. Função {key}.')
    # As listas de exclusão mútua repetem milhares de chamadas idênticas.
    def stops(match):
        ids = re.findall(r'\d+', match[0])
        return 'Engine.stopList([' + ','.join(ids) + ']);\n'
    code = re.sub(r'(?:^Engine\.stopFunction\(\d+\);\n){3,}', stops, code, flags=re.M)
    return f'{key}: function* (Engine) {{\n{code}\n}}'


def project(vc):
    root = ElementTree.parse(PROJECT).getroot()
    for element in root.iter():
        element.tag = element.tag.split('}')[-1]
    engine = root.find('Engine')
    patch = {int(f.findtext('ID')): int(f.findtext('Universe')) * 512 + int(f.findtext('Address'))
             for f in engine.findall('Fixture')}
    scenes, chasers, banks, scripts = {}, {}, {}, []
    for fn in engine.findall('Function'):
        key = int(fn.get('ID'))
        kind = fn.get('Type')
        if kind == 'Script':
            scripts.append(program(key, fn))
        elif kind == 'EFX':
            banks[key] = [1] + [float(fn.findtext(tag)) for tag in ('Width', 'Height', 'Rotation', 'StartOffset',
                                                                    'Axis[@Name="X"]/Offset', 'Axis[@Name="Y"]/Offset')]
        elif kind == 'Scene':
            values = []
            for target in fn.findall('FixtureVal'):
                base = patch[int(target.get('ID'))]
                numbers = iter(map(int, target.text.split(',')))
                for channel in numbers:
                    values.extend((base + channel, next(numbers)))
            scenes[key] = [int(fn.find('Speed').get('FadeIn')), int(fn.find('Speed').get('FadeOut')), values]
        elif kind == 'Chaser':
            steps = [[int(s.text), int(s.get('FadeIn')), int(s.get('Hold')), int(s.get('FadeOut'))]
                     for s in fn.findall('Step')]
            chasers[key] = [fn.findtext('RunOrder') == 'Loop', steps]
        else:
            raise ValueError(f'Tipo de função sem suporte local. {kind}')
    data = dict(autostart=int(engine.get('Autostart')), patch=patch, scenes=scenes, chasers=chasers,
                banks=banks, **controls(vc, root))
    return compact(data) + ', {\n' + ',\n'.join(scripts) + '\n}, ' + compact(vc)


def build(native):
    revision, resources = INSTALLER['build']()
    page = resources['operadores.html'].decode()
    code = project(json.loads(native['vc.json']))
    def embed(match):
        name = match[1]
        if name == 'recursos.js':
            return '\n'.join(f'<style>{value.decode()}</style>' for file, value in resources.items()
                             if file.startswith('recursos-') and file.endswith('.css'))
        content = native[name] if name in native else resources[name].decode()
        if name == 'webaccess-v5.css':
            # A aplicação usa Inter e os seus próprios ícones, sem fontes /qrc.
            content = re.sub(r'@font-face\s*\{[^}]*?/qrc/[^}]*\}', '', content)
        tag = 'style' if name.endswith('.css') else 'script'
        if '</' + tag in content.lower():
            raise ValueError('Fechamento de elemento em ' + name)
        return f'<{tag} data-file="{name}">\n{content}\n</{tag}>'

    page = re.sub(r'<(?:link rel="stylesheet" href|script (?:defer )?src)="([\w.-]+)(?:\?v=\w+)?"(?:></script>|>)', embed, page)
    if re.search(r'<(?:link|script)\b[^>]*(?:href|src)=', page):
        raise ValueError('Referência externa no painel.')
    page = page.replace('<title>', '''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'">
  <link rel="icon" href="data:,">
  <title>Offline · ''').replace(f'· {revision}</small>', f'· {revision} · Offline</small>')
    # O painel mantém o PIN, mas a edição nunca grava no projeto original.
    for online, offline in (
        ('Valores confirmados pela mesa.', 'Valores aplicados localmente.'),
        ('Aguardando confirmação da mesa…', 'Aplicando nesta sessão…'),
        ('Campos alterados enviados.', 'Campos alterados nesta cópia.'),
        ('Use Salvar no QLC+ para manter após fechar.', 'As mudanças duram até recarregar.'),
        ('Confira novos ajustes no local e use Salvar no QLC+.', 'A edição vale apenas nesta sessão offline.'),
        ('Saída do QLC+ em ordem de endereço.', 'Saída local em ordem de endereço.'),
        ('QLC+  P ${pan.', 'Local  P ${pan.'),
    ):
        page = page.replace(online, offline)
    page = page.replace('Conectando à mesa. Os controles serão liberados após a conexão.',
                        'Abra este arquivo em um navegador ou leitor HTML com JavaScript. A prévia do app Arquivos pode bloquear os controles.')
    page = page.replace('Conectando…', 'Offline').replace('Estado da mesa', 'Estado local').replace('no QLC+', 'na cópia offline')
    local = (HERE / 'mesa-local.js').read_text(encoding='utf-8')
    license_text = native['LICENSE'] + '\n' + (WEB / 'fonts/Inter/OFL.txt').read_text(encoding='utf-8')
    extra = f'''<style>
    #app #wsStatus.connected::before {{color:#e6a43c; background:currentColor!important; box-shadow:none}}
    #app #wsStatus::after {{content:"Offline"}}
  </style>
  <script type="text/plain" id="licencas">WebAccess 5.3.1 · Massimo Callegari
  CSS adaptado para fontes locais. Transporte substituído pela mesa offline IEVVA.
{license_text}</script>
  <script>
({local})({code});
  </script>'''
    return page.replace('</body>', extra + '\n</body>').encode('utf-8')


def verify():
    if not BUNDLE.exists() or BUNDLE.read_bytes() != build(native_files()):
        raise SystemExit('Cópia offline desatualizada. Execute controle-web/offline/gerar.py.')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--verificar', action='store_true')
    parser.add_argument('--web-dir', type=Path, help='Importar WebAccess com LICENSE e vc.json da cópia isolada')
    parser.add_argument('--console', type=Path)
    args = parser.parse_args()
    if bool(args.web_dir) != bool(args.console) or (args.web_dir and args.verificar):
        parser.error('Para renovar a base, use --web-dir e --console juntos, sem --verificar.')
    if args.verificar:
        verify()
    else:
        native = native_files(args.web_dir, args.console)
        data = build(native)
        if args.web_dir:
            with ZipFile(BASE, 'w') as archive:
                for name, value in sorted(native.items()):
                    archive.writestr(ZipInfo(name), value, compress_type=ZIP_DEFLATED)
        BUNDLE.write_bytes(data)
    print(f'{BUNDLE.name} · {BUNDLE.stat().st_size} bytes · OK')


if __name__ == '__main__':
    main()
