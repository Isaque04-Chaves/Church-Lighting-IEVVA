from pathlib import Path
from playwright.sync_api import sync_playwright
import json
r={'physicalOutput':False,'checks':[],'errors':[]}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(viewport={'width':1680,'height':1050});p.on('pageerror',lambda e:r['errors'].append(str(e)))
 p.goto('http://127.0.0.1:18780/operadores.html');p.wait_for_function('operatorCompatible && !vcRoot.inert');p.evaluate("setSelectedPage(4);state.socket.send('VC_PAGE|4')");p.evaluate("state.socket.send('QLC+API|setFunctionStatus|382|1')");p.wait_for_function("[...document.querySelectorAll('.move-numbers')].length===4 && [...document.querySelectorAll('.move-numbers input[name=pan],.move-numbers input[name=tilt]')].every(x=>Number(x.value)===(x.name==='pan'?50:100))",timeout=5000)
 for size in [{'width':1680,'height':1050},{'width':390,'height':664},{'width':844,'height':390}]:
  p.set_viewport_size(size);p.wait_for_timeout(250)
  for f in p.locator('.move-numbers').all():assert float(f.locator('[name=pan]').input_value())==50 and float(f.locator('[name=tilt]').input_value())==100
  assert p.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
  r['checks'].append(f"{size['width']}x{size['height']}: zero físico50/100 nos quatro formulários, sem excesso horizontal")
 p.set_viewport_size({'width':1680,'height':1050});p.get_by_role('tab',name='EDITAR POSIÇÕES',exact=True).click();form=p.locator('.move-scene-editor');form.locator('select').select_option('0');original=[form.locator('input').nth(i).input_value() for i in [0,1,2,3,4,5,6,7]]
 for i in [0,1,2,3,4,5,6,7]:form.locator('input').nth(i).fill('50')
 form.get_by_role('button',name='ATUALIZAR POSIÇÕES').click();p.wait_for_timeout(400);p.evaluate("setSelectedPage(3);state.socket.send('VC_PAGE|3')");p.get_by_role('button',name='MINISTRO',exact=True).click();p.wait_for_timeout(900);p.evaluate("setSelectedPage(4);state.socket.send('VC_PAGE|4')");p.wait_for_timeout(1000)
 p.wait_for_function("[...document.querySelectorAll('.move-numbers input[name=pan],.move-numbers input[name=tilt]')].every(x=>Number(x.value)===50)",timeout=8000)
 for f in p.locator('.move-numbers').all():assert float(f.locator('[name=pan]').input_value())==50 and float(f.locator('[name=tilt]').input_value())==50
 r['checks'].append('Editar oito campos Pan/Tilt50 e chamar foco retorna centro50/50 em cada pad')
 for i,v in zip([0,1,2,3,4,5,6,7],original):form.locator('input').nth(i).fill(v)
 form.get_by_role('button',name='ATUALIZAR POSIÇÕES').click();p.wait_for_timeout(350);p.get_by_role('tab',name='EFEITOS',exact=True).click();p.evaluate("state.socket.send('QLC+API|setFunctionStatus|382|1')");p.wait_for_timeout(900);p.screenshot(path='/tmp/tilt100-web-desktop.png',full_page=True)
 p.set_viewport_size({'width':390,'height':664});p.screenshot(path='/tmp/tilt100-web-mobile.png',full_page=True)
 assert not r['errors'];r['success']=True;Path('/tmp/tilt100-web.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n');b.close();print('Pan50 e editor web aprovados em três resoluções.')
