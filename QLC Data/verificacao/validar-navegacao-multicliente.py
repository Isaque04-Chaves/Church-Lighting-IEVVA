"""Abas locais em dois navegadores; comandos continuam compartilhados. Só Loopback."""
from argparse import ArgumentParser
from pathlib import Path
import json
from lxml import etree as E
from playwright.sync_api import TimeoutError as PlaywrightTimeoutError, sync_playwright

p = ArgumentParser(description=__doc__)
p.add_argument('--workspace', required=True, type=Path)
p.add_argument('--porta', type=int, default=9999)
p.add_argument('--saida', required=True, type=Path)
p.add_argument('--selecoes', action='store_true',
               help='Percorre também as seleções de Culto, Cores e Movimentos. Modifica a sessão isolada.')
a = p.parse_args()
r = E.parse(str(a.workspace))
n = {'q': r.getroot().nsmap[None]}
links = r.xpath('//q:InputOutputMap//*[@Plugin]', namespaces=n)
if (sorted(E.QName(x).localname for x in links) != ['Input','Output'] or
        any(x.get('Plugin')!='Loopback' or x.get('Line')!='0' or x.getparent().get('ID')!='2' for x in links)):
    p.error('Exige uma cópia com apenas Loopback interno de U3.')
report = {'success': False, 'physicalOutput': False, 'checks': []}


def check_selections(pages, frames):
    controller, observer = pages
    controller.set_viewport_size({'width': 1280, 'height': 800})
    observer.locator('.page-tab').nth(2).click()
    for group in frames:
        group.clear()
    source = Path(__file__).resolve().parents[1] / 'operacao' / 'selecoes.json'
    groups = {g['name']: [b['widget'] for b in g['buttons']]
              for g in json.loads(source.read_text(encoding='utf-8'))['groups']}
    counts = {}

    def panel(tab, section=None):
        controller.locator('.page-tab').nth(tab).click()
        if section is not None:
            controller.locator('.panel-switch:visible button').nth(section).click()

    def select_all(name, ids):
        for widget in ids:
            button = controller.locator(f'.vc-button[data-id="{widget}"]')
            button.evaluate("b => { const d=b.closest('details'); if (d) d.open=true; }")
            button.click(timeout=3500)
            for index, client in enumerate(pages):
                try:
                    client.wait_for_function("""([id, ids]) => ids.every(k => {
                      const b = state.widgets[k].el;
                      return b.classList.contains('operator-selected') === (k === id)
                          && b.getAttribute('aria-pressed') === String(k === id);
                    })""", arg=[widget, ids], timeout=3500)
                except PlaywrightTimeoutError as exc:
                    observed = client.evaluate("""ids => ({
                      foco:operatorObservedFocus, idadeMs:Date.now()-operatorOutputAt,
                      destaque:ids.filter(k=>state.widgets[k].el.classList.contains('operator-selected')),
                      pressionados:ids.filter(k=>state.widgets[k].el.getAttribute('aria-pressed')==='true')
                    })""", ids)
                    role = 'observador' if index else 'operador'
                    raise AssertionError(f'{name}, widget {widget} sem confirmação no {role}. Retorno {observed}') from exc
        counts[name] = len(ids)

    panel(0)
    for name in ('culto', 'ritmo-geral'):
        select_all(name, groups.pop(name))
    for section, names in enumerate([('cor-par', 'ritmo-par', 'borda-par'),
                                      ('cor-estrobo', 'ritmo-estrobo'), ('temperatura-cob', 'ritmo-cob')]):
        panel(1, section)
        for name in names:
            select_all(name, groups.pop(name))
    assert not groups, f'Grupos ainda não testados: {list(groups)}'
    stop = controller.get_by_role('button', name='PARAR EFEITOS', exact=True)
    stop.click()
    panel(3, 0)
    select_all('posições', [900, 901, 902, 903, 904, 905, 906, 907, 910, 909, 908])
    select_all('cores-moves', [2160, 2161, 2162, 2163, 2170, 2171, 2172, 2173])
    panel(3, 2)
    select_all('óptica', [2121, 2123, 2124, 2125, 2725, 2726])
    panel(3, 1)
    dances = [2720, 2721, 2722, 2723]
    select_all('coreografias', dances)
    controller.locator('.vc-button[data-id="2724"]').click()
    for client in pages:
        client.wait_for_function("""ids => ids.every(k =>
          state.widgets[k].el.getAttribute('aria-pressed') === 'false')""", arg=dances, timeout=3500)
    stop.click()
    assert observer.evaluate('state.selectedPage') == 2
    assert all(msg.startswith(('QLC+API|get', 'QLC+API|isProjectLoaded')) for msg in frames[1])
    assert not any(msg.startswith('VC_PAGE|') for msg in frames[0])
    report['selections'] = counts
    report['checks'].append(f'{sum(counts.values())} seleções exclusivas nos dois clientes, sem eco do observador')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    contexts = [browser.new_context(viewport={'width': 390, 'height': 844}) for _ in range(2)]
    pages = [c.new_page() for c in contexts]
    errors = []
    frames = [[], []]
    saved = None
    def ready(page):
        page.wait_for_function('operatorCompatible&&!vcRoot.inert')
    def wait_range(size, start=0):
        request = f'QLC+API|getChannelsValues|1|1|{size}'
        for _ in range(70):
            if request in frames[0][start:]:
                return
            pages[0].wait_for_timeout(50)
        raise AssertionError(f'Faltou leitura de U1 até {size}')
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
        # O roteador renova a leitura sem redesenhar indicadores invisíveis.
        watch = pages[0]
        watch.wait_for_function('operatorOutputAt>0 && operatorSelectedGroups.size===9', timeout=5000)
        watch.evaluate("""() => {
          const audit=window.monitorAudit={count:0,changed:0,at:operatorOutputAt};
          const ob=audit.observer=new MutationObserver(rows=>audit.changed+=rows.length);
          for(const w of Object.values(state.widgets)){
            const id=w.data.id;
            if(!w.el.hidden || !((id>=2400&&id<=2429)||(id>=2500&&id<=2544)||
                               (id>=2640&&id<=2648)||(id>=2650&&id<=2655)))continue;
            audit.count++;
            ob.observe(w.el,{childList:true,attributes:true,subtree:true});
          }
        }""")
        watch.wait_for_function('operatorOutputAt-monitorAudit.at>=600',timeout=5000)
        assert watch.evaluate("""() => {
          const {observer,count,changed}=window.monitorAudit;
          observer.disconnect();delete window.monitorAudit;
          return count>0 && changed===0;
        }""")
        wait_range(155)
        frames[0].clear()
        watch.locator('.page-tab').nth(2).click()
        watch.locator('.smoke-drawer > summary').click()
        wait_range(376)
        watch.wait_for_function(r"""() => {
          const row = document.querySelector('.smoke-drawer .machines');
          const values = row.querySelectorAll('strong');
          return row.textContent.includes('Máquina 02') && values.length === 4 &&
            [...values].every(value => /^\d+%$/.test(value.textContent));
        }""", timeout=5000)
        last_read = len(frames[0])
        watch.locator('.smoke-drawer > summary').click()
        wait_range(155, last_read)
        assert all(msg.startswith(('QLC+API|get', 'QLC+API|isProjectLoaded')) for msg in frames[0])
        report['checks'].append('Monitores sem redesenho e leitura das duas máquinas sem acionar a fumaça')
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
        # A troca de página da mesa não pode transferir a fumaça para uma aba
        # invisível do navegador após a volta da conexão. Não mova os faders.
        for native, local, host in [(2, 1, '[data-console="CORES"]'), (0, 2, '.smoke-drawer')]:
            if project()['selectedPage'] != native:
                watch.evaluate("i => state.socket.send('VC_PAGE|' + i)", native)
                watch.wait_for_function("async i => (await (await fetch('/vc.json')).json()).selectedPage === i", arg=native)
            watch.locator('.page-tab').nth(local).click()
            watch.evaluate('state.socket.close()')
            watch.wait_for_function('!operatorConnected() && vcRoot.inert')
            ready(watch)
            assert watch.evaluate('state.selectedPage') == local
            assert watch.locator('.operator-smoke').count() == 1
            assert watch.locator(host + ' .operator-smoke').count() == 1
            assert not watch.locator('.smoke-drawer').evaluate('e => e.open')
        watch.evaluate("state.socket.send('VC_PAGE|2')")
        watch.wait_for_function("async () => (await (await fetch('/vc.json')).json()).selectedPage === 2")
        report['checks'].append('Fumaça no painel local após reconexão em Cores e Ressonância')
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
        # Mudanças vindas de outro aparelho devem atualizar até a aba oculta,
        # sem converter o feedback num segundo comando.
        def settings(level, style):
            for client in pages:
                client.wait_for_function("""([level,style])=>
                  document.querySelector('.live-expression input').value===String(level) &&
                  document.querySelector('.live-expression output').textContent===level+'%' &&
                  document.querySelector('.live-tools select').value===style
                """, arg=[level,style],timeout=3500)
        def sent(client):
            return [msg for msg in frames[client] if msg.startswith('QLC+API|setFunctionStatus|')]

        frames[0].clear(); frames[1].clear()
        watch.locator('.page-tab').nth(2).click()
        watch.locator('.live-expression input').press('Home')
        watch.locator('.live-tools select').select_option('Suspensa')
        settings(0,'Suspensa')
        assert not sent(1) and sent(0)==['QLC+API|setFunctionStatus|1101|1','QLC+API|setFunctionStatus|1129|1']
        other = pages[1]
        other.locator('.page-tab').nth(2).click()
        other.evaluate('state.socket.close()')
        other.wait_for_function('vcRoot.inert')
        ready(other)
        settings(0,'Suspensa')
        assert not sent(1)
        # Uma aba aberta do zero não acompanhou nenhum FUNCTION anterior.
        other.reload()
        ready(other)
        settings(0,'Suspensa')
        assert not sent(1)
        other.locator('.page-tab').nth(2).click()
        other.locator('.live-expression input').press('End')
        settings(100,'Suspensa')
        other.locator('.live-tools select').select_option('Suave')
        settings(100,'Suave')
        assert len(sent(0))==2 and sent(1)==[f'QLC+API|setFunctionStatus|{fn}|1' for fn in [1121,1126]]
        assert not errors,errors
        report['checks'].append('Expressão e Transição lidas da mesa após reconectar e recarregar sem reenviar comandos')
        if a.selecoes:
            check_selections(pages, frames)
            assert not errors, errors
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
