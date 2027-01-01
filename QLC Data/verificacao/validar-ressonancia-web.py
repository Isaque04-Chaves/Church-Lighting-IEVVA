"""Valida a grade de ensaio ou completa no QLC+ aberto em uma cópia sem saída física."""
from argparse import ArgumentParser
from base64 import b64decode
import re
from pathlib import Path
from lxml import etree
from playwright.sync_api import sync_playwright

parser = ArgumentParser(description=__doc__)
parser.add_argument('workspace', type=Path)
parser.add_argument('port', type=int)
parser.add_argument('--chromium')
parser.add_argument('--somente-layout', action='store_true')
parser.add_argument('--capturas', type=Path)
args = parser.parse_args()
tree = etree.parse(str(args.workspace))
ns = {'q': tree.getroot().nsmap[None]}
links = tree.xpath('//q:InputOutputMap//*[@Plugin]', namespaces=ns)
if (sorted(etree.QName(x).localname for x in links) != ['Input', 'Output'] or
        any(x.get('Plugin') != 'Loopback' or x.get('Line') != '0' or x.getparent().get('ID') != '2' for x in links)):
    parser.error('Exige uma cópia com apenas Loopback interno de U3.')

names = ['Supernova', 'Voltage', 'Pulse', 'Prisma', 'Vortex', 'Tidal', 'Aurora', 'Eden', 'Nebula', 'Glory']
new_names = ['Rupture', 'Ignition', 'Echo', 'Kaleido', 'Pendulum', 'Gravity', 'Rain', 'Horizon', 'Ember', 'Sanctum']
full = tree.find('.//q:Button[@ID="2660"]', ns) is not None
names = [name for pair in zip(names, new_names) for name in pair] if full else new_names
sizes = [(320, 640), (390, 844), (844, 390), (1024, 768), (1280, 800), (1920, 1080)]
url = f'http://127.0.0.1:{args.port}/operadores.html'
errors = []

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    pages = []
    tap_messages = []
    selections = []

    def track_tap(message):
        if re.fullmatch(r'QLC\+API\|setFunctionStatus\|(?:98[3-9]|99[01])\|1', message):
            selections.append(message)
        if message == 'QLC+API|setFunctionStatus|981|1':
            tap_messages.append(message)

    for width, height in sizes:
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=True)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('websocket', lambda socket: socket.on('framesent', track_tap))
        page.goto(url)
        page.wait_for_function('operatorCompatible && !vcRoot.inert')
        assert page.locator('.page-tab:visible').all_text_contents() == ['CULTO','CORES','RESSONÂNCIA','MOVIMENTOS']
        for tab, panels in [
            ('CORES', [('PAR LED', 58), ('Estrobos', 238), ('COBs', 218)]),
            ('MOVIMENTOS', [('Focos', 900), ('Coreografias', 2720), ('Óptica', 2121)]),
        ]:
            page.locator('.page-tab', has_text=tab).click()
            for label, target in panels:
                page.locator('.panel-switch:visible').get_by_role('button', name=label, exact=True).click()
                for _, widget in panels:
                    assert page.locator(f'[data-id="{widget}"]').is_visible() == (widget == target), (width, label, widget)
                fixed = [471, 473, 475] if tab == 'CORES' else [503, 2724, 258, 259]
                for widget in fixed:
                    assert page.locator(f'[data-id="{widget}"]').is_visible(), (width, label, widget)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('.page-tab', has_text='RESSONÂNCIA').click()
        cards = page.locator('.resonance-card')
        page.locator('.palette-label').tap()
        options = page.locator('.palette-option')
        assert options.count() == 9
        assert page.locator('.palette-strip i').count() == 40
        assert options.evaluate_all('items => items.every(e => e.offsetHeight>=44 && e.scrollWidth<=e.clientWidth+1)'), width
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.locator('.palette-option[aria-pressed=true]').count()==1
        if args.capturas and width in (390, 1280):
            args.capturas.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=args.capturas / f'paletas-{width}.png', full_page=True)
        page.keyboard.press('Escape')
        assert page.locator('#paletteOptions').is_hidden()
        assert not selections
        assert cards.locator('strong').all_text_contents() == names
        speeds = page.locator('.resonance-speeds .vc-button')
        assert speeds.locator('strong').all_text_contents() == ['0%', '40%', '70%', '100%', '130%']
        assert page.locator('#speedSelect').is_visible() and page.locator('#speedSelect option').count() == 6
        assert page.locator('.resonance-sliders input[type="range"]').count() == 1
        tap = page.get_by_role('button', name='TAP BPM', exact=True)
        assert tap.is_visible() and tap.bounding_box()['height'] >= 44, (width, height)
        assert page.locator('#tapReading').is_visible()
        assert page.locator('.resonance-tempo').evaluate(
            'e => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1'), width
        assert cards.evaluate_all("""cards => cards.every(card => {
          const s = getComputedStyle(card,'::before');
          return s.display === 'block' && s.maskSize === 'contain' && s.backgroundImage !== 'none'
            && parseFloat(s.width) > 0 && parseFloat(s.height) > 0;
        })"""), width
        masks = cards.evaluate_all("cards => cards.map(card => getComputedStyle(card,'::before').maskImage)")
        assert len(set(masks)) == len(names)
        for name, mask in zip(names, masks):
            match = re.search(r'data:image/svg\+xml;base64,([A-Za-z0-9+/=]+)', mask)
            assert match and etree.fromstring(b64decode(match[1])).get('viewBox') == '0 0 112 88', name
        assert page.evaluate('document.documentElement.scrollWidth') <= width, (width, height)
        assert cards.evaluate_all('cards => cards.every(card => card.scrollWidth <= card.clientWidth + 1)')
        assert not page.get_by_role('button', name='PARAR', exact=True).count()
        assert page.get_by_role('button', name='PARAR EFEITOS', exact=True).is_visible()
        if args.capturas and width in (390, 1280):
            args.capturas.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=args.capturas / f'ressonancia-{width}.png', full_page=True)
        drawer = page.locator('.smoke-drawer')
        assert not drawer.evaluate('el=>el.open')
        picker = page.locator('.cult-picker')
        assert page.locator('.live-scenes').is_hidden()
        assert page.locator('.palette-label').bounding_box()['y'] >= cards.last.bounding_box()['y'] + cards.last.bounding_box()['height']
        picker.click()
        shortcuts = page.locator('.live-scenes button:visible')
        assert shortcuts.all_text_contents() == ['Recepção','Louvor','Pregação','Oração','Avisos','Encerramento','Luz branca','Apagar Culto']
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        assert page.locator('.live-scenes button,.live-tools select,.live-tools button').evaluate_all(
            'items=>items.every(el=>el.scrollWidth<=el.clientWidth+2)'), width
        page.keyboard.press('Escape')
        assert shortcuts.count()==0
        palette = page.locator('.palette-label')
        palette.tap()
        picker.tap()
        assert shortcuts.count() == 8 and page.locator('#paletteOptions').is_hidden()
        palette.tap()
        assert shortcuts.count() == 0 and page.locator('#paletteOptions').is_visible()
        page.keyboard.press('Escape')
        assert palette.evaluate("e => document.activeElement === e && e.ariaExpanded === 'false'")
        assert not selections
        drawer.locator('summary').click()
        for widget in [471,473]:
            control = drawer.locator(f'[data-id="{widget}"] input[type=range]')
            assert control.is_visible() and control.evaluate("e=>getComputedStyle(e).writingMode==='horizontal-tb' && e.clientWidth>e.clientHeight")
            assert page.locator(f'[data-id="{widget}"]').count()==1
        assert drawer.locator('[data-id="475"]').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        drawer.locator('summary').click()
        if width in (390, 1280):
            pages.append(page)
        else:
            page.close()
    print('PASS: seis tamanhos, texturas locais, ordem, nomes e botão Parar Efeitos.')
    if not args.somente_layout:
        phone, desktop = pages
        desktop.get_by_role('button', name='PARAR EFEITOS', exact=True).click()
        desktop.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Inativo'")
        def check_speed(index):
            for client in pages:
                client.wait_for_function('''i => {
                    const buttons = [...document.querySelectorAll('.resonance-speeds .vc-button')];
                    return document.querySelector('#speedSelect').value === (i < 0 ? 'tap' : String(2680+i)) && buttons.every((b,j) => b.getAttribute('aria-pressed') === String(i === j));
                }''', arg=index, timeout=4000)

        for index in (0, 1, 2, 3, 4):
            pages[index % 2].select_option('#speedSelect', str(2680 + index))
            check_speed(index)
        desktop.get_by_role('button', name='Rupture', exact=False).click()
        for page in pages:
            page.wait_for_function("""() => {
                const card = document.querySelector('.resonance-card.resonance-transition.operator-selected');
                const progress = document.querySelector('.resonance-progress').textContent;
                return document.querySelector('.resonance-status span').textContent === 'Entrando em Rupture' &&
                    card?.dataset.resonance === 'rupture' && parseInt(progress) > 0 && parseInt(progress) < 100 &&
                    card.style.getPropertyValue('--entry') === progress;
            }""", timeout=4500)
            assert page.get_by_role('button', name='Rupture', exact=False).get_attribute('aria-pressed') == 'true'
        phone.get_by_role('button', name='Sanctum', exact=False).click()
        for page in pages:
            page.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Sanctum · Ativo'")
            assert page.get_by_role('button', name='Sanctum', exact=False).get_attribute('aria-pressed') == 'true'
            assert page.locator('.resonance-card.operator-selected').evaluate(
                "el => el.dataset.resonance === 'sanctum' && el.style.getPropertyValue('--entry') === '100%'")
            assert not page.locator('.resonance-transition, .resonance-pending').count()
            assert not page.locator('.resonance-progress').text_content()
        check_speed(4)
        phone.select_option('#speedSelect', str(2680 + 0))
        check_speed(0)
        desktop.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Sanctum · Em pausa'")
        desktop.select_option('#speedSelect', str(2680 + 3))
        check_speed(3)
        print('PASS: cinco velocidades nos dois clientes, persistência e pausa.')
        for name, client in [('Pulse' if full else 'Echo', desktop), ('Eden' if full else 'Horizon', phone), ('Rupture', desktop), ('Sanctum', phone)]:
            client.get_by_role('button', name=name, exact=False).click()
            for page in pages:
                page.wait_for_function("name => document.querySelector('.resonance-status span').textContent === name + ' · Ativo'", arg=name)
                assert page.get_by_role('button', name=name, exact=False).get_attribute('aria-pressed') == 'true'
            if args.capturas:
                client.screenshot(path=args.capturas / f'{name}.png', full_page=True)
        phone.get_by_role('button', name='PARAR EFEITOS', exact=True).click()
        for page in pages:
            page.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Inativo'")
            assert not page.locator('.resonance-card.operator-selected, .resonance-transition, .resonance-pending').count()
        print('PASS: dois clientes, feedback de transição, troca interrompida e Parar.')

        def check_tap(expected, count=4, tolerance=2):
            for client in pages:
                client.wait_for_function("""([bpm, n, tolerance]) => {
                    const active = document.querySelector('.resonance-tempo .vc-button');
                    const output = document.querySelector('#tapReading strong').textContent;
                    const hint = n === 1 ? 'Toque de novo' : !bpm ? 'Toque no ritmo' :
                        n < 4 ? n + ' de 4 toques' : 'Sincronizado';
                    return resonanceStatus.taps === n && Math.abs(resonanceStatus.bpm - bpm) <= tolerance &&
                        output === (bpm ? resonanceStatus.bpm + ' BPM' : '— BPM') &&
                        document.querySelector('#tapReading span').textContent === hint &&
                        active.getAttribute('aria-pressed') === String(bpm > 0);
                }""", arg=[expected, count, tolerance], timeout=4000)
            if expected:
                check_speed(-1)
                assert phone.inner_text('#tapReading') == desktop.inner_text('#tapReading')

        def tap_button(client):
            return client.get_by_role('button', name='TAP BPM', exact=True)

        def beat(client, period, count=8):
            # Tempo monotônico no navegador. Variar o tempo de pressão deve
            # afetar somente o clique, nunca o instante enviado pela interface.
            client.bring_to_front()
            before = len(tap_messages)
            tap_button(client).evaluate("""async (button, [ms, n]) => {
                const start = performance.now();
                for (let i=0; i<n; i++) {
                    const wait = start + i * ms - performance.now();
                    if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
                    button.dispatchEvent(new PointerEvent('pointerdown', {isPrimary:true, button:0}));
                    await new Promise(resolve => setTimeout(resolve, (i % 2 ? 45 : 110)));
                    button.dispatchEvent(new PointerEvent('pointerup', {isPrimary:true, button:0}));
                    button.dispatchEvent(new MouseEvent('click', {detail:1}));
                }
            }""", [period, count])
            assert len(tap_messages) - before == count, 'Cada toque deve enviar um único comando'

        tap_button(phone).tap()
        check_tap(0, 1)
        assert len(tap_messages) == 1, 'Toque na tela repetido ou não enviado'
        check_speed(3)
        check_tap(0, 0)
        tap_button(desktop).focus()
        desktop.keyboard.down('Space')
        desktop.wait_for_timeout(370)
        desktop.keyboard.down('Space')  # repetição do sistema
        desktop.keyboard.up('Space')
        check_tap(0, 1)
        assert len(tap_messages) == 2, 'Tecla mantida não pode repetir o toque'
        desktop.select_option('#speedSelect', str(2680 + 3))
        check_tap(0, 0)
        beat(phone, 500)
        check_tap(120)
        assert desktop.inner_text('.resonance-status span') == 'Inativo'
        desktop.get_by_role('button', name='Rupture', exact=False).click()
        phone.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Rupture · Ativo'")
        check_tap(120)
        for i in [1,2,3,4,5,6,7,8,0,1]:
            pages[i%2].locator('.palette-label').click()
            pages[i%2].locator('.palette-option').nth(i).click()
            for client in pages:
                client.wait_for_function("n => resonanceStatus.palette === n && document.querySelectorAll('.palette-option')[n].getAttribute('aria-pressed') === 'true'",arg=i,timeout=3500)
                assert client.inner_text('.resonance-status span') == 'Rupture · Ativo'
        check_tap(120)
        print('PASS nove paletas nos dois clientes com Tap ativo')
        if args.capturas:
            for client in pages:
                client.screenshot(path=args.capturas / f"tap-{client.viewport_size['width']}.png", full_page=True)
        desktop.get_by_role('button', name='Ignition', exact=False).click()
        phone.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Entrando em Ignition'")
        beat(desktop, 400)
        check_tap(150)
        phone.evaluate('state.socket.close()')
        phone.wait_for_function('vcRoot.inert')
        phone.wait_for_function('operatorConnected() && operatorCompatible && !vcRoot.inert')
        phone.locator('.page-tab', has_text='RESSONÂNCIA').click()
        check_tap(150)
        for client in pages:
            assert client.locator('.palette-option').nth(1).get_attribute('aria-pressed') == 'true'
        phone.locator('.palette-label').click()
        phone.locator('.palette-option').first.click()
        phone.get_by_role('button', name='PARAR EFEITOS', exact=True).click()
        desktop.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Inativo'")
        check_tap(150)
        for index in (0, 1, 2, 4, 3):
            if index:
                beat(phone, 500, 4)
                check_tap(120, tolerance=5)
            desktop.select_option('#speedSelect', str(2680 + index))
            check_speed(index)
            check_tap(0, 0)
        print('PASS: toque, teclado, 120 e 150 BPM, troca de estado, reconexão, Parar e cinco saídas manuais.')
    assert not errors, errors
    browser.close()
