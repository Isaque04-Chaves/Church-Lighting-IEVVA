"""Confere a versão e os recursos locais no WebAccess real de uma cópia isolada."""
from argparse import ArgumentParser
from pathlib import Path
import runpy

from lxml import etree as E
from playwright.sync_api import sync_playwright

cli = ArgumentParser(description=__doc__)
cli.add_argument('--workspace', type=Path, required=True)
cli.add_argument('--porta', type=int, required=True)
cli.add_argument('--chromium', default='/usr/bin/chromium')
args = cli.parse_args()
links = E.parse(str(args.workspace)).xpath("//*[local-name()='InputOutputMap']//*[@Plugin]")
if sorted(E.QName(x).localname for x in links) != ['Input','Output'] or any(
        x.get('Plugin')!='Loopback' or x.get('Line')!='0' or x.getparent().get('ID')!='2' for x in links):
    cli.error('Use uma cópia isolada com apenas o Loopback interno de U3.')

base = f'http://127.0.0.1:{args.porta}/'
web = Path(__file__).resolve().parents[1] / 'controle-web'
runpy.run_path(str(web / 'offline' / 'gerar.py'))['verify']()
revision, _ = runpy.run_path(str(web / 'instalar-controle.py'))['build']()
version = f'IEVVA Web 2.5 · {revision}'
errors, writes = [], []


def monitor(socket):
    def sent(frame):
        if frame.split('|')[0].isdigit() or frame.startswith(('VC_PAGE|','CH|','QLC+API|set','QLC+API|sdReset')):
            writes.append(frame)
    socket.on('framesent', sent)


def open_panel(page, expected):
    page.goto(base + 'operadores.html')
    page.wait_for_function('operatorReady()')
    assert page.locator('#webVersion').text_content() == version
    page.locator('.page-tab').nth(2).click()
    page.wait_for_function("""() => {
        const cards = [...document.querySelectorAll('.resonance-card')];
        return cards.length === 10 && cards.every(c => getComputedStyle(c,'::before').maskImage.includes('data:image/svg+xml;base64,'))
          && [...document.fonts].some(f => f.family === 'Inter' && f.status === 'loaded');
    }""")
    assets = page.evaluate("""() => performance.getEntriesByType('resource')
        .map(r=>new URL(r.name).pathname.slice(1)).filter(f=>f.startsWith('recursos-')).sort()""")
    assert assets == sorted(f'recursos-{name}.css' for name in expected), assets
    assert page.evaluate("""() => [...document.querySelectorAll('script[src],link[rel=stylesheet]')]
        .every(n => /webaccess-v5|[?]v=[a-f0-9]{16}$/.test(n.src || n.href))""")
    return page.evaluate("""() => [...document.querySelectorAll('.resonance-card')]
        .map(c=>getComputedStyle(c,'::before').maskImage)""")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True)
    page.set_default_timeout(8000)
    page.on('websocket', monitor)
    page.on('pageerror', lambda error: errors.append(str(error)))
    cold = open_panel(page, ['inter','grade'])
    assert open_panel(page, []) == cold
    # Apenas um pacote antigo deve ser substituído. Perfil, PIN e dados de
    # operação não participam desta base de recursos.
    page.evaluate("""async () => {
        const db = await new Promise((ok,fail) => {
          const req=indexedDB.open('ievva-recursos');
          req.onsuccess=()=>ok(req.result);
          req.onerror=()=>fail(req.error);
        });
        await new Promise((ok,fail)=>{
          const tx=db.transaction('arquivos','readwrite');
          tx.oncomplete=()=>ok();
          tx.onabort=()=>fail(tx.error);
          tx.objectStore('arquivos').put({version:'anterior',parts:[]},'grade');
        });
        db.close();
    }""")
    assert open_panel(page, ['grade']) == cold
    page.evaluate('recursos.prepare(true); recursos.prepare(true)')
    page.wait_for_function("""() => [...document.styleSheets].some(s =>
      s.href?.includes('recursos-originais.css') && s.cssRules.length === 10)""")
    assert page.locator('link[href*="recursos-originais.css"]').count() == 1
    page.add_init_script("""Object.defineProperty(window,'indexedDB',{
        get(){throw new DOMException('Bloqueado','SecurityError')}
    })""")
    assert open_panel(page, ['inter','grade']) == cold
    page.goto(base + 'diagnostico.html')
    page.wait_for_function("document.querySelector('#qlcVersion').textContent.includes('5.3.1')")
    assert page.locator('#webVersion').text_content() == version
    assert not errors and not writes, (errors, writes)
    browser.close()

print(f'PASS {version} · cache vazio, reaproveitado, desatualizado e bloqueado, 20 artes, zero comandos.')
