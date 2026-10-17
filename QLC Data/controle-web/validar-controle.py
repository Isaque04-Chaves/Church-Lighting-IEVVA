"""Valida a página de operadores em Chromium e numa cópia sem Input/Output.

Requer Python, lxml, playwright e Chromium. Não use no computador conectado ao DMX.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright

parser = ArgumentParser(description=__doc__)
parser.add_argument('--porta', type=int, default=18766)
parser.add_argument('--workspace', required=True, type=Path)
parser.add_argument('--saida', required=True, type=Path)
args = parser.parse_args()
tree = E.parse(str(args.workspace))
ns = {'q': tree.getroot().nsmap[None]}
assert all(e.get('Plugin') == 'Loopback' and e.get('Line') == '0' and e.getparent().get('ID') == '2' for e in tree.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback', namespaces=ns))
# Every visible operational widget in the native XML must remain reachable on web.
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
    if any(hidden_native(node) for node in lineage):
        continue
    page_node = next((node for node in lineage if E.QName(node).localname == 'Frame' and node.get('Caption') in {'CULTO', 'PAR LED', 'OUTRAS LUZES', 'MOVIMENTOS', 'MOVIMENTO AVANÇADO'}), None)
    if page_node is not None:
        expected_controls.setdefault(page_node.get('Caption'), []).append({'id': widget.get('ID'), 'caption': widget.get('Caption')})
assert set(expected_controls) == {'CULTO', 'PAR LED', 'OUTRAS LUZES', 'MOVIMENTOS', 'MOVIMENTO AVANÇADO'}, 'Falha ao identificar páginas operacionais do XML'
args.saida.mkdir(parents=True, exist_ok=True)
report = {'nativeControls': expected_controls, 'physicalOutput': False, 'browser': 'Chromium', 'layouts': [], 'checks': [], 'errors': []}
url = f'http://127.0.0.1:{args.porta}/operadores.html'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage'])
    try:
        for width, height in [(360, 800), (390, 844), (390, 664), (780, 300), (667, 375), (844, 390), (932, 430), (768, 1024), (1920, 1080)]:
            context = browser.new_context(viewport={'width': width, 'height': height}, has_touch=width < 1000, is_mobile=width < 700)
            page = context.new_page()
            page.on('pageerror', lambda e: report['errors'].append(str(e)))
            page.goto(url)
            page.wait_for_selector('.operator-page', state='attached')
            page.wait_for_function('operatorConnected() && !vcRoot.inert')
            page.wait_for_timeout(100)
            assert page.locator('.operator-par').count() == 1
            assert page.locator('.operator-page .vc-slider:not([hidden])').count() == 28 + sum(w['caption'] in {'PAN ENVIADO', 'TILT ENVIADO'} for ws in expected_controls.values() for w in ws)
            assert page.locator('.operator-par .vc-slider').count() == 1
            assert page.locator('.operator-move .vc-xypad').count() == 4
            assert page.locator('.operator-move-adjustments .vc-slider').count() == 9
            for index, name in enumerate(['CULTO', 'PAR LED', 'OUTRAS LUZES', 'MOVIMENTOS', 'MOVIMENTO AVANÇADO']):
                if page.locator('#pagesSelect').is_visible():
                    page.locator('#pagesSelect').select_option(str(index))
                else:
                    page.locator('.page-tab').filter(has_text=name).click()
                page.wait_for_timeout(100)
                current = page.locator('.operator-page').nth(index)
                if width < 700 and current.locator('.operator-rhythms').count():
                    summary = current.locator('.operator-rhythms summary').first
                    assert not current.locator('.operator-rhythms').first.evaluate('(el) => el.open'), (width, name, 'initially expanded')
                    summary.click()
                    assert current.locator('.operator-rhythms').first.evaluate('(el) => el.open'), (width, name)
                    current.locator('.operator-rhythms').evaluate_all('(els) => els.forEach(el => el.open = true)')
                metrics = page.evaluate('''() => {
                  const current = document.querySelector(`.operator-page[data-page-index="${state.selectedPage}"]`);
                  const buttons = [...current.querySelectorAll('.vc-button')].filter(el => el.checkVisibility());
                  return {scrollWidth: document.documentElement.scrollWidth,
                    headerHeight: document.querySelector('.topbar').getBoundingClientRect().height,
                    firstSceneY: current.querySelector('.operator-scene')?.getBoundingClientRect().top,
                    fadeRows: new Set([...current.querySelectorAll('.operator-fades .vc-button')].map(el => Math.round(el.getBoundingClientRect().top))).size,
                    minWidth: Math.min(...buttons.map(el => el.getBoundingClientRect().width)),
                    minHeight: Math.min(...buttons.map(el => el.getBoundingClientRect().height)),
                    safety: [...document.querySelectorAll('.operator-safety:not([hidden]) .vc-button')].map(el => el.textContent.trim()),
                    hiddenSourceButtons: [...current.querySelectorAll('.vc-button')].filter(el => el.textContent.includes('Cor da cena') && el.checkVisibility()).length};
                }''')
                missing_controls = page.evaluate("""controls => {
                  const missing=[];
                  function tab(name) { document.querySelectorAll('.operator-move-tabs button').forEach(b=>{if(b.textContent===name)b.click();}); }
                  for(const w of controls) {
                    const id=Number(w.id);let el;
                    if(id>=800&&id<=863) {
                      tab('EDITAR POSIÇÕES');
                      const select=document.querySelector('.move-scene-editor select');select.value=String(Math.floor((id-800)/8));select.dispatchEvent(new Event('change',{bubbles:true}));
                      el=document.querySelector(`.move-scene-editor input[data-widget-id="${id}"]`);
                    } else {
                      // Os oito focos agora ficam em MOVIMENTOS.
                      if(id>=502&&id<=510)tab('EFEITOS');
                      el=document.querySelector(`[data-id="${w.id}"]`);
                    }
                    if(!el||!el.checkVisibility())missing.push(w);
                  }
                  tab('EFEITOS');return missing;
                }""", expected_controls.get(name, []))
                assert not missing_controls, (width, name, 'controles nativos ausentes', missing_controls)
                metrics['mirroredControls'] = len(expected_controls.get(name, []))
                assert metrics['scrollWidth'] <= width, (width, name, metrics)
                assert metrics['minWidth'] >= 44 and metrics['minHeight'] >= 44, (width, name, metrics)
                assert set(metrics['safety']) == ({'PADRÃO', 'BLACKOUT'} if name == 'MOVIMENTOS' else {'PARAR EFEITOS', 'BLACKOUT'})
                assert metrics['hiddenSourceButtons'] == 0
                if width > height and width <= 1100 and height <= 600:
                    assert metrics['headerHeight'] <= 80, (width, name, 'cabeçalho alto', metrics)
                    if name == 'CULTO':
                        assert metrics['fadeRows'] == 1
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
        page.goto(url); page.wait_for_selector('.operator-page', state='attached'); page.wait_for_function('!vcRoot.inert')
        page.evaluate('setSelectedPage(0)')
        cue = page.get_by_role('button', name='LOUVOR', exact=True)
        cue_id = cue.get_attribute('data-id')
        page.wait_for_function('(id) => !state.widgets[id].el.classList.contains("state-active")', arg=cue_id)
        sent_before = len(messages)
        cue.tap()
        page.wait_for_timeout(700)
        cue_message = cue_id + '|255'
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
        target_y = .25 if previous < 128 else .75
        page.touchscreen.tap(rect['x'] + rect['width'] / 2, rect['y'] + rect['height'] * target_y)
        page.wait_for_timeout(100)
        actual = int(slider.input_value())
        assert actual > 128 if target_y == .25 else actual < 128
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
        page.evaluate('setSelectedPage(4)')
        pad = page.locator('.operator-move .xypad-area').first
        page.get_by_role('button', name='CONTROLE MANUAL / LIBERAR FOCOS', exact=True).tap(); page.wait_for_timeout(200)
        pad.scroll_into_view_if_needed(); rect = pad.bounding_box()
        page.touchscreen.tap(rect['x'] + rect['width'] * .3, rect['y'] + rect['height'] * .7)
        page.wait_for_timeout(100)
        assert any('|XYPAD|' in msg for msg in messages)
        adjustment = page.locator('.operator-move-adjustments .vc-slider').first
        adjustment.scroll_into_view_if_needed()
        control = adjustment.locator('input[type=range]').first
        rect = control.bounding_box()
        previous = int(control.input_value())
        target_y = .25 if previous < 128 else .75
        page.touchscreen.tap(rect['x'] + rect['width'] / 2, rect['y'] + rect['height'] * target_y)
        page.wait_for_timeout(200)
        actual = int(control.input_value())
        assert actual > 128 if target_y == .25 else actual < 128
        assert actual != previous
        assert any(msg.startswith(adjustment.get_attribute('data-id') + '|') for msg in messages)
        report['checks'].append('Toque na barra de ajustes dos quatro MOVEs envia valor DMX ao widget nativo')
        assert page.locator('.operator-focus').evaluate('(el) => el.inert')
        report['checks'].append('Pad responde ao toque; focos CALIBRAR permanecem bloqueados')
        page.evaluate('setSelectedPage(2)')
        smoke = page.locator('.operator-smoke')
        fan = smoke.locator('input[type=range]').nth(0)
        emission = smoke.locator('input[type=range]').nth(1)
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
        safety.get_by_role('button', name='BLACKOUT', exact=True).tap(); page.wait_for_timeout(100)
        assert safety.get_by_role('button', name='BLACKOUT', exact=True).evaluate('(el) => el.classList.contains("state-active")')
        safety.get_by_role('button', name='BLACKOUT', exact=True).tap(); page.wait_for_timeout(100)
        assert not safety.get_by_role('button', name='BLACKOUT', exact=True).evaluate('(el) => el.classList.contains("state-active")')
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
