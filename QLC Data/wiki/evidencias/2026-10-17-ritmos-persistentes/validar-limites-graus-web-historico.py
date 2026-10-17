"""Campos em graus na web local do desktop e no celular. Só cópia sem saída física."""
from argparse import ArgumentParser
from pathlib import Path
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright
p=ArgumentParser();p.add_argument('--workspace',type=Path,required=True);p.add_argument('--porta',type=int,required=True);p.add_argument('--saida',type=Path,required=True);a=p.parse_args()
r=E.parse(str(a.workspace));n={'q':r.getroot().nsmap[None]};assert all(x.get('Plugin')=='Loopback' and x.getparent().get('ID')=='2' for x in r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n))
result={'physicalOutput':False,'checks':[]}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':1680,'height':1050});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  page.goto(f'http://127.0.0.1:{a.porta}/operadores.html');page.wait_for_function('operatorCompatible && !vcRoot.inert');page.locator('.page-tab').filter(has_text='MOVIMENTO AVANÇADO').click()
  forms=page.locator('.move-degree-limits');assert forms.count()==4
  for i in range(4):assert forms.nth(i).locator('input').evaluate_all('(a)=>a.map(x=>Number(x.value))')==[-90,90,-100,0]
  assert page.locator('.vc-xypad:visible').count()==4
  assert page.locator('.xypad-range-top:visible,.xypad-range-left:visible').count()==0
  result['checks'].append('Desktop: quatro pads, 16 campos em graus com padrões -90/+90 e -100/0; sem barras de limites')
  for width,height in [(1680,1050),(390,844)]:
   page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(300);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');result['checks'].append(f'Layout {width}x{height} sem rolagem horizontal')
  page.set_viewport_size({'width':1680,'height':1050});form=forms.nth(0)
  for i,v in enumerate([-30,45,-60,-10]):form.locator('input').nth(i).fill(str(v))
  form.get_by_role('button',name='APLICAR LIMITES').click();page.wait_for_timeout(700)
  expected=[150,0,225,0,120,0,170,0]
  page.wait_for_function('(v)=>v.every((x,i)=>state.widgets[2004+i].data.value===x)',arg=expected)
  assert 'Salvar no QLC+' in form.locator('[role=status]').inner_text();result['checks'].append('Digitação -30/+45, -60/-10 gravada nos oito bytes de memória do MOVE 01')
  form.locator('input').nth(0).fill('60');form.get_by_role('button',name='APLICAR LIMITES').click();assert 'menor' in form.locator('[role=status]').inner_text();assert page.evaluate('state.widgets[2004].data.value')==150;result['checks'].append('Mínimo inválido rejeitado antes do envio')
  assert not errors,errors
  page.screenshot(path=str(a.saida.with_suffix('.png')),full_page=True);result['success']=True
 except Exception as e:result['success']=False;result['error']=repr(e);raise
 finally:a.saida.parent.mkdir(parents=True,exist_ok=True);a.saida.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');browser.close()
