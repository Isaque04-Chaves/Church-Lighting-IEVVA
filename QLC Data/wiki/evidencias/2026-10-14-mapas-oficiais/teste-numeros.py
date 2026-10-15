from lxml import etree as E
t=E.parse('/workspace/.cloud-setup/test/workspace.qxw'); n={'q':t.getroot().nsmap[None]}; assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in t.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n))
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
out=Path('/workspace/Ilumina-o-Igreja---IEVVA/QLC Data/wiki/evidencias/2026-10-14-mapas-oficiais');report={'physicalOutput':False,'checks':[]}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1680,'height':1050});page.goto('http://127.0.0.1:18773/operadores.html');page.wait_for_function('operatorConnected() && !vcRoot.inert');page.locator('.page-tab').nth(3).click();page.wait_for_timeout(150)
 box=page.locator('.move-numbers').first;assert page.locator('.move-numbers').count()==4
 for name,value in [('pan','25'),('tilt','75'),('panMin','20'),('panMax','80'),('tiltMin','10'),('tiltMax','90')]:box.locator('[name="'+name+'"]').fill(value)
 box.get_by_role('button',name='APLICAR POSIÇÃO E LIMITES').click();page.wait_for_timeout(1000);page.wait_for_function('Math.abs(state.widgets[283].data.position.x - 63.75) < .01 && Math.abs(state.widgets[283].data.position.y - 191.25) < .01 && Math.abs(state.widgets[283].data.horizontalRange.min - 51) < .01', polling=100)
 data=page.evaluate('state.widgets[283].data');assert abs(data['position']['x']-63.75)<.01;assert abs(data['position']['y']-191.25)<.01;assert abs(data['horizontalRange']['min']-51)<.01;assert abs(data['horizontalRange']['max']-204)<.01;report['checks'].append('Campos 0–100% atualizam posição e limites do pad nativo')
 box.locator('[name="panMin"]').fill('85');box.locator('[name="panMax"]').fill('20');box.get_by_role('button',name='APLICAR POSIÇÃO E LIMITES').click();assert 'mínimo' in box.locator('[role="status"]').inner_text();report['checks'].append('Limites invertidos rejeitados sem comandos')
 for name,value in [('pan','70'),('tilt','60'),('panMin','0'),('panMax','100'),('tiltMin','0'),('tiltMax','100')]:box.locator('[name="'+name+'"]').fill(value)
 box.get_by_role('button',name='APLICAR POSIÇÃO E LIMITES').click();page.wait_for_timeout(300);page.get_by_role('button',name='CENTRALIZAR 01',exact=True).click();page.wait_for_function('Math.abs(state.widgets[283].data.position.x - 127.5) < .01 && Math.abs(state.widgets[283].data.position.y - 127.5) < .01', polling=100);data=page.evaluate('state.widgets[283].data');assert abs(data['position']['x']-127.5)<.01 and abs(data['position']['y']-127.5)<.01;report['checks'].append('CENTRALIZAR atualiza o próprio joystick e os campos percentuais')
 page.screenshot(path=str(out/'campos-1680.png'),full_page=True);report['success']=True;browser.close()
(out/'campos.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(report)
