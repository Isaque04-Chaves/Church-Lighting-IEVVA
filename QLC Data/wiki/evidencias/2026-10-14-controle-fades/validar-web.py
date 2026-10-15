from pathlib import Path
from lxml import etree as E
from playwright.sync_api import sync_playwright
import json
workspace=Path('/workspace/.cloud-setup/test/workspace.qxw');t=E.parse(str(workspace));n={'q':t.getroot().nsmap[None]};assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in t.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n))
checks=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':1680,'height':1050});page.goto('http://127.0.0.1:18773/operadores.html');page.wait_for_function('operatorConnected() && !vcRoot.inert');page.locator('.page-tab').nth(0).click()
 for name,time in [('FADE RAPIDO / 0,8s',800),('FADE PADRAO / 1,6s',1600),('FADE LENTO / 3,2s',3200),('FADE PADRAO / 1,6s',1600)]:
  page.get_by_role('button',name=name,exact=True).click()
  page.wait_for_function('''async ms=>{const data=await(await fetch('/vc.json')).json();function find(o){if(!o||typeof o!=='object')return null;if(o.id===616)return o;for(const v of Object.values(o)){const f=find(v);if(f)return f;}return null;}return find(data).currentTime===ms;}''',arg=time,polling=100);checks.append(name)
 browser.close()
Path(__file__).with_name('resultado-web.json').write_text(json.dumps({'success':True,'physicalOutput':False,'checks':checks},ensure_ascii=False,indent=2)+'\n');print('Quatro cliques reais no navegador passaram')
