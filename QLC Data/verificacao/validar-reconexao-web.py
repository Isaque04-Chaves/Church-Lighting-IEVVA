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
t = E.parse(str(a.workspace)); n = {'q': t.getroot().nsmap[None]}
assert all(x.get('Plugin') == 'Loopback' and x.get('Line') == '0' and x.getparent().get('ID') == '2' for x in t.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback', namespaces=n))
report = {'physicalOutput': False, 'browser': 'Chromium', 'checks': []}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 1680, 'height': 1050})
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{a.porta}/operadores.html')
    page.wait_for_function('operatorConnected() && operatorCompatible && !vcRoot.inert')
    # Interrompe a entrega do próximo /vc.json, sem bloquear o WebSocket novo.
    page.evaluate("""() => {
      window.pendingVC = []; const original = window.fetch.bind(window);
      window.fetch = (...args) => String(args[0]).startsWith('/vc.json?')
        ? new Promise(resolve => pendingVC.push(() => resolve(original(...args))))
        : original(...args);
    }""")
    page.evaluate('state.socket.close()')
    page.wait_for_function('!operatorConnected() && vcRoot.inert')
    page.wait_for_function('operatorConnected() && vcRoot.inert && !operatorCompatible')
    page.wait_for_timeout(300)
    assert page.locator('.operator-safety-host').evaluate('(el) => el.inert')
    assert not page.locator('#connectionNotice').is_hidden()
    report['checks'].append('Reconexão mantém controles e BLACKOUT bloqueados até conferir /vc.json')
    assert page.evaluate('pendingVC.length > 0')
    page.evaluate('pendingVC.splice(0).forEach(release => release())')
    page.wait_for_function('operatorCompatible && !vcRoot.inert')
    assert page.locator('#connectionNotice').is_hidden()
    report['checks'].append('Projeto compatível recarregado libera controles e remove aviso')
    # Usa uma cópia do JSON recebido: quatro páginas por si só não garantem compatibilidade.
    page.evaluate('''async () => {
      const data = await (await fetch('/vc.json')).json();
      function removeControls(o) {
        if (o.children) { o.children = o.children.filter(w => w.id !== 600); o.children.forEach(removeControls); }
      }
      data.pages.forEach(removeControls); renderPages(data);
    }''')
    assert page.evaluate('vcRoot.inert && !operatorCompatible')
    assert 'atualizado' in page.locator('#connectionNotice').inner_text()
    report['checks'].append('Projeto antigo com as mesmas quatro páginas é rejeitado se falta controle interno')
    page.evaluate("async () => renderPages(await (await fetch('/vc.json')).json())")
    page.wait_for_function('operatorCompatible && !vcRoot.inert')
    page.locator('.page-tab').nth(3).click()
    page.wait_for_timeout(200)
    assert page.locator('.move-numbers').count() == 4
    # Limites inválidos não devem produzir nenhum comando DMX.
    # Captura o socket atual diretamente (sem abrir uma nova conexão).
    page.evaluate('''() => {
      window.reviewSent = []; const send = state.socket.send.bind(state.socket);
      state.socket.send = message => { window.reviewSent.push(message); send(message); };
    }''')
    box = page.locator('.move-numbers').first
    box.locator('[name="panMin"]').fill('90')
    box.locator('[name="panMax"]').fill('10')
    box.get_by_role('button').click()
    assert 'mínimo' in box.locator('[role="status"]').inner_text()
    assert not page.evaluate('reviewSent.some(s => s.startsWith("283|") || /^60[0-3]\\|/.test(s))')
    report['checks'].append('Limites inválidos rejeitados sem comandos')
    for name, value in [('pan', '25'), ('tilt', '75'), ('panMin', '20'), ('panMax', '80'), ('tiltMin', '10'), ('tiltMax', '90')]:
        box.locator('[name="' + name + '"]').fill(value)
    box.get_by_role('button').click()
    page.wait_for_function('Math.abs(state.widgets[283].data.position.x - 63.75) < .01 && Math.abs(state.widgets[283].data.position.y - 191.25) < .01')
    page.wait_for_timeout(400)
    actual = page.evaluate('''() => new Promise((resolve, reject) => {
      const socket = new WebSocket(`ws://${location.host}/qlcplusWS`);
      const timer = setTimeout(() => { socket.close(); reject(Error('Sem resposta DMX')); }, 5000);
      socket.onopen = () => socket.send('QLC+API|getChannelsValues|1|201|4');
      socket.onmessage = event => {
        if (!String(event.data).startsWith('QLC+API|getChannelsValues|')) return;
        const fields = String(event.data).split('|').slice(2), values = [];
        for (let i = 0; i < fields.length; i += 4) values.push(Number(fields[i+1]));
        clearTimeout(timer); socket.close(); resolve(values);
      };
    })''')
    assert actual == [191, 64, 63, 192], actual
    report['checks'].append('Campos 25%/75% e limites enviados ao motor; Pan/Tilt invertidos com bytes finos corretos')
    for name, value in [('panMin', '0'), ('panMax', '100'), ('tiltMin', '0'), ('tiltMax', '100')]:
        box.locator('[name="' + name + '"]').fill(value)
    box.get_by_role('button').click()
    page.wait_for_timeout(300)
    page.get_by_role('button', name='CENTRALIZAR 01', exact=True).click()
    page.wait_for_function('Math.abs(state.widgets[283].data.position.x - 127.5) < .01 && Math.abs(state.widgets[283].data.position.y - 127.5) < .01')
    page.wait_for_function('document.querySelector(".move-numbers [name=pan]").value === "50.0" && document.querySelector(".move-numbers [name=tilt]").value === "50.0"')
    report['checks'].append('CENTRALIZAR atualiza o joystick e os campos para 50%/50%')
    assert not errors, errors
    browser.close()
report['success'] = True
a.saida.parent.mkdir(parents=True, exist_ok=True)
a.saida.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(report, ensure_ascii=False))
