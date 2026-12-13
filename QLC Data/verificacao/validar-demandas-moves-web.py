"""Ensaio web no motor QLC+, apenas em cópia sem saída física."""
from pathlib import Path
from argparse import ArgumentParser
from lxml import etree as E
from playwright.sync_api import sync_playwright
import json
p=ArgumentParser();p.add_argument('--workspace',required=True,type=Path);p.add_argument('--porta',default=9999,type=int);p.add_argument('--saida',required=True,type=Path);a=p.parse_args()
r=E.parse(str(a.workspace));n={'q':r.getroot().nsmap[None]};assert all(x.get('Plugin')=='Loopback'for x in r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n));a.saida.mkdir(parents=True,exist_ok=True)
report={'success':False,'physicalOutput':False,'checks':[]}
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);pages=[b.new_page(viewport={'width':393,'height':852})for _ in range(2)];errors=[]
 for page in pages:
  page.on('pageerror',lambda e:errors.append(str(e)));page.goto(f'http://127.0.0.1:{a.porta}/operadores.html');page.wait_for_function('operatorCompatible&&!vcRoot.inert')
 x,y=pages
 def run(fn):x.evaluate('(fn)=>sendMessage(`QLC+API|setFunctionStatus|${fn}|1`)',fn)
 def selected(page,id,yes=True):page.wait_for_function('(x)=>state.widgets[x[0]]?.el.classList.contains("operator-selected")===x[1]',arg=[id,yes],timeout=10000)
 def unlock():
  x.get_by_role('button',name='Acesso técnico',exact=True).click();x.get_by_label('PIN de quatro dígitos').fill('4826');x.get_by_role('button',name='Entrar',exact=True).click();x.locator('.page-tab').nth(5).click()
 saved=None
 try:
  x.locator('.page-tab').nth(4).click();selected(x,2124)
  assert not x.locator('[data-id="616"],[data-id="617"],[data-id="618"],[data-id="619"]').count()
  assert x.locator('[data-id="908"]').bounding_box()['y']<x.locator('[data-id="900"]').bounding_box()['y']
  report['checks'].append('Uniforme indicado; sem seletor de fade; centralizar acima dos focos')
  for fn,id,previous in [(192,9,None),(200,58,None),(202,60,58),(208,218,None),(210,220,218),(212,238,None),(813,525,238),(221,50,None),(335,33,None),(377,512,33),(629,479,None)]:
   print("Seleção",fn,id,flush=True);run(fn)
   for page in pages:selected(page,id)
   if previous:
    for page in pages:selected(page,previous,False)
  report['checks'].append('Cenas, cores, temperaturas, ritmos gerais/locais e bordas: seleção compartilhada entre dois clientes')
  y.reload();y.wait_for_function('operatorCompatible&&!vcRoot.inert');selected(y,479);selected(y,525)
  report['checks'].append('Seleções recuperadas após recarregar, sem painel de estado')
  previous=None
  for id in range(2720,2724):
   x.locator(f'[data-id="{id}"]').click()
   for page in pages:
    selected(page,id)
    if previous:selected(page,previous,False)
   previous=id
  for id in (2725,2726,2124):
   x.locator(f'[data-id="{id}"]').click()
   for page in pages:selected(page,id)
  x.locator('[data-id="2724"]').click()
  for page in pages:selected(page,2723,False)
  x.locator('[data-id="2720"]').click();selected(x,2720)
  x.locator('[data-id="2720"]').click();selected(x,2720,False)
  report['checks'].append('Coreografias exclusivas, óptica em pares e parada em dois clientes')
  run(891);selected(x,910);selected(y,910);x.wait_for_timeout(1100)
  x.locator('[data-id="911"]').click();selected(x,911);selected(y,911)
  seen=set()
  for _ in range(35):
   seen.add(x.evaluate('operatorObservedFocus'));x.wait_for_timeout(150)
  assert len(seen)>=2,seen
  x.locator('[data-id="911"]').click();selected(x,911,False);x.wait_for_timeout(900);mode=x.evaluate('operatorObservedFocus');x.wait_for_timeout(1800);assert mode==x.evaluate('operatorObservedFocus')
  run(891);selected(x,910);x.locator('[data-id="911"]').click();selected(x,911);run(377);selected(x,911,False)
  report['checks'].append('Aleatório avança, desliga ao clicar novamente e respeita Parar Efeitos')
  unlock();x.get_by_role('tab',name='EDITAR POSIÇÕES',exact=True).click();form=x.locator('.move-scene-editor:visible');assert form.locator('select option').count()==11;form.locator('select').select_option('10');fields=form.locator('input[data-widget-id]');assert fields.count()==8
  saved=x.evaluate('Array.from({length:8},(_,i)=>Number(state.widgets[880+i].data.value))');new=(saved[0]+1)%101;form.locator('[data-widget-id="880"]').fill(str(new));form.locator('button[type=submit]').click();x.wait_for_function('(v)=>Number(state.widgets[880].data.value)===v',arg=new)
  report['checks'].append('Corredor Central possui oito campos independentes e aceita edição no motor')
  x.screenshot(path=str(a.saida/'corredor-editor-mobile.png'),full_page=True)
  for width,height in [(320,740),(393,852),(844,390),(1280,800),(1920,1080)]:
   x.set_viewport_size({'width':width,'height':height})
   for index in range(6):
    x.locator('.page-tab').nth(index).click();assert x.evaluate('document.documentElement.scrollWidth')<=width,(width,index)
  x.locator('.page-tab').nth(4).click();x.screenshot(path=str(a.saida/'movimentos-web-desktop.png'),full_page=True);x.set_viewport_size({'width':393,'height':852});x.screenshot(path=str(a.saida/'movimentos-web-mobile.png'),full_page=True)
  report['checks'].append('Seis páginas em cinco dimensões sem excesso horizontal')
  assert not errors,errors;report['success']=True
 finally:
  x.evaluate("sendMessage('QLC+API|setFunctionStatus|890|0')")
  if saved is not None:
   for i,v in enumerate(saved):x.evaluate('(p)=>sendMessage(`${p[0]}|${p[1]}`)',[880+i,v])
  b.close();(a.saida/'resultado.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
