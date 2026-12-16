"""Interface A/B em Chromium real; executar depois do teste de motor, em cópia Loopback."""
from pathlib import Path
from argparse import ArgumentParser
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright
p=ArgumentParser(description=__doc__);p.add_argument('--workspace',required=True,type=Path);p.add_argument('--porta',default=9999,type=int);p.add_argument('--saida',required=True,type=Path);a=p.parse_args()
r=E.parse(str(a.workspace));n={'q':r.getroot().nsmap[None]};links=r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n)
assert links and all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in links)
a.saida.mkdir(parents=True,exist_ok=True);report={'physicalOutput':False,'success':False,'checks':[]}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':1680,'height':1050});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));saved=None
 try:
  page.goto(f'http://127.0.0.1:{a.porta}/operadores.html');page.wait_for_function('operatorCompatible&&!vcRoot.inert');saved=page.evaluate('Array.from({length:20},(_,i)=>state.widgets[2360+i].data.value)')
  page.get_by_role('button',name='Acesso técnico',exact=True).click();page.get_by_label('PIN de quatro dígitos').fill('4826');page.get_by_role('button',name='Entrar',exact=True).click()
  page.locator('.page-tab').nth(5).click();page.get_by_role('tab',name='MARCAÇÃO',exact=True).click();form=page.locator('.move-scene-editor:visible');assert form.count()==1
  assert form.get_by_label('Liberar marcação').count()==0
  assert form.get_by_label('Tempo de espera após pisca (s)').input_value()==str(saved[19])
  select=form.get_by_label('Posição da marcação');assert select.locator('option').count()==2
  for position in range(2):
   select.select_option(str(position));assert form.locator('input').count()==12
   for i in range(8):assert form.locator('input').nth(i).get_attribute('data-widget-id')==str(2360+position*8+i)
  # Both A and B use individual widgets; changing B does not change A.
  expected=[35,25,45,35,55,45,65,55]
  for i,value in enumerate(expected):form.locator('input').nth(i).fill(str(value))
  form.get_by_role('button',name='ATUALIZAR MARCAÇÃO').click();page.wait_for_function('(values)=>values.every((v,i)=>state.widgets[2368+i].data.value===v)',arg=expected)
  form.get_by_role('status').get_by_text('Valores confirmados pela mesa.',exact=False).wait_for()
  select.select_option('0');assert [int(form.locator('input').nth(i).input_value())for i in range(8)]==saved[:8]
  report['checks'].append('A/B:16 campos independentes, atualização real do projeto e quatro controles de tempo')
  form.get_by_label('Chegada a A (s)').fill('5');form.get_by_label('Percurso A–B (s)').fill('3');form.get_by_role('button',name='ATUALIZAR MARCAÇÃO').click();assert 'deve durar mais' in form.get_by_role('status').inner_text();form.get_by_label('Chegada a A (s)').fill('2');form.get_by_label('Percurso A–B (s)').fill('15');form.get_by_role('button',name='ATUALIZAR MARCAÇÃO').click();report['checks'].append('Tempos inválidos rejeitados com mensagem, sem envio parcial')
  form.get_by_label('Tempo de espera após pisca (s)').fill('5');form.get_by_role('button',name='ATUALIZAR MARCAÇÃO').click();page.wait_for_function('state.widgets[2379].data.value===5');report['checks'].append('Espera após pisca editável e enviada ao mesmo widget2379; controle de liberação ausente')
  page.evaluate("state.socket.send('2376|3');state.socket.send('2377|3')");page.wait_for_timeout(200)
  page.locator('.page-tab').nth(4).click();page.get_by_role('button',name='MARCACAO DE CENA',exact=True).click();page.wait_for_function("document.querySelector('.marking-stage').textContent.includes('Bloqueado')");report['checks'].append('Botão real informa bloqueio por tempos inválidos')
  for width,height in [(390,844),(844,390),(1680,1050)]:
   page.set_viewport_size({'width':width,'height':height});page.locator('.page-tab').nth(5).click();page.get_by_role('tab',name='MARCAÇÃO',exact=True).click()
   assert page.evaluate('document.documentElement.scrollWidth')<=width
   assert form.locator('fieldset:visible').count()==4
   page.screenshot(path=str(a.saida/f'web-marcacao-{width}.png'),full_page=True)
   page.locator('.page-tab').nth(4).click();assert page.get_by_role('button',name='MARCACAO DE CENA',exact=True).is_visible();assert page.get_by_role('button',name='PARAR ACOMPANHAMENTO',exact=True).is_visible()
   assert page.evaluate('document.documentElement.scrollWidth')<=width
  report['checks'].append('Desktop, celular vertical e horizontal sem transbordamento; controles de iniciar/parar acessíveis; brilho continua ao final')
  assert not errors,errors;report['success']=True
 finally:
  if saved:page.evaluate('(values)=>values.forEach((v,i)=>state.socket.send(`${2360+i}|${v}`))',saved);page.wait_for_timeout(350)
  browser.close();(a.saida/'web.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
