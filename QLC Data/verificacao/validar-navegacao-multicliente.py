"""Abas locais em dois navegadores; comandos continuam compartilhados. Só Loopback."""
from argparse import ArgumentParser
from pathlib import Path
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright

p = ArgumentParser(description=__doc__)
p.add_argument('--workspace', required=True, type=Path)
p.add_argument('--porta', type=int, default=9999)
p.add_argument('--saida', required=True, type=Path)
a = p.parse_args()
r = E.parse(str(a.workspace))
n = {'q': r.getroot().nsmap[None]}
links = r.xpath('//q:InputOutputMap//*[@Plugin]', namespaces=n)
assert links and all(x.get('Plugin') == 'Loopback' for x in links)
report = {'success': False, 'physicalOutput': False, 'checks': []}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    contexts = [browser.new_context(viewport={'width': 390, 'height': 844}) for _ in range(2)]
    pages = [c.new_page() for c in contexts]
    errors = []
    frames = [[], []]
    saved = None
    def ready(page):
        page.wait_for_function('operatorCompatible&&!vcRoot.inert')
    def project():
        return pages[0].evaluate('fetch("/vc.json").then(r=>r.json())')
    def slider(data):
        if isinstance(data, dict):
            if data.get('id') == 503:
                return data['value']
            for v in data.values():
                found = slider(v)
                if found is not None:
                    return found
        elif isinstance(data, list):
            for v in data:
                found = slider(v)
                if found is not None:
                    return found
    try:
        for i, page in enumerate(pages):
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('websocket', lambda ws, i=i: ws.on('framesent', lambda data: frames[i].append(data)))
            page.goto(f'http://127.0.0.1:{a.porta}/operadores.html')
            ready(page)
        saved = project()
        original_page = saved['selectedPage']
        for page, index in zip(pages, [1, 3]):
            page.locator('.page-tab').nth(index).click()
        assert [page.evaluate('state.selectedPage') for page in pages] == [1, 3]
        assert project()['selectedPage'] == original_page
        # Navegação recebida da mesa não deve deslocar nenhum navegador.
        pages[0].evaluate("state.socket.send('VC_PAGE|2')")
        pages[0].wait_for_timeout(300)
        assert project()['selectedPage'] == 2
        assert [page.evaluate('state.selectedPage') for page in pages] == [1, 3]
        report['checks'].append('Duas abas independentes; troca na mesa não muda navegadores e vice-versa')
        frames[0].clear(); frames[1].clear()
        for j in range(100):
            for i, page in enumerate(pages):
                page.locator('.page-tab').nth((j+i) % 4).click()
        assert project()['selectedPage'] == 2
        assert not any(str(frame).startswith('VC_PAGE|') for group in frames for frame in group)
        report['checks'].append('200 trocas reais de aba sem enviar VC_PAGE nem reconstruir a página desktop')
        pages[0].evaluate("sendMessage('503|37')")
        for page in pages:
            page.wait_for_function('Number(state.widgets[503]?.data.value)===37')
        assert slider(project()) == 37
        report['checks'].append('Brilho transmitido e recebido nos dois clientes e no projeto desktop')
        pages[1].reload(); ready(pages[1])
        assert pages[1].evaluate('state.selectedPage') == 0
        assert project()['selectedPage'] == 2
        assert not errors, errors
        report['checks'].append('Reload inicia em CULTO sem mudar a mesa; sem erros JavaScript')
        report['success'] = True
    except Exception as e:
        report['error'] = str(e)
        raise
    finally:
        if saved is not None:
            pages[0].evaluate('(v)=>{state.socket.send(`503|${v.value}`);state.socket.send(`VC_PAGE|${v.page}`)}', {'value': slider(saved), 'page': saved['selectedPage']})
            pages[0].wait_for_timeout(300)
        browser.close()
        a.saida.parent.mkdir(parents=True, exist_ok=True)
        a.saida.write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
print(json.dumps(report, ensure_ascii=False, indent=2))
