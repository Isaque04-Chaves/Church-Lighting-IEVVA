"""Confere limites compartilhados entre mesa e web, somente em cópia sem saída física."""
from argparse import ArgumentParser
from pathlib import Path
from hashlib import sha256
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright
p=ArgumentParser(description=__doc__)
p.add_argument('--workspace',required=True,type=Path);p.add_argument('--porta',required=True,type=int);p.add_argument('--saida',required=True,type=Path)
a=p.parse_args();t=E.parse(str(a.workspace));n={'q':t.getroot().nsmap[None]}
assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in t.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n))
report={'physicalOutput':False,'engine':'QLC+ 5.2.2','browser':'Chromium','testSHA256':sha256(a.workspace.read_bytes()).hexdigest(),'checks':[]}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1680,'height':1050});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  page.goto(f'http://127.0.0.1:{a.porta}/operadores.html');page.wait_for_function('operatorCompatible && !vcRoot.inert')
  page.locator('.page-tab').nth(3).click();page.wait_for_timeout(300)
  boxes=page.locator('.move-numbers');assert boxes.count()==4
  for i in range(4):
   for name,value in zip(['panMin','panMax','tiltMin','tiltMax'],['40','60','20','50']):assert boxes.nth(i).locator('[name='+name+']').input_value()==value
  report['checks'].append('Quatro formulários iniciam com Pan 40–60% e Tilt 20–50%')
  page.evaluate("state.socket.send('600|45')")
  page.wait_for_function('document.querySelector(".move-numbers [name=panMin]").value === "45"')
  assert abs(page.evaluate('state.widgets[283].data.horizontalRange.min')-114.75)<0.001
  report['checks'].append('Alteração no controle nativo aparece no campo e na janela do pad web')
  box=boxes.first
  for name,value in [('panMin','42'),('panMax','58'),('tiltMin','32'),('tiltMax','48'),('pan','50'),('tilt','40')]:box.locator('[name='+name+']').fill(value)
  box.get_by_role('button').click();box.get_by_role('button').blur()
  page.wait_for_function('[42,58,32,48].every((v,i)=>state.widgets[600+i].data.value===v)')
  report['checks'].append('APLICAR da web atualiza os quatro controles percentuais nativos')
  page.evaluate('''() => { const input=state.widgets[283].rangeInputs.rangeTopMin;input.value=102;input.dispatchEvent(new Event('input',{bubbles:true})); }''')
  page.wait_for_function('state.widgets[600].data.value===40')
  data=page.evaluate("async()=>await(await fetch('/vc.json')).json()")
  def find(o,id):
   if isinstance(o,dict):
    if o.get('id')==id:return o
    for v in o.values():
     r=find(v,id)
     if r is not None:return r
   elif isinstance(o,list):
    for v in o:
     r=find(v,id)
     if r is not None:return r
  assert find(data,283)['horizontalRange']=={'min':0,'max':255}
  assert find(data,600)['value']==40
  report['checks'].append('Alça do pad web altera o mesmo limite nativo, sem deixar janela antiga restringindo a mesa')
  page.evaluate("state.socket.send('500|PAGE|1')");page.wait_for_timeout(200);page.reload();page.wait_for_function('operatorCompatible && !vcRoot.inert')
  page.locator('.page-tab').nth(3).click();page.wait_for_timeout(300)
  assert page.locator('.operator-move-adjustments .vc-slider:visible').count()==9
  assert page.locator('.move-numbers').count()==4
  data=page.evaluate("async()=>await(await fetch('/vc.json')).json()")
  assert find(data,500)['currentPage']==1
  report['checks'].append('Abrir a web com LIMITES selecionado na mesa preserva a página desktop e exibe os nove efeitos web')
  assert not errors,errors;report['success']=True
 finally:
  page.evaluate("for(let i=0;i<16;i++) state.socket.send(`${600+i}|${[40,60,20,50][i%4]}`);state.socket.send('500|PAGE|0')")
  page.wait_for_timeout(300);browser.close()
a.saida.parent.mkdir(parents=True,exist_ok=True);a.saida.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False))
