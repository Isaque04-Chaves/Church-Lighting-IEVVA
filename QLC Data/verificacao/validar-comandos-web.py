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
            socket.removeEventListener('message',received);
            done(data.split('|')[2]);
        }
        socket.addEventListener('message',received);
        socket.send('QLC+API|getFunctionStatus|967');
        setTimeout(()=>{socket.removeEventListener('message',received); done('timeout')},2000);
    })""")
    assert status == ('Running' if active else 'Stopped'), status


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
        tabs.nth(4).tap()
        trigger.tap()
        confirm(True)
        tablet.locator('#profileAccess').tap()
        assert tablet.evaluate('state.selectedPage === 0')
        frames.clear()
        trigger.tap()
        confirm(False)
        assert commands() == [blackout+'0']
        print('PASS: Retomar em Culto após fechar o perfil Técnico')
        assert not errors, errors
    finally:
        browser.close()
