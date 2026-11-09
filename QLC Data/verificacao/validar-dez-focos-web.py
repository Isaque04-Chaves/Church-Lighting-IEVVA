"""Dez focos na interface web; requer cópia somente Loopback e teste sequencial."""
from argparse import ArgumentParser
from pathlib import Path
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright
p=ArgumentParser(description=__doc__)
p.add_argument('--workspace',required=True,type=Path)
p.add_argument('--porta',type=int,default=18780)
p.add_argument('--saida',required=True,type=Path)
a=p.parse_args();t=E.parse(str(a.workspace));n={'q':t.getroot().nsmap[None]}
connections=t.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n)
assert connections and all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in connections)
report={'physicalOutput':False,'checks':[],'success':False}
expected=['MINISTRO','IGREJA','MUSICOS','PULPITO','LATERAIS CRUZADAS','LATERAIS','TETO','FRENTE DO ALTAR','CENTRALIZAR OS QUATRO','FUNDO DA IGREJA']
a.saida.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1680,'height':1050});errors=[];saved=None
 page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  page.goto(f'http://127.0.0.1:{a.porta}/operadores.html');page.wait_for_function('operatorCompatible&&!vcRoot.inert')
  page.evaluate('window.testCommands=[]; const send=state.socket.send.bind(state.socket);state.socket.send=(s)=>{testCommands.push(s);send(s)}')
  page.get_by_role('button',name='Acesso técnico',exact=True).click();page.get_by_label('PIN de quatro dígitos').fill('4826');page.get_by_role('button',name='Entrar',exact=True).click()
  page.locator('.page-tab').nth(4).click();page.get_by_role('tab',name='EDITAR POSIÇÕES',exact=True).click()
  form=page.locator('.move-scene-editor:visible');select=form.locator('select')
  assert select.locator('option').all_text_contents()==expected
  saved=page.evaluate('Array.from({length:16},(_,i)=>state.widgets[864+i].data.value)')
  for scene in range(10):
   select.select_option(str(scene))
   for axis in range(8):
    input=form.locator('input').nth(axis);id=800+scene*8+axis
    value=int(t.xpath('//q:VirtualConsole//*[@ID=$id and @Caption]/q:Level/@Value',namespaces=n,id=str(id))[0])
    assert input.get_attribute('data-widget-id')==str(id)
    assert int(input.input_value())==value
  report['checks'].append('Dez nomes corretos e80 campos vinculados às memórias do projeto, incluindo seletor nativo de dez páginas')
  assert t.xpath('//q:Frame[@ID="720"]/q:Multipage/@PagesNum',namespaces=n)==['10']
  assert t.xpath('//q:Frame[@ID="720"]/q:Shortcut/@Name',namespaces=n)==[f'{i+1} {name}' for i,name in enumerate(expected)]
  for scene in [8,9]:
   select.select_option(str(scene));values=[20+scene,80,40,60,60,40,80,20]
   for axis,value in enumerate(values):form.locator('input').nth(axis).fill(str(value))
   form.get_by_role('button',name='ATUALIZAR POSIÇÕES').click()
   page.wait_for_function('([base,values])=>values.every((v,i)=>state.widgets[base+i].data.value===v)',arg=[800+scene*8,values])
   page.locator('.page-tab').nth(3).click();page.get_by_role('button',name=expected[scene],exact=True).click()
   assert f'QLC+API|setFunctionStatus|{874+scene-8}|1' in page.evaluate('testCommands')
   page.wait_for_timeout(800)
   page.locator('.page-tab').nth(4).click()
   page.get_by_role('tab',name='EDITAR POSIÇÕES',exact=True).click()
  report['checks'].append('Edição real das duas cenas novas, atualização das memórias e chamada pelos botões corretos')
  for width,height in [(390,664),(844,390),(1920,1080)]:
   page.set_viewport_size({'width':width,'height':height});page.locator('.page-tab').nth(3).click()
   buttons=page.locator('.operator-move-scene-buttons .vc-button:visible');assert buttons.count()==10
   assert page.evaluate('document.documentElement.scrollWidth')<=width
   page.screenshot(path=str(a.saida/f'movimentos-{width}.png'),full_page=True)
  report['checks'].append('Dez botões visíveis nos layouts vertical, horizontal e desktop, sem transbordamento horizontal')
  assert not errors,errors;report['success']=True
 finally:
  if saved:
   page.evaluate('(values)=>values.forEach((v,i)=>state.socket.send(`${864+i}|${v}`))',saved);page.wait_for_timeout(350)
  browser.close();(a.saida/'web.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
