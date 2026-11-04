from pathlib import Path
from lxml import etree as E
from playwright.sync_api import sync_playwright
import json
r=E.parse('/workspace/.cloud-setup/test/workspace.qxw');n={'q':r.getroot().nsmap[None]};assert all(x.get('Plugin')=='Loopback'for x in r.xpath('//q:InputOutputMap//q:Output|//q:InputOutputMap//q:Input',namespaces=n))
out=Path('QLC Data/wiki/evidencias/2026-11-04-mobile-checkpoint');out.mkdir(exist_ok=True);checks=[];errors=[]
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(has_touch=True);p.on('pageerror',lambda e:errors.append(str(e)));p.goto('http://127.0.0.1:9999/operadores.html');p.wait_for_function('operatorCompatible&&!vcRoot.inert')
 for width,height in [(320,640),(390,664),(430,850),(844,390),(800,1280),(1680,1050)]:
  p.set_viewport_size({'width':width,'height':height})
  for i in range(5):
   p.locator('#pagesBar .page-tab').nth(i).click();p.wait_for_timeout(400)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,i,'overflow')
   assert p.locator('#pagesBar .page-tab:visible').count()==5
   if width<=1100:
    details=p.locator('.vc-page:visible .vc-button:visible').evaluate_all('(els)=>els.filter(e=>e.getBoundingClientRect().width>0).map(e=>({text:e.textContent,h:e.getBoundingClientRect().height,font:parseFloat(getComputedStyle(e).fontSize),clipped:e.scrollWidth>e.clientWidth+2}))')
    for d in details:assert d['h']>=47 and d['font']>=12 and not d['clipped'],(width,i,d)
    assert all(v>=16 for v in p.locator('.vc-page:visible .slider-value:visible').evaluate_all('(els)=>els.map(e=>parseFloat(getComputedStyle(e).fontSize))'))
   if i==3:
    assert p.locator('[data-id="503"]').is_visible()
    assert p.locator('.operator-page:visible > section').last.locator('[data-id="503"]').count()==1
   if width==390 or (width==844 and i==3):p.screenshot(path=str(out/f'tela-{i}-{width}.png'),full_page=True)
   checks.append(f'{width}x{height}, tela{i}: navegação, leitura, toque e largura aprovados')
 assert not errors;b.close()
(out/'web.json').write_text(json.dumps({'success':True,'physicalOutput':False,'checks':checks,'errors':errors},ensure_ascii=False,indent=2)+'\n');print('30 layouts aprovados')
