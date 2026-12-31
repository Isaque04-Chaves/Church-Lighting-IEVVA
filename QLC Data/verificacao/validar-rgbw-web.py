"""Dois operadores na cópia 5.3.1 com --somente-interno. Não aciona fumaça."""
from argparse import ArgumentParser
from colorsys import hsv_to_rgb
from pathlib import Path

from lxml import etree as E
from playwright.sync_api import sync_playwright

parser = ArgumentParser(description=__doc__)
parser.add_argument('--workspace', required=True, type=Path)
parser.add_argument('--porta', required=True, type=int)
args = parser.parse_args()
links = E.parse(str(args.workspace)).xpath("//*[local-name()='InputOutputMap']//*[@Plugin]")
if (sorted(E.QName(x).localname for x in links) != ['Input', 'Output'] or
        any(x.get('Plugin') != 'Loopback' or x.get('Line') != '0' or
            x.getparent().get('ID') != '2' for x in links)):
    parser.error('Exige uma cópia com apenas Loopback de U3')

url = f'http://127.0.0.1:{args.porta}'
pars = [10 * i + c for i in range(16) for c in range(2, 6)]
panels = [15 * i + c for i in range(4) for c in range(284, 288)]
errors, resets, writes = [], [], []


def sent(message):
    if message.startswith('QLC+API|sdResetChannel|'):
        resets.append(int(message.split('|')[-1]) - 2048)
    if message.startswith('CH|'):
        writes.append(message)


def expect(page, channels):
    page.wait_for_function('a => window.u5?.join() === a.join()', arg=channels)


def check_release(channels, remaining):
    expect(mixer, remaining)
    assert sorted(resets) == channels, (resets, channels)
    resets.clear()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    mixer, desk = [browser.new_page(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
                   for w, h in [(390, 744), (1280, 800)]]
    assert desk.request.get(url + '/vc.json').json()['app']['version'] == '5.3.1'
    for page in (mixer, desk):
        page.set_default_timeout(6000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('websocket', lambda ws: ws.on('framesent', sent))
        page.goto(url + '/operadores.html')
        page.wait_for_function('operatorCompatible && !vcRoot.inert && operatorOutputAt > 0')
        # Observar a leitura completa da mesa, independente dos rótulos e do estado da GUI.
        page.evaluate("""() => state.socket.addEventListener('message', e => {
          if (!e.data.startsWith('QLC+API|getChannelsValues|1|')) return;
          const data = e.data.split('|').slice(2);
          if (data.length !== 332 * 4) return;
          window.sample = performance.now();
          window.u5 = [];
          window.u5Values = [];
          for (let i = 0; i < data.length; i += 4)
            if (data[i+3] === '1') {
              window.u5.push(Number(data[i]));
              window.u5Values.push(Number(data[i+1]));
            }
        })""")
    mixer.locator('.page-tab').nth(1).tap()
    mixer.locator('.paint summary').tap()
    apply = mixer.get_by_role('button', name='Aplicar RGBW', exact=True)
    reset = mixer.get_by_role('button', name='Usar cena', exact=True)
    groups = mixer.locator('[data-console="CORES"] .panel-switch button')
    expect(mixer, [])

    # A roda começa em vermelho. A marca e o ponto tocado usam a mesma escala.
    wheel = mixer.locator('.wheel')
    wheel.evaluate("el => el.scrollIntoView({block:'center',behavior:'instant'})")
    wheel.locator('i').tap()
    spectrum = mixer.evaluate("""() => {
      const wheel = document.querySelector('.wheel'), rows = [];
      for (let i=0; i<360; i++) {
        rows.push(Array.from(document.querySelectorAll('.components input'), e => Number(e.value)));
        wheel.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowRight', bubbles:true}));
      }
      return rows;
    }""")
    for degree, (sat, *rgb, white) in enumerate(spectrum):
        target = hsv_to_rgb(degree / 360, 1, 1)
        assert sat == 100 and white == 0 and all(abs(x-y*255) <= .51 for x,y in zip(rgb,target)), (degree,rgb)

    def levels():
        return mixer.locator('.components input').evaluate_all('inputs => inputs.map(el => Number(el.value))')

    for i, value in enumerate([40,30,20,10], 1):
        mixer.locator('.components input').nth(i).fill(str(value))
    assert mixer.locator('.mix button').all_text_contents() == ['Aplicar RGBW', 'Usar cena']
    wheel.press('Home')
    assert levels() == [50,40,20,20,10]
    mixer.locator('.components input').nth(2).fill('30')
    assert levels() == [50,40,30,20,10]
    mixer.locator('.components input').first.press('ArrowRight')
    assert levels() == [51,40,30,20,10]
    assert not writes and not resets
    print('PASS: 360 matizes, toque no marcador e ajuste manual com pico RGB e W preservados sem enviar canais')

    # Disparar Louvor enquanto o tablet ainda desconhece a aplicação do celular.
    desk.wait_for_function('window.u5?.length === 0 && performance.now() - sample < 80')
    apply.tap()
    expect(mixer, pars)
    assert mixer.evaluate('u5Values') == [40,30,20,10]*16
    assert len(writes) == 64
    assert desk.evaluate('u5.length') == 0, 'A leitura do tablet já mudou antes do teste'
    desk.locator('.vc-button[data-id="12"]').tap()
    check_release(pars, [])
    print('PASS: Louvor libera 64 canais entre duas leituras do tablet')

    # Cada seleção de cor devolve somente o próprio grupo.
    apply.tap()
    groups.nth(1).tap()
    apply.tap()
    expect(mixer, pars + panels)
    desk.locator('.page-tab').nth(1).tap()
    desk.locator('.vc-button[data-id="58"]').tap()
    check_release(pars, panels)
    desk.locator('[data-console="CORES"] .panel-switch button').nth(1).tap()
    desk.locator('.vc-button[data-id="238"]').tap()
    check_release(panels, [])
    print('PASS: grupos de PARs e estrobos independentes')

    # Novo Aplicar no mesmo evento deve invalidar a devolução em trânsito.
    apply.tap()
    expect(mixer, panels)
    mixer.wait_for_function("!document.querySelector('.mix-actions button:nth-child(2)').disabled")
    mixer.evaluate("""() => {
      const [apply, reset] = document.querySelectorAll('.mix-actions button');
      reset.click();
      apply.click();
    }""")
    mixer.wait_for_function('before => sample > before', arg=mixer.evaluate('sample'))
    assert mixer.evaluate('u5') == panels and not resets
    print('PASS: o último Aplicar RGBW prevalece sobre Usar cena')

    # A mesa ainda indica 16 canais. Deixar apenas o R do primeiro estrobo
    # no Simple Desk e pedir Recepção antes da próxima leitura do tablet.
    desk.locator('.page-tab').nth(2).tap()
    desk.wait_for_function('a => u5.join() === a.join() && performance.now() - sample < 80', arg=panels)
    mixer.evaluate("""channels => {
      for (const c of channels) sendMessage('QLC+API|sdResetChannel|' + (2048 + c));
      sendMessage('QLC+API|getChannelsValues|5|1|332');
    }""", panels[1:])
    check_release(panels[1:], [284])
    desk.locator('.cult-picker').tap()
    assert desk.evaluate('u5') == panels, 'O tablet já reconheceu a edição parcial antes do teste'
    desk.locator('[data-cult-scene="9"]').tap()
    desk.wait_for_function("state.widgets[9].el.getAttribute('aria-pressed') === 'true'")
    mixer.wait_for_function('before => sample > before', arg=mixer.evaluate('sample'))
    assert mixer.evaluate('u5') == [284] and not resets
    reset.tap()
    check_release([284], [])
    print('PASS: edição parcial preservada até Usar cena')

    # Guarda respostas reais de U5 para reproduzir uma perda seguida de atraso.
    # O primeiro quadro se perde, o segundo chega após o terceiro toque.
    apply.tap()
    expect(mixer, panels)
    mixer.evaluate("""() => {
      const socket = state.socket, original = socket.onmessage;
      window.heldReads = [];
      socket.onmessage = event => {
        if (event.data.startsWith('QLC+API|getChannelsValues|284|')) heldReads.push(event);
        else original.call(socket, event);
      };
      window.deliver = index => original.call(socket, heldReads[index]);
      window.restore = () => { socket.onmessage = original; };
    }""")
    for count in (1, 2, 3):
        reset.tap()
        mixer.wait_for_function('n => heldReads.length === n', arg=count)
    mixer.evaluate('deliver(1)')
    mixer.wait_for_function('before => sample > before', arg=mixer.evaluate('sample'))
    assert not resets and mixer.evaluate('u5') == panels
    mixer.evaluate('restore(); deliver(2)')
    check_release(panels, [])
    print('PASS: resposta perdida ou atrasada não impede devolver o RGBW no próximo pedido')
    assert not errors, errors
    browser.close()
