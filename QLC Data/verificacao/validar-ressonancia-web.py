"""Valida o painel de dez estados no QLC+ aberto em uma cópia sem saída física."""
from argparse import ArgumentParser
from base64 import b64decode
import re
from pathlib import Path
from lxml import etree
from playwright.sync_api import sync_playwright

parser = ArgumentParser(description=__doc__)
parser.add_argument('workspace', type=Path)
parser.add_argument('port', type=int)
parser.add_argument('--chromium')
parser.add_argument('--somente-layout', action='store_true')
parser.add_argument('--capturas', type=Path)
args = parser.parse_args()
tree = etree.parse(str(args.workspace))
ns = {'q': tree.getroot().nsmap[None]}
assert all(e.get('Plugin') == 'Loopback' for e in tree.xpath('//q:InputOutputMap//q:Output', namespaces=ns))

names = ['Supernova', 'Voltage', 'Pulse', 'Prisma', 'Vortex', 'Tidal', 'Aurora', 'Eden', 'Nebula', 'Glory']
sizes = [(320, 640), (390, 844), (844, 390), (1024, 768), (1280, 800), (1920, 1080)]
url = f'http://127.0.0.1:{args.port}/operadores.html'
errors = []

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    pages = []
    for width, height in sizes:
        page = browser.new_page(viewport={'width': width, 'height': height})
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url)
        page.wait_for_function('operatorCompatible && !vcRoot.inert')
        page.locator('.page-tab', has_text='RESSONÂNCIA').click()
        cards = page.locator('.resonance-card')
        assert cards.locator('strong').all_text_contents() == names
        speeds = page.locator('.resonance-speeds .vc-button')
        assert speeds.locator('strong').all_text_contents() == ['0%', '40%', '70%', '100%', '130%']
        assert speeds.evaluate_all('buttons => buttons.every(b => b.scrollWidth <= b.clientWidth + 1)'), width
        assert page.locator('.resonance-sliders input[type="range"]').count() == 1
        backgrounds = cards.evaluate_all("(cards) => cards.map(card => getComputedStyle(card).backgroundImage)")
        assert len(set(backgrounds)) == 10
        for name, background in zip(names, backgrounds):
            match = re.search(r'data:image/svg\+xml;base64,([A-Za-z0-9+/=]+)', background)
            assert match and b'<svg' in b64decode(match[1]), name
        assert page.evaluate('document.documentElement.scrollWidth') <= width, (width, height)
        assert cards.evaluate_all('cards => cards.every(card => card.scrollWidth <= card.clientWidth + 1)')
        assert page.get_by_role('button', name='PARAR', exact=True).is_visible()
        if args.capturas and width in (390, 1280):
            args.capturas.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=args.capturas / f'ressonancia-{width}.png', full_page=True)
        if width in (390, 1280):
            pages.append(page)
        else:
            page.close()
    print('PASS: seis tamanhos, dez texturas locais, ordem, nomes e botão Parar.')
    if not args.somente_layout:
        phone, desktop = pages
        desktop.get_by_role('button', name='PARAR', exact=True).click()
        desktop.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Inativo'")
        def check_speed(index):
            for client in pages:
                client.wait_for_function('''i => {
                    const buttons = [...document.querySelectorAll('.resonance-speeds .vc-button')];
                    return buttons.every((b,j) => b.getAttribute('aria-pressed') === String(i === j));
                }''', arg=index, timeout=4000)

        for index in (0, 1, 2, 3, 4):
            pages[index % 2].locator('.resonance-speeds .vc-button').nth(index).click()
            check_speed(index)
        desktop.get_by_role('button', name='Supernova', exact=False).click()
        for page in pages:
            page.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Entrando em Supernova'")
            assert page.get_by_role('button', name='Supernova', exact=False).get_attribute('aria-pressed') == 'true'
        phone.get_by_role('button', name='Glory', exact=False).click()
        for page in pages:
            page.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Glory · Ativo'")
            assert page.get_by_role('button', name='Glory', exact=False).get_attribute('aria-pressed') == 'true'
        check_speed(4)
        phone.locator('.resonance-speeds .vc-button').nth(0).click()
        check_speed(0)
        desktop.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Glory · Em pausa'")
        desktop.locator('.resonance-speeds .vc-button').nth(3).click()
        check_speed(3)
        print('PASS: cinco velocidades nos dois clientes, persistência e pausa.')
        for name, client in [('Pulse', desktop), ('Eden', phone)]:
            client.get_by_role('button', name=name, exact=False).click()
            for page in pages:
                page.wait_for_function("name => document.querySelector('.resonance-status span').textContent === name + ' · Ativo'", arg=name)
                assert page.get_by_role('button', name=name, exact=False).get_attribute('aria-pressed') == 'true'
            if args.capturas:
                client.screenshot(path=args.capturas / f'{name}.png', full_page=True)
        phone.get_by_role('button', name='PARAR', exact=True).click()
        for page in pages:
            page.wait_for_function("document.querySelector('.resonance-status span').textContent === 'Inativo'")
        print('PASS: dois clientes, feedback de transição, troca interrompida e Parar.')
    assert not errors, errors
    browser.close()
