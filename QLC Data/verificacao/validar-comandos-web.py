"""Comandos críticos em dois navegadores. Use somente uma instância isolada do QLC+."""
from argparse import ArgumentParser
from pathlib import Path
import re

from lxml import etree as E
from playwright.sync_api import sync_playwright


parser = ArgumentParser(description=__doc__)
parser.add_argument('--workspace', type=Path, required=True)
parser.add_argument('--porta', type=int, required=True)
args = parser.parse_args()
links = E.parse(str(args.workspace)).xpath("//*[local-name()='InputOutputMap']//*[@Plugin]")
if len(links) != 2 or not all(node.get('Plugin') == 'Loopback' and node.get('Line') == '0'
                             and node.getparent().get('ID') == '2' for node in links):
    raise SystemExit('O teste exige somente o Loopback interno no universo 3.')

url = f'http://127.0.0.1:{args.porta}/operadores.html'
ready = 'operatorConnected() && operatorCompatible && !vcRoot.inert'
blackout = 'QLC+API|setFunctionStatus|967|'
frames = []
errors = []


def commands():
    return [s for s in frames if s.startswith('QLC+API|set') or s.split('|')[0].isdigit()]


def repeat(page, button, key):
    button.focus()
    for _ in range(5):
        page.keyboard.down(key)
    page.keyboard.up(key)


def confirm(active):
    for screen in pages:
        screen.wait_for_function("""active => {
          const buttons = document.querySelectorAll('.operator-safety .operator-danger');
          return document.body.classList.contains('in-black') === active && buttons.length === 5 &&
            [...buttons].every(b => b.ariaPressed === String(active) &&
              b.textContent === (active ? 'RETOMAR' : 'BLACKOUT'));
        }""", arg=active)
    # Confirme na mesa, além dos indicadores visuais dos dois clientes.
    status = observer.evaluate("""() => new Promise(done => {
        const socket=state.socket;
        function received({data}) {
            if (!data.startsWith('QLC+API|getFunctionStatus|')) return;
            clearTimeout(timeout);
            socket.removeEventListener('message',received);
            done(data.split('|')[2]);
        }
        const timeout=setTimeout(()=>{socket.removeEventListener('message',received); done('timeout')},2000);
        socket.addEventListener('message',received);
        socket.send('QLC+API|getFunctionStatus|967');
    })""")
    assert status == ('Running' if active else 'Stopped'), status


def multitouch():
    # Eventos do Chromium para verificar captura, toque não primário e click real.
    cdp = tablet.context.new_cdp_session(tablet)
    pads = tablet.locator('.live-accents button')
    stop = tablet.get_by_role('button', name='PARAR EFEITOS', exact=True)

    def point(button, finger):
        r = button.bounding_box()
        return dict(x=round(r['x']+r['width']/2), y=round(r['y']+r['height']/2), id=finger)

    def touch(kind, *points):
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=list(points)))

    def functions():
        return [int(f.split('|')[2]) for f in commands() if f.startswith('QLC+API|setFunctionStatus|')]

    def start(index=1):
        frames.clear()
        first = point(pads.nth(index), 1)
        touch('Start', first)
        tablet.wait_for_timeout(340)
        assert functions()[:2] == [1131+index, 1136], commands()
        assert pads.nth(index).evaluate('''btn=>{
            const art=btn.querySelector('.accent-art svg');
            return art.clientWidth >= btn.clientWidth-2 && art.clientHeight >= btn.clientHeight-2;
        }''')
        assert pads.nth(index).locator('.accent-level').evaluate('rail=>rail.getAnimations().length===1')
        return first

    def ended():
        tablet.wait_for_function("!document.querySelector('.live-accents .live-active')")
        sent = commands()
        touch('End')
        tablet.wait_for_timeout(370)
        assert commands() == sent, commands()

    tabs.nth(2).tap()
    tablet.locator('.resonance-card:visible').nth(1).tap()
    tablet.wait_for_function('resonanceStatus.code === 12')
    for index in (1, 2, 3):
        first = start(index)
        second = point(pads.first, 2)
        touch('Start', first, second)
        touch('End', second)
        tablet.wait_for_timeout(95)
        assert pads.nth(index).get_attribute('aria-pressed') == 'true'
        touch('End')
        tablet.wait_for_timeout(60)
        assert [f for f in functions() if f != 1136] == [1131+index, 1137, 1138, 1135], commands()
        # As duas caudas locais são independentes da renovação dos comandos.
        assert pads.first.evaluate("b=>b.classList.contains('sounding')")
        assert pads.nth(index).evaluate("b=>b.classList.contains('sounding')")
    print('PASS: Impacto em paralelo com Expansão, Suspensão e Crescendo')

    first = start()
    touch('Start', first, point(pads.first, 2))
    tablet.wait_for_timeout(345)
    assert tablet.evaluate('![1136,1140].some(id=>operatorPulseUntil.has(id))'), 'Renovação gerou pulso de seleção'
    tablet.emulate_media(reduced_motion='reduce')
    assert pads.nth(1).evaluate('b=>b.getAnimations({subtree:true}).length===0')
    tablet.emulate_media(reduced_motion='no-preference')
    touch('Cancel')
    tablet.wait_for_timeout(365)
    assert 1140 in functions() and sorted(functions()[-2:]) == [1135, 1139], commands()
    assert not tablet.locator('.live-accents .live-active').count()
    print('PASS: cancelar os dois toques encerra as duas renovações')

    first = start()
    second = point(trigger, 2)
    touch('Start', first, second)
    touch('Cancel')
    tablet.wait_for_timeout(385)
    assert 967 not in functions() and functions()[-1] == 1135, commands()
    print('PASS: cancelar o segundo toque não aciona o Blackout')

    # Não inverta o Blackout recém-confirmado se o segundo operador foi mais rápido.
    touch('Start', point(trigger, 1))
    other.tap()
    confirm(True)
    frames.clear()
    touch('End')
    tablet.wait_for_timeout(220)
    assert not commands(), commands()
    confirm(True)
    other.tap()
    confirm(False)
    print('PASS: a confirmação remota durante o toque impede uma retomada acidental')

    for button in [trigger, stop]:
        first = start()
        second = point(button, 2)
        touch('Start', first, second)
        touch('End', second)
        ended()
        assert functions().count(1135) == 1
        if button is trigger:
            confirm(True)
            assert commands().count(blackout+'1') == 1 and pads.first.is_disabled()
            other.tap()
            confirm(False)
        else:
            assert commands().count('2616|255') == 1
            tablet.wait_for_function('resonanceStatus.code === 0')
    print('PASS: segundo dedo aciona Blackout ou Parar uma vez e encerra o acento')

    tablet.locator('.resonance-card:visible').first.tap()
    tablet.wait_for_function('resonanceStatus.code === 11')
    start(3)
    other.tap()
    confirm(True)
    ended()
    assert functions().count(1135) == 1
    other.tap()
    confirm(False)
    cdp.detach()
    print('PASS: Blackout de outro aparelho interrompe o acento sem retomá-lo ao soltar')


def faders():
    phone = observer
    phone.set_viewport_size(dict(width=390, height=680))
    phone.locator('.page-tab').nth(2).tap()
    cdp = phone.context.new_cdp_session(phone)
    def touch(kind, *points):
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=list(points)))

    for selector in ('.live-expression input','[data-id="2609"] input'):
        control = phone.locator(selector)
        def point(dx=0, dy=0):
            return dict(x=x+dx, y=y+dy, id=1)

        for action in ('scroll','cancel','tap','drag'):
            control.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
            phone.wait_for_timeout(180)
            r = control.bounding_box()
            x, y = r['x']+r['width']*.36, r['y']+r['height']*.5
            scroll = phone.evaluate('scrollY + vcRoot.scrollTop')
            before = control.input_value()
            frames.clear()
            touch('Start', point())
            if action=='scroll':
                for i in range(1,9):
                    touch('Move',point(2,(10 if scroll > 60 else -10)*i))
            elif action=='drag':
                for i in range(1,7):
                    touch('Move',point(10*i,1))
            touch('Cancel' if action=='cancel' else 'End')
            phone.wait_for_timeout(285)
            if action=='scroll':
                assert abs(phone.evaluate('scrollY + vcRoot.scrollTop') - scroll) > 20, selector
            if action in ('scroll','cancel'):
                assert before == control.input_value() and not commands(), (selector, action, commands())
            elif action=='tap':
                assert before != control.input_value() and len(commands()) == 1, (selector, commands())
            else:
                assert int(control.input_value()) > int(before) and len(commands()) >= 2, commands()
    cdp.detach()
    print('PASS: rolar e cancelar não alteram Expressão nem Intensidade, toque e arraste ajustam')
    level = int(control.input_value())
    for focus in (False, True):
        control.hover()
        control.focus() if focus else control.blur()
        frames.clear()
        phone.mouse.wheel(0, 125)
        phone.wait_for_timeout(250)
        assert int(control.input_value()) == level-int(focus)
        assert commands() == ([f'2609|{level-1}'] if focus else []), commands()
    print('PASS: roda do mouse só ajusta o fader com foco explícito')


def keyboard_scroll(phone):
    phone.set_viewport_size(dict(width=390, height=680))
    phone.locator('.page-tab').nth(1).tap()
    phone.locator('[data-console="CORES"] details:visible').evaluate_all('items => items.forEach(el => el.open=true)')
    phone.locator('.operator-danger:visible').focus()
    frames.clear()
    visited = set()
    for _ in range(80):
        phone.keyboard.press('Tab')
        inside, name, visible = phone.evaluate("""() => {
          const el = document.activeElement, rect = el.getBoundingClientRect();
          const hit = document.elementFromPoint(rect.x + rect.width/2, rect.y + rect.height/2);
          return [vcRoot.contains(el), el.getAttribute('aria-label') || el.dataset.id, el.contains(hit)];
        }""")
        if not inside:
            break
        assert visible, f'Foco encoberto ao navegar com Tab em Cores: {name}'
        visited.add(name)
    assert {'Ejeção de fumaça', 'Ventoinhas'} <= visited
    assert not commands() and not any(s.startswith('CH|') for s in frames)
    print('PASS: a navegação por Tab alcança a fumaça sem focar atrás da barra nem emitir comandos')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    pages = [browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
             for w, h in [(1280, 800), (390, 844)]]
    tablet, observer = pages
    try:
        for page in pages:
            page.set_default_timeout(6500)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('websocket', lambda ws: ws.on('framesent', lambda message: frames.append(message)))
            page.goto(url)
            page.wait_for_function(ready)
        confirm(False)
        tabs = tablet.locator('.page-tab')
        assert tabs.evaluate_all('tabs=>tabs.every(t=>t.tabIndex===0 && t.role==="button")')
        tabs.nth(2).press('Enter')
        observer.locator('.page-tab').nth(1).press('Space')
        assert [p.evaluate('state.selectedPage') for p in pages] == [2, 1]
        assert not any(f.startswith('VC_PAGE|') for f in frames)
        trigger = tablet.locator('.operator-danger:visible')
        other = observer.locator('.operator-danger:visible')
        frames.clear()
        repeat(tablet, tablet.locator('.resonance-card:visible').first, 'Enter')
        tablet.wait_for_function('resonanceStatus.code > 0')
        assert len(commands()) == 1, commands()
        frames.clear()
        repeat(tablet, trigger, 'Space')
        confirm(True)
        assert commands() == [blackout+'1'], commands()
        other.tap()
        confirm(False)
        assert commands() == [blackout+'1', blackout+'0'], commands()
        print('PASS: navegação local e um comando por pressão de Enter ou Espaço')
        print('PASS: Retomar em Cores libera o Blackout de Ressonância em um toque')

        # O primeiro botão pode pertencer à mesa nativa ou a outro operador.
        tablet.evaluate("state.socket.send('5|255')")
        confirm(True)
        observer.reload()
        observer.wait_for_function(ready)
        confirm(True)
        observer.locator('.page-tab').nth(3).tap()
        frames.clear()
        other.tap()
        confirm(False)
        assert commands() == [blackout+'0']
        print('PASS: Blackout nativo mantido após reload e liberado por Movimentos')

        profile = Path(__file__).resolve().parents[1] / 'controle-web/perfis-acesso.js'
        pin = re.search(r"technicianPIN\s*=\s*'(\d+)'", profile.read_text())[1]
        tablet.locator('#profileAccess').tap()
        tablet.locator('#profilePIN').fill(pin)
        tablet.locator('#profilePIN').press('Enter')
        frames.clear()
        tabs.nth(4).tap()
        # O QXW guarda posições de pad diferentes do centro publicado na abertura.
        # O controle de um eixo usa também o valor do outro no mesmo XYPAD.
        tablet.wait_for_function("""() => [0,1,2,3].every(i=>{
          const pad=state.widgets[283+4*i];
          const [pan,tilt]=[701,702].map(id=>state.widgets[id+3*i].data.value);
          const x=Number(pad.el.querySelector('.xypad-slider-bottom input').value);
          const y=255-Number(pad.el.querySelector('.xypad-slider-right input').value);
          return Math.abs(pan-x)<=1 && Math.abs(tilt-y)<=1;
        })""")
        assert not commands(), commands()
        print('PASS: os quatro pads abrem na posição publicada sem movimentar os MOVEs')
        trigger.tap()
        confirm(True)
        tablet.locator('#profileAccess').tap()
        assert tablet.evaluate('state.selectedPage === 0')
        frames.clear()
        trigger.tap()
        confirm(False)
        assert commands() == [blackout+'0']
        print('PASS: Retomar em Culto após fechar o perfil Técnico')
        multitouch()
        faders()
        keyboard_scroll(observer)
        assert not errors, errors
    finally:
        browser.close()
