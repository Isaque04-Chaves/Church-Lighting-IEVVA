"""Confere a navegação por toque, inclusive nas seções recolhidas, em cópia isolada."""
import json
import re
from argparse import ArgumentParser
from pathlib import Path

from lxml import etree
from playwright.sync_api import sync_playwright

parser = ArgumentParser(description=__doc__)
parser.add_argument('--workspace', required=True, type=Path)
parser.add_argument('--porta', type=int, default=18779)
parser.add_argument('--saida', required=True, type=Path)
args = parser.parse_args()
tree = etree.parse(str(args.workspace))
ns = {'q': tree.getroot().nsmap[None]}
if not __debug__:
    parser.error('Execute sem -O para manter as verificações ativas.')
links = tree.xpath('//q:InputOutputMap//*[@Plugin]', namespaces=ns)
if not links or any(link.get('Plugin') != 'Loopback' or link.get('Line') != '0'
                    or link.getparent().get('ID') != '2' for link in links):
    parser.error('Use exclusivamente a cópia isolada com Loopback no Universo 3.')

args.saida.mkdir(exist_ok=True, parents=True)
report = {'physicalOutput': False, 'panels': [], 'errors': []}
tabs = ['CULTO', 'CORES', 'RESSONÂNCIA', 'MOVIMENTOS']
panels = {
    'CULTO': {'Momentos': [9, 30, 2290]},
    'CORES': {'PAR LED': [58, 209], 'Estrobos': [238, 248, 2550], 'COBs': [218, 228]},
    'RESSONÂNCIA': {'Estados': list(range(2740, 2750)) + [2700]},
    'MOVIMENTOS': {'Posições': [900, 910], 'Movimento': [2720, 2723], 'Efeitos': [2121, 2103]},
}
fixed = {'CORES': [471, 473, 475], 'MOVIMENTOS': [258, 259, 2724, 503]}
sizes = [(360, 600), (390, 664), (390, 844), (667, 300), (780, 300), (844, 390)]


def check_layout(page, name, section):
    width = page.viewport_size['width']
    height = page.viewport_size['height']
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, name, section)
    # Allow vertical scrolling. A control outside the scrollable area is unreachable.
    bad = page.evaluate("""() => [...document.querySelectorAll(
        'button,.vc-button,input,select,.vc-xypad,summary'
    )].filter(el => el.checkVisibility()).filter(el => {
        const r = el.getBoundingClientRect();
        const y = r.top + scrollY;
        return r.left < -1 || r.right > innerWidth + 1 || y < -1 ||
               y + r.height > document.documentElement.scrollHeight + 1;
    }).map(el => el.closest("[data-id]")?.dataset.id || el.className)""")
    assert not bad, (width, name, section, bad)
    report['panels'].append({'width': width, 'height': height, 'page': name, 'panel': section})


def check_sections(page, name):
    current = page.locator('.operator-page:visible')
    for section, ids in panels[name].items():
        if len(panels[name]) > 1:
            switch = current.locator('.panel-switch').get_by_role('button', name=section, exact=True)
            switch.tap()
            assert switch.get_attribute('aria-pressed') == 'true'
        for other, widgets in panels[name].items():
            if section != other:
                assert not current.locator(f'[data-id="{widgets[0]}"]').is_visible()
        for widget in ids + fixed.get(name, []):
            assert current.locator(f'[data-id="{widget}"]').is_visible(), (name, section, widget)
        check_layout(page, name, section)
        for summary in current.locator('details:visible > summary').all():
            summary.tap()
            assert summary.locator('..').evaluate('el => el.open')
            check_layout(page, name, section + ' / ' + summary.inner_text())
            summary.tap()
        if name == 'RESSONÂNCIA':
            current.locator('.palette-label').tap()
            assert current.locator('.palette-option:visible').count() == 9
            check_layout(page, name, 'Paletas')
            page.keyboard.press('Escape')


def check_editor(page, pin):
    page.locator('#profileAccess').tap()
    page.locator('#profilePIN').fill(pin)
    page.locator('#profileForm button[type=submit]').tap()
    assert page.locator('.page-tab:visible').all_text_contents() == tabs + ['TÉCNICO']
    page.locator('.page-tab:visible').last.tap()
    check_layout(page, 'TÉCNICO', 'Efeitos')
    page.get_by_role('tab', name='EDITAR POSIÇÕES').tap()
    selector = page.locator('.move-scene-editor select')
    options = selector.locator('option').all_text_contents()
    assert len(options) == 11
    for index, label in enumerate(options):
        selector.select_option(index=index)
        assert selector.input_value() == str(index)
        assert page.locator('.move-scene-fields input:visible').count() == 8
        check_layout(page, 'TÉCNICO', label)
    page.get_by_role('tab', name='EFEITOS', exact=True).tap()
    page.locator('#profileAccess').tap()


profiles = Path(__file__).with_name('perfis-acesso.js').read_text(encoding='utf-8')
pin = re.search(r"technicianPIN\s*=\s*'(\d+)'", profiles)[1]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox', '--no-proxy-server'])
    try:
        page = browser.new_page(has_touch=True, is_mobile=True, viewport={'width': 390, 'height': 664})
        page.set_default_timeout(5000)
        page.on('pageerror', lambda error: report['errors'].append(str(error)))
        page.goto(f'http://127.0.0.1:{args.porta}/operadores.html')
        page.wait_for_function('operatorCompatible && !vcRoot.inert')
        for width, height in sizes:
            page.set_viewport_size({'width': width, 'height': height})
            assert page.locator('.page-tab:visible').all_text_contents() == tabs
            for index, name in enumerate(tabs):
                page.locator('.page-tab:visible').nth(index).tap()
                check_sections(page, name)
                if (width, height) in [(390, 664), (844, 390)]:
                    orientation = 'vertical' if width < height else 'horizontal'
                    page.screenshot(path=args.saida / f'{index}-{orientation}.png', full_page=True)
            check_editor(page, pin)
        assert not report['errors'], report['errors']
        report['success'] = True
    finally:
        browser.close()
        (args.saida / 'paineis.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f"{len(report['panels'])} verificações de navegação e largura em {len(sizes)} tamanhos.")
