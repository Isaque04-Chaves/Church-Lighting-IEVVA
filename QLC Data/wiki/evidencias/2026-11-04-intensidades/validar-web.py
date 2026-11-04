from playwright.sync_api import sync_playwright
import json
from pathlib import Path
out=Path('QLC Data/wiki/evidencias/2026-11-04-intensidades');out.mkdir(exist_ok=True);checks=[]
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto('http://127.0.0.1:9999/operadores.html');p.wait_for_function('operatorCompatible && !vcRoot.inert')
 for width,height in [(1680,1050),(390,664),(844,390)]:
  p.set_viewport_size({'width':width,'height':height})
  for page in [0,3,4]:
   p.evaluate(f'setSelectedPage({page})');p.wait_for_timeout(250)
   if page==0:assert p.get_by_role('button',name='INTENSIDADE / TODOS 100%',exact=True).is_visible()
   if page==3:assert p.locator('[data-id="503"]').is_visible()
   if page==4:assert not p.locator('[data-id="503"]').is_visible()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.screenshot(path=str(out/f'interface-{page}-{width}.png'),full_page=True);checks.append(f'{width}x{height} página{page}: controles corretos, sem corte horizontal')
 assert not errors;(out/'web.json').write_text(json.dumps({'success':True,'physicalOutput':False,'checks':checks,'errors':errors},ensure_ascii=False,indent=2)+'\n');b.close()
