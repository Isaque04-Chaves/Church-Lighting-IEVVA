"""Testa o HTML autônomo em Chromium sem rede, servidor, QLC+ ou hardware."""
from argparse import ArgumentParser
from pathlib import Path
import re
import runpy
from time import monotonic

from playwright.sync_api import sync_playwright

web = Path(__file__).resolve().parents[1] / 'controle-web'
offline = runpy.run_path(str(web / 'offline' / 'gerar.py'))
cli = ArgumentParser(description=__doc__)
cli.add_argument('--chromium', default='/usr/bin/chromium')
args = cli.parse_args()
offline['verify']()
html = offline['BUNDLE'].read_text(encoding='utf-8')
assert "connect-src 'none'" in html
errors = []


def wait(expression):
    # A CSP do HTML proíbe o eval usado por wait_for_function.
    limit = monotonic() + 9
    while not page.evaluate(expression):
        assert not errors, errors
        if monotonic() > limit:
            raise AssertionError(expression)
        page.wait_for_timeout(80)


def tab(index):
    page.locator('.page-tab').nth(index).tap()
    wait(f'state.selectedPage === {index}')


def visibility(hidden):
    page.evaluate("""hidden => {
      if (hidden) Object.defineProperty(document,'hidden',{configurable:true,value:true});
      else delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    }""", hidden)


with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    page = browser.new_page(offline=True, has_touch=True, is_mobile=True, viewport={'width':390,'height':844})
    page.set_default_timeout(9000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda request: errors.append(request.url[:100]))
    page.on('websocket', lambda socket: errors.append(socket.url))
    page.on('console', lambda message: errors.append(message.text[:180]) if message.type == 'error' else None)
    # O navegador corporativo pode restringir file://. Forneça apenas o HTML,
    # sem URL base, cache, service worker, montagem do repositório ou servidor.
    page.set_content(html)
    wait('operatorReady() && operatorOutputAt > 0 && expressionSetting.known')
    assert page.locator('#wsStatus').text_content() == 'Offline'
    assert page.locator('.page-tab:visible').count() == 4
    assert not page.locator('script[src],link[rel=stylesheet]').count()
    wait("document.fonts.check('16px Inter') && document.querySelectorAll('.resonance-card').length === 10")

    page.locator('.operator-scene [data-id="12"]').tap()
    wait('operatorSelectedGroups.get(0) === 2 && operatorObservedFocus === 1')
    tab(1)
    # Injeta somente respostas do monitor local. Durante a rolagem, só o
    # último quadro deve chegar à faixa e ao rack depois da retomada.
    assert page.evaluate("""() => {
      const line=document.querySelector('#parLine i'), lamp=document.querySelector('.output-rack i');
      const color=()=>[line.style.backgroundColor,lamp.style.getPropertyValue('--light')].join('|');
      const frame=['QLC+API','getChannelsValues'];
      for(let i=1;i<=376;i++)frame.push(String(i),i===1?'255':'0','0','0');
      const scrolling=artePalco.scrolling;
      try {
        artePalco.scrolling=()=>false;
        frame[7]='37';
        palco.receive(frame);
        const before=color();
        artePalco.scrolling=()=>true;
        for(const r of ['62','97']){frame[7]=r;palco.receive(frame)}
        if(color()!==before)return false;
        artePalco.scrolling=()=>false;
        palco.refresh();
        return color().split('|').every(c=>c.includes('97,'));
      } finally {artePalco.scrolling=scrolling}
    }""")
    page.locator('.paint summary').tap()
    page.locator('.components input').nth(2).fill('75')
    page.get_by_role('button', name='Aplicar RGBW', exact=True).tap()
    wait("document.querySelector('#parLine i').style.backgroundColor.includes(', 75,')")
    page.get_by_role('button', name='Usar cena', exact=True).tap()
    wait("document.querySelector('.mix-actions button:nth-child(2)').disabled")

    tab(2)
    assert page.evaluate('''[...document.querySelectorAll(".resonance-card")].every(card =>
      getComputedStyle(card,"::before").display === "block" &&
      getComputedStyle(card,"::before").maskImage.includes("data:image/svg+xml;base64,") &&
      !state.widgets[card.dataset.id].data.bgImage)''')
    marks = """[...document.querySelectorAll('.resonance-card')].map(c => getComputedStyle(c,'::before').maskImage)"""
    initial = page.evaluate(marks)
    assert len(set(initial)) == 10
    page.locator('[data-resonance=kaleido]').tap()
    page.locator('.palette-label').tap()
    page.locator('.palette-option').nth(1).tap()
    page.locator('#speedSelect').select_option('2682')
    page.locator('.live-expression input').press('Home')
    wait('resonanceStatus.code===14 && resonanceStatus.palette===1 && resonanceStatus.speed===70 && expressionSetting.index===0')
    wait("document.querySelector('.resonance-card').closest('[data-graded]') !== null")
    assert page.evaluate(marks) == initial
    assert page.locator('[data-resonance=kaleido] canvas.light-field').count() == 1
    page.locator('[data-resonance=ignition]').tap()
    wait('resonanceStatus.code===12 && resonanceView.code===12 && !document.querySelector(".stage-return").disabled')
    page.locator('.stage-return').tap()
    wait('resonanceStatus.code===14')
    for i in range(4):
        if i:
            page.wait_for_timeout(420)
        page.locator('.resonance-tempo [data-id="2700"]').tap()
    wait('resonanceStatus.bpm>0 && resonanceStatus.taps===4')
    page.locator('.front-lock:enabled').tap()
    wait("document.querySelector('.front-lock').ariaPressed==='true'")
    # Interrupção de uma pressão prolongada e retomada do motor local.
    pad = page.locator('.live-accents button').last
    pad.focus()
    page.keyboard.down('Space')
    page.wait_for_timeout(390)
    assert pad.get_attribute('aria-pressed') == 'true'
    visibility(True)
    stopped = page.evaluate('operatorOutputAt')
    page.keyboard.up('Space')
    page.wait_for_timeout(500)
    assert stopped == page.evaluate('operatorOutputAt')
    assert pad.get_attribute('aria-pressed') == 'false'
    visibility(False)
    wait(f'operatorOutputAt > {stopped} && resonanceStatus.code===14')
    danger = page.locator('.operator-safety .operator-danger:visible')
    danger.tap()
    wait("document.body.classList.contains('in-black')")
    danger.tap()
    wait("!document.body.classList.contains('in-black') && resonanceStatus.code===14")
    page.locator('.operator-safety:visible .vc-button:not(.operator-danger)').first.tap()
    wait('resonanceStatus.code===0')

    page.set_viewport_size({'width':844,'height':390})
    tab(3)
    page.locator('[data-id="902"]').tap()
    wait('operatorObservedFocus===3')
    # O visor confirma o pedido no início do fade. O roteador devolve os
    # pads somente após 700 ms de viagem e o ciclo de sincronização de U3.
    page.wait_for_timeout(850)
    page.locator('#profileAccess').tap()
    pin = re.search(r"technicianPIN\s*=\s*'(\d+)'", (web / 'perfis-acesso.js').read_text(encoding='utf-8'))[1]
    page.locator('#profilePIN').fill(pin)
    page.locator('#profileForm button[type=submit]').tap()
    tab(4)
    editor = page.locator('.move-numbers').first
    editor.locator('input[name=pan]').fill('27')
    editor.locator('input[name=tilt]').fill('84')
    editor.locator('button').tap()
    wait('state.widgets[701].data.value===69 && state.widgets[702].data.value===214')
    assert not errors, errors
    browser.close()
print('PASS offline · Culto, RGBW, performance, retorno, TAP, interrupção, blackout, MOVEs e PIN. Zero rede.')
