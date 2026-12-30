"""Regressão da compatibilidade/reconexão, sem saída física. Requer Playwright/Chromium."""
from argparse import ArgumentParser
from pathlib import Path
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright

p = ArgumentParser(description=__doc__)
p.add_argument('--workspace', required=True, type=Path)
p.add_argument('--porta', required=True, type=int)
p.add_argument('--saida', required=True, type=Path)
a = p.parse_args()
links = E.parse(str(a.workspace)).xpath("//*[local-name()='InputOutputMap']//*[@Plugin]")
if (sorted(E.QName(x).localname for x in links) != ['Input','Output'] or
        any(x.get('Plugin')!='Loopback' or x.get('Line')!='0' or x.getparent().get('ID')!='2' for x in links)):
    p.error('Exige uma cópia com apenas Loopback interno de U3.')
report = {'physicalOutput': False, 'browser': 'Chromium', 'checks': []}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 1680, 'height': 1050})
    page = context.new_page()
    errors = []
    outgoing = []
    sockets = []
    def track(socket):
        sockets.append(socket)
        socket.on('framesent', lambda data: outgoing.append(data))
    page.on('websocket', track)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{a.porta}/operadores.html')
    page.wait_for_function('operatorConnected() && operatorCompatible && !vcRoot.inert')
    # Interrompe a entrega do próximo /vc.json, sem bloquear o WebSocket novo.
    page.evaluate("""() => {
      window.pendingVC = []; window.realFetch = window.fetch.bind(window);
      window.fetch = async (...args) => {
        const response = await realFetch(...args);
        if (!String(args[0]).startsWith('/vc.json?')) return response;
        const data = await response.text();
        return new Promise(resolve => pendingVC.push(() => resolve(new Response(data))));
      };
    }""")
    page.evaluate('state.socket.close()')
    page.wait_for_function('!operatorConnected() && vcRoot.inert')
    page.wait_for_function('operatorConnected() && vcRoot.inert && !operatorCompatible')
    page.wait_for_function('pendingVC.length > 0')
    assert page.locator('.operator-safety-host').evaluate('(el) => el.inert')
    assert not page.locator('#connectionNotice').is_hidden()
    report['checks'].append('Reconexão mantém controles e BLACKOUT bloqueados até conferir /vc.json')
    page.evaluate('state.socket.close()')
    page.wait_for_function('!operatorConnected()')
    page.wait_for_function('operatorConnected() && pendingVC.length >= 2')
    page.evaluate('pendingVC.shift()()')
    page.wait_for_timeout(150)
    assert page.evaluate('!operatorCompatible && vcRoot.inert && document.querySelector(".operator-safety-host").inert')
    report['checks'].append('Uma resposta de conexão encerrada não libera o painel da sessão seguinte')
    page.evaluate('pendingVC.splice(0).forEach(release => release())')
    page.wait_for_function('operatorCompatible && !vcRoot.inert')
    assert page.locator('#connectionNotice').is_hidden()
    report['checks'].append('Projeto compatível recarregado libera controles e remove aviso')
    page.evaluate("""() => {
      window.failOnce = true;
      window.fetch = (...args) => {
        if (failOnce && String(args[0]).startsWith('/vc.json?')) {
          failOnce = false;
          return Promise.resolve(new Response('', {status:503}));
        }
        return realFetch(...args);
      };
      state.socket.close();
    }""")
    page.wait_for_function("!failOnce && vcRoot.inert && document.querySelector('#connectionNotice').textContent.includes('Tentando')")
    page.wait_for_function('operatorCompatible && !vcRoot.inert', timeout=5000)
    page.evaluate('window.fetch=realFetch')
    report['checks'].append('HTTP 503 deixa o painel bloqueado até a recuperação automática')
    # A estrutura das páginas pode ser válida em uma versão não homologada.
    page.evaluate("""async () => {
        const data = await (await fetch('/vc.json')).json();
        data.app.version = '0.0.0';
        renderPages(data);
    }""")
    assert page.evaluate('vcRoot.inert && !operatorCompatible')
    assert '5.3.1' in page.locator('#connectionNotice').inner_text()
    page.evaluate("async () => renderPages(await (await fetch('/vc.json')).json())")
    page.wait_for_function('operatorCompatible && !vcRoot.inert')
    report['checks'].append('Versão desconhecida bloqueada e QLC+ 5.3.1 liberado')
    # Uma mesa anterior à inclusão do Tap ainda oferece as demais páginas.
    page.evaluate('''async () => {
      const data = await (await fetch('/vc.json')).json();
      const resonance=data.pages.find(p=>p.caption==='RESSONÂNCIA'); resonance.children = resonance.children.filter(w => w.id !== 2700);
      renderPages(data);
    }''')
    page.locator('.page-tab', has_text='RESSONÂNCIA').click()
    assert 'Tap BPM' in page.locator('.resonance-status').inner_text()
    assert not page.locator('.resonance-card, .resonance-tempo').count()
    page.locator('.page-tab', has_text='CULTO').click()
    assert page.evaluate('operatorCompatible && !vcRoot.inert')
    assert page.locator('.operator-scenes').is_visible()
    report['checks'].append('Sem o botão de Tap, a aba indica a atualização e Culto permanece disponível')
    # Usa uma cópia do JSON recebido: cinco páginas por si só não garantem compatibilidade.
    page.evaluate('''async () => {
      const data = await (await fetch('/vc.json')).json();
      function removeControls(o) {
        if (o.children) { o.children = o.children.filter(w => w.id !== 800); o.children.forEach(removeControls); }
      }
      data.pages.forEach(removeControls); renderPages(data);
    }''')
    assert page.evaluate('vcRoot.inert && !operatorCompatible')
    assert 'atualizado' in page.locator('#connectionNotice').inner_text()
    report['checks'].append('Projeto antigo com as mesmas cinco páginas é rejeitado se falta controle interno')
    page.evaluate("async () => renderPages(await (await fetch('/vc.json')).json())")
    page.wait_for_function('operatorCompatible && !vcRoot.inert')
    page.get_by_role('button',name='Preferências e acesso técnico',exact=True).click();page.get_by_label('PIN de quatro dígitos').fill('4826');page.get_by_role('button',name='Entrar',exact=True).click()
    page.locator('.page-tab', has_text='TÉCNICO').click()
    page.wait_for_timeout(200)
    assert page.locator('.move-numbers').count() == 4
    page.wait_for_function("""() => {
      const out=[...document.querySelectorAll('.axis-limits')];
      return out.length===4 && out.every(el=>el.textContent.includes('QLC+') && !el.textContent.includes('NaN'));
    }""", timeout=5000)
    report['checks'].append('Leitura técnica de Pan e Tilt chega completa para os quatro MOVEs')
    box = page.locator('.move-numbers').first
    box.locator('[name="pan"]').fill('25');box.locator('[name="tilt"]').fill('75');box.get_by_role('button').click()
    page.wait_for_function('Math.abs(state.widgets[283].data.position.x-63.75)<.01 && Math.abs(state.widgets[283].data.position.y-191.25)<.01')
    report['checks'].append('Posições numéricas 25%/75% enviadas sem limites antigos')
    page.get_by_role('button',name='CENTRALIZAR 01',exact=True).click()
    page.wait_for_function('Math.abs(state.widgets[283].data.position.x-127.5)<.01 && Math.abs(state.widgets[283].data.position.y-255)<.01')
    assert box.locator('[name="pan"]').input_value() == '50.0'
    assert box.locator('[name="tilt"]').input_value() == '100.0'
    report['checks'].append('CENTRALIZAR atualiza joystick e campos para 50%/100%')
    # Simula uma conexão sem respostas, mas com transporte ainda aberto.
    # A suspensão do navegador não deve entrar na conta do tempo sem rede.
    count = len(sockets)
    outgoing.clear()
    page.evaluate("""() => {
      window.silentSocket=state.socket;
      silentSocket.onmessage=null;
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    page.wait_for_timeout(6500)
    assert page.evaluate('operatorConnected() && !vcRoot.inert && state.socket===silentSocket')
    page.evaluate("""() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    page.wait_for_timeout(1200)
    assert page.evaluate('!document.hidden && state.socket===silentSocket && operatorConnected()')
    page.wait_for_function('vcRoot.inert && !operatorCompatible && !operatorConnected()', timeout=6500)
    assert page.locator('.operator-safety-host').evaluate('(el) => el.inert')
    assert 'Sem resposta' in page.locator('#connectionNotice').inner_text()
    page.wait_for_function('state.socket!==silentSocket && operatorCompatible && !vcRoot.inert && operatorOutputAt>0', timeout=6000)
    assert page.evaluate("state.selectedPage===0 && document.body.dataset.operatorProfile==='operator'")
    assert len(sockets) == count+1
    assert all(data.startswith(('QLC+API|get', 'QLC+API|isProjectLoaded')) for data in outgoing)
    report['checks'].append('Aba oculta preservada e conexão sem resposta recuperada uma vez, sem repetir comandos nem manter acesso técnico')
    diagnostic = context.new_page()
    diagnostic.on('pageerror', lambda e: errors.append(str(e)))
    readings = []
    diagnostic.on('websocket',lambda ws: ws.on('framesent',lambda msg: readings.append(msg)))
    diagnostic.goto(f'http://127.0.0.1:{a.porta}/diagnostico.html')
    diagnostic.wait_for_function("""document.getElementById('qlcVersion').textContent === 'QLC+ 5.3.1 · Versão compatível'
        && historyRows.some(row => row.engineVersion === '5.3.1' && row.hz > 0)""")
    report['checks'].append('Diagnóstico identifica a versão e recebe amostras do motor')
    page.locator('.page-tab').nth(2).click()
    page.locator('.resonance-card[data-id="2740"]').click()
    diagnostic.wait_for_function("field('ack').textContent === 'Confirmado · Rupture'",timeout=5000)
    report['checks'].append('Troca real para Rupture confirmada pela leitura do motor')

    # Segura a próxima amostra nova. Ela foi consultada antes do segundo
    # pedido local e não pode confirmá-lo, mesmo que indique o mesmo alvo.
    diagnostic.evaluate("""() => {
      const socket=activeSocket, original=socket.onmessage;
      socket.onmessage=event=>{
        const fields=event.data.split('|');
        if(event.data.startsWith('QLC+API|getChannelsValues|180|') && (Number(fields[131])&127)!==sequence) {
          window.deliver=()=>{socket.onmessage=original; original.call(socket,event)};
        } else original.call(socket,event);
      };
    }""")
    diagnostic.wait_for_function('!!window.deliver',timeout=3500)
    page.evaluate("""() => {
      window.testCue=new BroadcastChannel('ievva-cues');
      testCue.postMessage({code:11,at:Date.now()});
    }""")
    diagnostic.wait_for_function("field('ack').textContent === 'Pendente · Rupture'")
    assert diagnostic.evaluate("()=>{deliver();return field('ack').textContent}") == 'Pendente · Rupture'
    diagnostic.wait_for_function("field('ack').textContent === 'Confirmado · Rupture'",timeout=4000)
    report['checks'].append('Amostra já em trânsito não confirma um pedido novo')
    diagnostic.evaluate("activeSocket.onmessage=()=>{}")
    page.evaluate("testCue.postMessage({code:17,at:Date.now()})")
    diagnostic.wait_for_function("field('ack').textContent === 'Pendente · Rain'")
    diagnostic.evaluate("activeSocket.close()")
    diagnostic.wait_for_function("field('link').textContent === 'Desconectado'")
    assert diagnostic.locator('#ack').inner_text() == 'Sem confirmação · Rain'
    diagnostic.wait_for_function("field('retries').textContent==='1' && current===11",timeout=9000)
    assert diagnostic.locator('#ack').inner_text() == 'Sem confirmação · Rain'
    with diagnostic.expect_download() as download:
        diagnostic.locator('#save').click()
    rows = json.loads(download.value.path().read_text())
    assert sum(row.get('command')=='Confirmado · Rupture' for row in rows)==2
    assert sum(row.get('command')=='Sem confirmação · Rain' for row in rows)==1
    assert set(readings)=={'QLC+API|getChannelsValues|3|180|33'}, set(readings)
    report['checks'].append('Diagnóstico somente leitura encerra pendência ao desconectar e exporta o histórico')
    diagnostic.close()
    page.get_by_role('button',name='PARAR EFEITOS',exact=True).click()
    assert not errors, errors
    browser.close()
report['success'] = True
a.saida.parent.mkdir(parents=True, exist_ok=True)
a.saida.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(report, ensure_ascii=False))
