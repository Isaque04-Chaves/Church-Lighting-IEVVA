from pathlib import Path
from lxml import etree as E
from playwright.sync_api import sync_playwright
import json
w=Path('/workspace/.cloud-setup/test/workspace.qxw');t=E.parse(str(w));n={'q':t.getroot().nsmap[None]};assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in t.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n))
checks=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height,touch in [(1680,1050,False),(390,844,True)]:
  context=browser.new_context(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch);page=context.new_page();page.goto('http://127.0.0.1:18773/operadores.html');page.wait_for_function('operatorConnected() && !vcRoot.inert');page.evaluate('setSelectedPage(3)')
  for name,value in [('ACENDER MOVES',255),('APAGAR MOVES',0),('ACENDER MOVES',255),('APAGAR MOVES',0)]:
   btn=page.get_by_role('button',name=name,exact=True)
   (btn.tap if touch else btn.click)()
   page.wait_for_function('v => [262,263,264,265,503].every(id => Number(state.widgets[id].input.value) === v)',arg=value,polling=100);checks.append(f'{width}px: {name}, cinco barras em {value}')
  context.close()
 browser.close()
Path(__file__).with_name('botoes-web.json').write_text(json.dumps({'success':True,'physicalOutput':False,'checks':checks},ensure_ascii=False,indent=2)+'\n');print('Oito ações de luz, desktop/celular, passaram')
