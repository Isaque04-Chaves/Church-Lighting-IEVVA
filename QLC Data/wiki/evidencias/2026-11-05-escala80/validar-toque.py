from pathlib import Path
from playwright.sync_api import sync_playwright
import json
checks=[]
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(has_touch=True);p.goto('http://127.0.0.1:9999/operadores.html');p.wait_for_function('operatorCompatible&&!vcRoot.inert')
 for width,height in [(390,664),(844,390),(1680,1050)]:
  p.set_viewport_size({'width':width,'height':height});p.locator('.page-tab').nth(3).click();p.wait_for_timeout(200);p.evaluate('window.scrollTo(0, document.body.scrollHeight)');p.wait_for_timeout(150);assert abs(p.locator('.topbar').bounding_box()['y'])<2
  p.locator('.page-tab').nth(4).click();p.wait_for_timeout(250)
  for wid in [283,287,291,295]:
   area=p.locator(f'[data-id="{wid}"] .xypad-area');area.scroll_into_view_if_needed();r=area.bounding_box();x=r['x']+r['width']*.25;y=r['y']+r['height']*.75;p.mouse.click(x,y);p.wait_for_timeout(150)
   pos=p.evaluate('(id)=>state.widgets[id].data.position',wid);assert abs(pos['x']-63.75)<3 and abs(pos['y']-191.25)<3,(width,wid,pos)
   dot=p.locator(f'[data-id="{wid}"] .xypad-handle').bounding_box();assert abs(dot['x']+dot['width']/2-x)<2 and abs(dot['y']+dot['height']/2-y)<2,(width,wid,'ponto desalinhado')
  checks.append(f'{width}x{height}: cabeçalho fixo e quatro pads com ponto/toque corretos em25%/75%')
 b.close()
Path('QLC Data/wiki/evidencias/2026-11-05-escala80/toque.json').write_text(json.dumps({'success':True,'physicalOutput':False,'checks':checks},ensure_ascii=False,indent=2)+'\n');print(checks)
