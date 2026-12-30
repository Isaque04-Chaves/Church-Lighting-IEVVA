"""Valida a página de operadores em Chromium e numa cópia sem Input/Output.

Requer Python, lxml, playwright e Chromium. Não use no computador conectado ao DMX.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import re
from lxml import etree as E
from playwright.sync_api import sync_playwright

parser = ArgumentParser(description=__doc__)
parser.add_argument('--porta', type=int, default=18766)
parser.add_argument('--workspace', required=True, type=Path)
parser.add_argument('--saida', required=True, type=Path)
args = parser.parse_args()
tree = E.parse(str(args.workspace))
ns = {'q': tree.getroot().nsmap[None]}
if not __debug__:
    parser.error('Execute sem -O para manter as verificações ativas.')
links = tree.xpath('//q:InputOutputMap//*[@Plugin]', namespaces=ns)
if not links or any(link.get('Plugin') != 'Loopback' or link.get('Line') != '0'
                    or link.getparent().get('ID') != '2' for link in links):
    parser.error('Use exclusivamente a cópia isolada com Loopback no Universo 3.')

pages = ['CULTO', 'CORES', 'RESSONÂNCIA', 'MOVIMENTOS', 'MOVIMENTO AVANÇADO']
profile = Path(__file__).with_name('perfis-acesso.js').read_text(encoding='utf-8')
pin = re.search(r"technicianPIN\s*=\s*'(\d+)'", profile)[1]


def unlock(page):
    assert page.locator('.page-tab:visible').count() == 4
    page.click('#profileAccess')
    page.fill('#profilePIN', pin)
    page.click('#profileForm button[type=submit]')
    page.wait_for_function("document.body.dataset.operatorProfile === 'technician'")


def visit_sections(current, name):
    # Visite a navegação real antes de comparar controles web com widgets do QXW.
    reached = set()

    def collect():
        reached.update(current.locator('[data-id]:visible').evaluate_all(
            'els => els.map(el => el.dataset.id)'))

    buttons = current.locator('.panel-switch button[aria-pressed]').all()
    for button in buttons or [None]:
        if button:
            button.click()
        for details in current.locator('details:visible').all():
            assert not details.evaluate('el => el.open')
            summary=details.locator(':scope > summary')
            summary.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
            summary.click()
            assert details.evaluate('el => el.open'), (name,summary.inner_text(),summary.bounding_box())
        collect()
        for summary in current.locator('details:visible > summary').all():
            summary.click()
    if buttons:
        buttons[0].click()
    if name == 'MOVIMENTO AVANÇADO':
        current.get_by_role('tab', name='EDITAR POSIÇÕES').click()
        selector = current.locator('.move-scene-editor select')
        assert selector.locator('option').count() == 11
        for index in range(11):
            selector.select_option(str(index))
            fields = current.locator('.move-scene-editor input[data-widget-id]:visible')
            reached.update(fields.evaluate_all('els => els.map(el => el.dataset.widgetId)'))
        current.get_by_role('tab', name='EFEITOS').click()
    if name == 'RESSONÂNCIA':
        speed = current.locator('#speedSelect')
        assert speed.is_visible()
        reached.update(speed.locator('option:enabled').evaluate_all('els => els.map(el => el.value)'))
        current.locator('.palette-label').click()
        for i in range(9):
            option = current.locator('.palette-option').nth(i)
            assert option.is_visible()
            source = current.locator(f'[data-id="{2710 + i}"]').text_content().split(maxsplit=1)[1]
            assert option.get_attribute('data-name') == source
            reached.add(str(2710 + i))
        current.page.keyboard.press('Escape')
    return reached


# Every visible operational widget in the native XML must remain reachable on web.
console = tree.find('q:VirtualConsole', ns)
resonance_indicators = {2610, 2611, 2614, 2693, 2701, 2705, 2719, *range(2750, 2760)}
expected_controls = {}
for widget in tree.xpath('//q:VirtualConsole//*[@ID and @Caption]', namespaces=ns):
    if E.QName(widget).localname not in {'Button', 'Slider', 'XYPad', 'SpeedDial'}:
        continue
    # Indicadores nativos sem saída; a bateria de percentuais confere estas leituras.
    adjust = widget.find('q:Adjust', ns)
    if adjust is not None and 847 <= int(adjust.get('Function')) <= 854 and not widget.findall('.//q:Channel', ns):
        continue
    lineage = [widget, *widget.iterancestors()]
    def hidden_native(node):
        win = node.find('q:WindowState', ns)
        return win is not None and (win.get('Visible') == 'False' or float(win.get('X', '0')) < 0 or float(win.get('Y', '0')) < 0)
    widget_id = int(widget.get('ID'))
    # O editor, os pads e os efeitos são reposicionados na web.
    remapped = (800 <= widget_id <= 887 or E.QName(widget).localname == 'XYPad'
                or widget.getparent().get('ID') == '500')
    if not remapped and any(hidden_native(node) for node in lineage):
        continue
    page_node = next(node for node in lineage if node.getparent() == console)
    # Indicadores nativos substituídos por leitura de estado, andamento e progresso.
    if page_node.get('Caption') == 'RESSONÂNCIA' and widget_id in resonance_indicators:
        continue
    expected_controls.setdefault(page_node.get('Caption'), []).append({'id': widget.get('ID'), 'caption': widget.get('Caption')})
assert set(expected_controls) == set(pages), 'Falha ao identificar páginas operacionais do XML'
args.saida.mkdir(parents=True, exist_ok=True)
report = {'nativeControls': expected_controls, 'physicalOutput': False, 'browser': 'Chromium', 'layouts': [], 'checks': [], 'errors': []}
url = f'http://127.0.0.1:{args.porta}/operadores.html'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage', '--no-proxy-server'])
    try:
        for width, height in [(360, 800), (390, 844), (390, 664), (780, 300), (667, 375), (844, 390), (932, 430), (768, 1024), (1920, 1080)]:
            context = browser.new_context(viewport={'width': width, 'height': height}, has_touch=width < 1000, is_mobile=width < 700)
            page = context.new_page()
            page.on('pageerror', lambda e: report['errors'].append(str(e)))
            page.set_default_timeout(5000)
            page.goto(url)
            page.wait_for_selector('.operator-page', state='attached')
            page.wait_for_function('operatorConnected() && !vcRoot.inert')
            page.wait_for_timeout(100)
            assert page.locator('.operator-par').count() == 1
            assert page.locator('.operator-par input[type=range]').count() == 1
            assert page.locator('.operator-move .vc-xypad').count() == 4
            assert page.locator('.operator-move-adjustments .vc-slider').count() == 7
            for index, name in enumerate(pages):
                if name == 'MOVIMENTO AVANÇADO':
                    unlock(page)
                page.locator('.page-tab').nth(index).click()
                current = page.locator('.operator-page').nth(index)
                current.wait_for(state='visible')
                reached = visit_sections(current, name)
                reached.update(page.locator('.operator-safety:visible .vc-button:visible').evaluate_all(
                    'els => els.map(el => el.dataset.id)'))
                page.evaluate('window.scrollTo(0, 0)')
                metrics = page.evaluate('''() => {
                  const current = document.querySelector(`.operator-page[data-page-index="${state.selectedPage}"]`);
                  const buttons = [...current.querySelectorAll('.vc-button')].filter(el => el.checkVisibility());
                  return {scrollWidth: document.documentElement.scrollWidth,
                    headerHeight: document.querySelector('.topbar').getBoundingClientRect().height,
                    firstSceneY: current.querySelector('.operator-scene')?.getBoundingClientRect().top,
                    minWidth: Math.min(...buttons.map(el => el.offsetWidth)),
                    minHeight: Math.min(...buttons.map(el => el.offsetHeight)),
                    safety: [...document.querySelectorAll('.operator-safety:not([hidden]) .vc-button')].map(el => el.textContent.trim()),
                    hiddenSourceButtons: [...current.querySelectorAll('.vc-button')].filter(el => el.textContent.includes('Cor da cena') && el.checkVisibility()).length};
                }''')
                missing_controls = [w for w in expected_controls[name] if w['id'] not in reached]
                assert not missing_controls, (width, name, 'controles nativos ausentes', missing_controls)
                metrics['mirroredControls'] = len(expected_controls.get(name, []))
                assert metrics['scrollWidth'] <= width, (width, name, metrics)
                assert metrics['minWidth'] >= 44 and metrics['minHeight'] >= 44, (width, name, metrics)
                assert set(metrics['safety']) == {'PARAR EFEITOS', 'BLACKOUT'}
                assert metrics['hiddenSourceButtons'] == 0
                if width > height and width <= 1100 and height <= 600:
                    assert metrics['headerHeight'] + 44 <= height, (width, name, 'cabeçalho alto', metrics)
                    if name == 'CULTO':
                        assert metrics['firstSceneY'] < height - 80, (width, metrics)
                page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
                assert page.locator('.operator-safety:not([hidden])').bounding_box()['y'] < height
                page.evaluate('window.scrollTo(0, 0)')
                report['layouts'].append({'width': width, 'height': height, 'page': name, **metrics})
                if width < 700 and current.locator('.operator-rhythms').count():
                    current.locator('.operator-rhythms').evaluate_all('(els) => els.forEach(el => el.open = false)')
                if width in (390, 844, 1920):
                    page.screenshot(path=str(args.saida / f'{width}-{index}.png'), full_page=True)
            context.close()

        context = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        page = context.new_page()
        page.on('pageerror', lambda e: report['errors'].append(str(e)))
        messages = []
        page.on('websocket', lambda ws: ws.on('framesent', lambda msg: messages.append(msg)))
        page.set_default_timeout(5000)
        page.goto(url); page.wait_for_selector('.operator-page', state='attached'); page.wait_for_function('!vcRoot.inert')
        page.evaluate('setSelectedPage(0)')
        cue = page.get_by_role('button', name='LOUVOR', exact=True)
        cue_id = cue.get_attribute('data-id')
        page.wait_for_function('(id) => !state.widgets[id].el.classList.contains("state-active")', arg=cue_id)
        sent_before = len(messages)
        cue.tap()
        page.wait_for_timeout(700)
        cue_message = 'QLC+API|setFunctionStatus|193|1'
        assert cue_message in messages[sent_before:], messages[sent_before:]
        page.evaluate('setSelectedPage(1)')
        card = page.locator('.operator-par').first
        red = card.get_by_role('button', name='VERMELHO', exact=True)
        red_id = red.get_attribute('data-id')
        page.wait_for_function('(id) => !state.widgets[id].el.classList.contains("state-active")', arg=red_id)
        sent_before = len(messages)
        red.tap(); page.wait_for_timeout(400)
        red_message = red_id + '|255'
        assert red_message in messages[sent_before:] and red_message != cue_message, messages[sent_before:]
        slider = card.locator('input[type="range"]')
        slider.scroll_into_view_if_needed()
        rect = slider.bounding_box()
        previous = int(slider.input_value())
        target_x = .75 if previous < 128 else .25
        page.touchscreen.tap(rect['x'] + rect['width'] * target_x, rect['y'] + rect['height'] / 2)
        page.wait_for_timeout(100)
        actual = int(slider.input_value())
        assert actual > 128 if target_x == .75 else actual < 128
        assert actual != previous
        report['checks'].append('Toque real em cena, cor do grupo PAR e fader; comandos enviados aos widgets existentes')
        # Reconnection must refresh state, without replaying clicks or resetting levels.
        level = slider.input_value()
        page.evaluate('state.socket.close()')
        page.wait_for_function('vcRoot.inert')
        page.wait_for_function('operatorConnected() && !vcRoot.inert')
        page.evaluate('setSelectedPage(1)')
        assert page.locator('.operator-par').first.locator('input[type="range"]').input_value() == level
        report['checks'].append('Desconexão bloqueia controles e reconexão preserva o nível')
        unlock(page)
        page.locator('.page-tab').nth(4).tap()
        pad = page.locator('.operator-move .xypad-area').first
        page.get_by_role('button', name='CONTROLE MANUAL / LIBERAR FOCOS', exact=True).tap(); page.wait_for_timeout(200)
        pad.scroll_into_view_if_needed(); rect = pad.bounding_box()
        page.touchscreen.tap(rect['x'] + rect['width'] * .3, rect['y'] + rect['height'] * .7)
        page.wait_for_timeout(100)
        assert any('|XYPAD|' in msg for msg in messages)
        # Teste a área útil com o dedo fora da trilha de 6 px.
        for axis, field in [('Pan', 2), ('Tilt', 3)]:
            rail = page.get_by_role('slider', name=f'MOVE 1 {axis}', exact=True)
            rail.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
            bounds = rail.bounding_box()
            assert min(bounds['width'], bounds['height']) >= 44, (axis, bounds)
            for point in (.2, .8):
                messages.clear()
                x = bounds['x'] + bounds['width'] * (point if axis == 'Pan' else .5)
                y = bounds['y'] + bounds['height'] * (point if axis == 'Tilt' else .5)
                page.touchscreen.tap(x + (14 if axis=='Tilt' else 0), y + (14 if axis=='Pan' else 0))
                page.wait_for_timeout(120)
                moves = [msg for msg in messages if '|XYPAD|' in msg]
                assert len(moves)==1 and moves[0].startswith('283|XYPAD|'), (axis, moves)
                assert abs(float(moves[0].split('|')[field]) / 255 - point)<.1, (axis, point, moves)
        report['checks'].append('Pan e Tilt mantêm sentido e alvo de toque de pelo menos 44 px')
        adjustment = page.locator('.operator-move-adjustments .vc-slider').first
        adjustment.scroll_into_view_if_needed()
        control = adjustment.locator('input[type=range]').first
        rect = control.bounding_box()
        previous = int(control.input_value())
        target_x = .75 if previous < 128 else .25
        page.touchscreen.tap(rect['x'] + rect['width'] * target_x, rect['y'] + rect['height'] / 2)
        page.wait_for_timeout(200)
        actual = int(control.input_value())
        assert actual > 128 if target_x == .75 else actual < 128
        assert actual != previous
        assert any(msg.startswith(adjustment.get_attribute('data-id') + '|') for msg in messages)
        report['checks'].append('Toque na barra de ajustes dos quatro MOVEs envia valor DMX ao widget nativo')
        assert page.locator('.operator-position-readout[inert]').count() == 4
        report['checks'].append('Pad responde ao toque e leituras de posição permanecem bloqueadas')
        page.click('#profileAccess')
        page.locator('.page-tab').nth(1).tap()
        smoke = page.locator('.operator-smoke')
        fan = smoke.locator('[data-id="471"] input[type=range]')
        emission = smoke.locator('[data-id="473"] input[type=range]')
        for item in [fan, emission]:
            item.scroll_into_view_if_needed(); rect = item.bounding_box()
            page.touchscreen.tap(rect['x'] + rect['width'] / 2, rect['y'] + rect['height'] / 2)
            page.wait_for_timeout(250)
            assert int(item.input_value()) > 0
        fan_level = fan.input_value()
        smoke.get_by_role('button', name='PARAR FUMACA', exact=True).tap()
        page.wait_for_function('Number(state.widgets[473].input.value) === 0')
        assert emission.input_value() == '0' and fan.input_value() == fan_level
        fan.evaluate('(el) => { el.value = 0; el.dispatchEvent(new Event("input", {bubbles:true})); }')
        report['checks'].append('Toque nas duas barras de fumaça; PARAR zera ejeção e preserva ventoinhas')
        safety = page.locator('.operator-safety:not([hidden])')
        safety.get_by_role('button', name='BLACKOUT', exact=True).tap()
        safety.get_by_role('button', name='RETOMAR', exact=True).wait_for()
        assert page.locator('body.in-black').count()==1
        safety.get_by_role('button', name='RETOMAR', exact=True).tap()
        safety.get_by_role('button', name='BLACKOUT', exact=True).wait_for()
        assert page.locator('body.in-black').count()==0
        safety.get_by_role('button', name='PARAR EFEITOS', exact=True).tap()
        page.evaluate('setSelectedPage(0)')
        page.get_by_role('button', name='APAGAR CULTO', exact=True).tap()
        report['checks'].append('BLACKOUT ativa/libera; PARAR EFEITOS e APAGAR CULTO enviam comandos')
        assert not report['errors'], report['errors']
        report['success'] = True
        context.close()
    except Exception as e:
        report['success'] = False; report['failure'] = str(e)
        raise
    finally:
        browser.close()
        (args.saida / 'validacao-web.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(f"{len(report['layouts'])} layouts e controles de toque/conexão validados, sem saída física.")
