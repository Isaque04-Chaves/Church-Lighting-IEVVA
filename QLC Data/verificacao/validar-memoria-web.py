"""Retorno de composição em duas telas reais do navegador. Somente Loopback U3."""
from argparse import ArgumentParser
from pathlib import Path

from lxml import etree as E
from playwright.sync_api import sync_playwright

parser = ArgumentParser(description=__doc__)
parser.add_argument('--workspace', required=True, type=Path)
parser.add_argument('--porta', required=True, type=int)
parser.add_argument('--prints', type=Path)
args = parser.parse_args()
links = E.parse(str(args.workspace)).xpath("//*[local-name()='InputOutputMap']//*[@Plugin]")
if sorted(E.QName(x).localname for x in links) != ['Input','Output'] or any(
        x.get('Plugin')!='Loopback' or x.get('Line')!='0' or x.getparent().get('ID')!='2' for x in links):
    parser.error('Use uma cópia isolada com apenas o Loopback interno de U3.')
url = f'http://127.0.0.1:{args.porta}/operadores.html'
errors = []
writes = []


def open_page(page):
    page.goto(url)
    page.wait_for_function('operatorCompatible && !vcRoot.inert && expressionSetting.known && transitionSetting.known')
    page.locator('.page-tab').nth(2).tap()


def sent(msg):
    if msg.startswith('QLC+API|set') or msg.split('|')[0].isdigit():
        writes.append(msg)


def capture(page, name):
    if args.prints:
        args.prints.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(args.prints/(name+'.png')))


def verify(code, palette, speed, level, style):
    for page in (tablet, phone):
        page.wait_for_function("""([code,palette,speed,level,style])=>
          resonanceStatus.code===code && resonanceStatus.palette===palette &&
          (speed==='tap' ? resonanceStatus.bpm>0 : resonanceStatus.speed===speed) &&
          document.querySelector('.live-expression output').textContent===level+'%' &&
          document.querySelector('.live-tools select').value===style
        """, arg=[code,palette,speed,level,style])


def set_look(page, name, palette, speed, end, style):
    page.locator(f'.resonance-card[data-resonance="{name}"]').tap()
    page.locator('.palette-label').tap()
    page.locator('.palette-option').nth(palette).tap()
    page.locator('#speedSelect').select_option(str(speed))
    page.locator('.live-expression input').press(end)
    page.locator('.live-tools select').select_option(style)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    try:
        tablet, phone = [browser.new_page(viewport={'width':w,'height':h}, has_touch=True, is_mobile=True)
                         for w,h in [(1280,800),(390,844)]]
        for page in (tablet,phone):
            page.set_default_timeout(7000)
            page.on('pageerror',lambda exc: errors.append(str(exc)))
            page.on('websocket',lambda ws: ws.on('framesent',sent))
            open_page(page)
            assert page.locator('.stage-return').is_hidden()
        tablet.locator('.cult-picker').tap()
        tablet.locator('[data-cult-scene="12"]').tap()
        for page in (tablet,phone):
            page.wait_for_selector('.resonance-card[data-resonance=kaleido][data-suggested]')
            assert page.evaluate('resonanceStatus.code===0')
        capture(tablet,'Guia')
        print('PASS orientação para Louvor sem iniciar uma ressonância')
        set_look(tablet,'kaleido',1,2682,'Home','Imersiva')
        verify(14,1,70,0,'Imersiva')
        set_look(phone,'ignition',3,2684,'End','Direta')
        verify(12,3,130,100,'Direta')
        writes.clear()
        open_page(phone)
        for page in (tablet,phone):
            page.wait_for_selector('.stage-return:enabled')
            assert 'Kaleido' in page.locator('.stage-return').inner_text()
            assert 'Majestade' in page.locator('.stage-return').inner_text()
        assert not writes,writes
        capture(tablet,'Memoria')
        capture(phone,'Memoria-celular')
        await_back=phone.locator('.stage-return')
        # O fim da transição invalida a memória entre dois ciclos da UI.
        # O botão deve recusar o toque e parecer desabilitado no mesmo instante.
        assert await_back.evaluate("""button => {
          composicao.invalidate();
          return button.disabled && !button.hidden;
        }""")
        phone.wait_for_selector('.stage-return:enabled')
        await_back.tap()
        verify(14,1,70,0,'Imersiva')
        assert writes==['QLC+API|setFunctionStatus|1144|1'],writes
        print('PASS retorno único após reload com paleta, velocidade, expressão zero e transição')
        tablet.locator('.operator-safety .operator-danger:visible').tap()
        phone.wait_for_function("document.body.classList.contains('in-black') && document.querySelector('.stage-return').disabled")
        phone.wait_for_selector('[data-suggested]',state='detached')
        tablet.locator('.operator-safety .operator-danger:visible').tap()
        phone.wait_for_selector('.stage-return:enabled')
        verify(14,1,70,0,'Imersiva')
        print('PASS Blackout bloqueia retorno e sugestões, sem reproduzir comandos')
        tap=tablet.locator('.resonance-tempo [data-id="2700"]')
        for i in range(4):
            if i:
                tablet.wait_for_timeout(450)
            tap.tap()
        # O valor do segundo toque ainda pode estar em trânsito no outro cliente.
        phone.wait_for_function('resonanceStatus.taps===4 && resonanceStatus.bpm>0')
        current=phone.evaluate('resonanceStatus.bpm')
        writes.clear()
        tablet.locator('.stage-return').tap()
        verify(12,3,'tap',100,'Direta')
        assert phone.evaluate('resonanceStatus.bpm')==current
        assert writes==['QLC+API|setFunctionStatus|1142|1'],writes
        assert not errors,errors
        print('PASS retorno reversível entre aparelhos, com TAP preservado e sem eco')
        writes.clear()
        phone.locator('.front-lock[aria-pressed=false]:enabled').tap()
        for page in (tablet, phone):
            page.wait_for_selector('.front-lock[aria-pressed=true]:enabled')
            assert page.locator('.front-lock').evaluate('''el=>{
                const box=el.getBoundingClientRect(),rail=el.querySelector('i').getBoundingClientRect();
                const txt=el.querySelector('small').getBoundingClientRect();
                return txt.right<=rail.left && rail.right<=box.right-3 && txt.bottom<=box.bottom;
            }''')
        assert writes==['QLC+API|setFunctionStatus|1152|1'],writes
        open_page(phone)
        phone.wait_for_selector('.front-lock[aria-pressed=true]:enabled')
        phone.locator('.front-lock').scroll_into_view_if_needed()
        capture(phone,'Protecao')
        tablet.wait_for_timeout(2500)
        def sample():
            return tablet.evaluate("""() => new Promise((resolve,reject)=>{
              const timer=setTimeout(()=>reject(Error('U1 sem resposta')),1800);
              function read(event) {
                if(!event.data.startsWith('QLC+API|getChannelsValues|1|')) return;
                const fields=event.data.split('|').slice(2);
                if(fields.length!==376*4) return;
                clearTimeout(timer);
                state.socket.removeEventListener('message',read);
                resolve(fields.filter((_,i)=>i%4===1).map(Number));
              }
              state.socket.addEventListener('message',read);
              readChannels(1,1,376);
            })""")
        # U1 CH221–224 e CH241–244. Memória 0 dos MOVEs centrais, em 16 bits.
        def central(frame):
            return (frame[220:224],frame[240:244])
        project=E.parse(str(args.workspace))
        def percent(widget):
            return int(project.find(f'.//{{*}}Slider[@ID="{widget}"]/{{*}}Level').get('Value'))
        def focus(widget):
            pan=round(53760-percent(widget)*20480/100)
            tilt=round(4352+percent(widget+1)*28160/100)
            return [*divmod(pan,256),*divmod(tilt,256)]
        minister=(focus(802),focus(804))
        before=sample()
        assert central(before)==minister,(central(before),minister)
        capture(tablet,'Protecao-tablet')
        assert all(before[i] and any(before[i+1:i+5]) for i in range(344,376,8)),before[344:]
        tablet.locator('.live-accents button').first.tap()
        def check_front():
            changed=False
            for _ in range(10):
                tablet.wait_for_timeout(95)
                frame=sample()
                assert frame[344:]==before[344:],(frame[344:],before[344:])
                assert central(frame)==minister,central(frame)
                changed |= frame[:160]!=before[:160]
            assert changed
        check_front()
        tablet.locator('.stage-return').tap()
        check_front()
        tablet.locator('.operator-safety .operator-danger:visible').tap()
        phone.wait_for_function("document.body.classList.contains('in-black') && document.querySelector('.front-lock').disabled")
        tablet.wait_for_timeout(250)
        assert not any(sample()[344::8])
        tablet.locator('.operator-safety .operator-danger:visible').tap()
        phone.wait_for_selector('.front-lock[aria-pressed=true]:enabled')
        check_front()
        tablet.locator('.front-lock').tap()
        phone.wait_for_selector('.front-lock[aria-pressed=false]:enabled')
        tablet.wait_for_timeout(2500)
        released=sample()
        assert released[344:]!=before[344:]
        assert central(released)!=minister
        assert not errors,errors
        print('PASS proteção compartilhada, reload, 4 COBs e MOVEs 2 e 3 em Ministro, PARs ativos, Impacto, retorno, Blackout e liberação')
    finally:
        browser.close()
