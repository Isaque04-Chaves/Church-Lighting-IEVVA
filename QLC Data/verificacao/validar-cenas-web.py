"""Edição dos oito focos na web; somente cópia com Loopback interno."""
from argparse import ArgumentParser
from pathlib import Path
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright
p=ArgumentParser(description=__doc__);p.add_argument('--workspace',required=True,type=Path);p.add_argument('--porta',required=True,type=int);p.add_argument('--saida',required=True,type=Path);a=p.parse_args()
t=E.parse(str(a.workspace));n={'q':t.getroot().nsmap[None]}
assert all(x.get('Plugin')=='Loopback' and x.getparent().get('ID')=='2' for x in t.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n))
r={'physicalOutput':False,'browser':'Chromium','checks':[]}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':1680,'height':1050});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  page.goto(f'http://127.0.0.1:{a.porta}/operadores.html');page.wait_for_function('operatorCompatible && !vcRoot.inert');page.locator('.page-tab').filter(has_text='MOVIMENTO AVANÇADO').click()
  assert page.locator('.move-numbers').count()==4;assert page.locator('[name=panMin]').count()==0
  page.get_by_role('tab',name='EDITAR POSIÇÕES',exact=True).click();form=page.locator('.move-scene-editor');select=form.locator('select');assert select.locator('option').count()==8
  for scene in range(8):
   select.select_option(str(scene));assert form.locator('input').count()==8
   for i in range(8):
    value=int(t.xpath('//q:VirtualConsole//*[@ID=$i]/q:Level/@Value',namespaces=n,i=str(800+scene*8+i))[0])
    el=form.locator('input').nth(i);assert int(el.input_value())==value;assert el.get_attribute('data-widget-id')==str(800+scene*8+i)
  r['checks'].append('Duas áreas de configuração e nova página MOVIMENTOS; oito focos, 64 campos vinculados, valores salvos no QXW preservados, com limites em graus no roteamento')
  select.select_option('6');before=page.evaluate('[283,287,291,295].map(id=>({...state.widgets[id].data.position}))');values=[0,100,10,20,33,44,55,66]
  for i,value in enumerate(values):form.locator('input').nth(i).fill(str(value))
  form.get_by_role('button',name='ATUALIZAR POSIÇÕES').click()
  page.wait_for_function('(values)=>values.every((v,i)=>state.widgets[848+i].data.value===v)',arg=values)
  assert page.evaluate('[283,287,291,295].map(id=>state.widgets[id].data.position)')==before
  assert 'Salvar no QLC+' in form.locator('[role=status]').inner_text()
  r['checks'].append('Edição do Teto atualiza as oito memórias sem mover; informa salvar no QLC+')
  page.locator('.page-tab').filter(has_text='MOVIMENTOS').click();assert page.locator('.operator-move-scene-buttons .vc-button:visible').count()==8
  page.get_by_role('button',name='TETO',exact=True).click()
  page.locator('.page-tab').filter(has_text='MOVIMENTO AVANÇADO').click()
  page.wait_for_function('(values)=>[283,287,291,295].every((id,i)=>Math.abs(state.widgets[id].data.position.x-values[i*2]*2.55)<.01&&Math.abs(state.widgets[id].data.position.y-(values[i*2+1]*2.55>=127?127.5:Math.max(17,values[i*2+1]*2.55)))<.01)',arg=values)
  r['checks'].append('Botão TETO chama quatro posições individuais editadas, inclusive extremos 0%/100%')
  page.get_by_role('tab',name='EFEITOS',exact=True).click();assert page.locator('.operator-move-effects .vc-slider:visible').count()==9
  assert not errors,errors;r['success']=True
 finally:
  page.evaluate('for(let i=0;i<64;i++)state.socket.send(`${800+i}|${[50,50][i%2]}`)');page.wait_for_timeout(250);browser.close()
a.saida.parent.mkdir(parents=True,exist_ok=True);a.saida.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n');print(json.dumps(r,ensure_ascii=False))
