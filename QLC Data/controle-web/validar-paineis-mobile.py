"""Confere acesso sem rolagem a todos os painéis mobile, em cópia sem saída física."""
from argparse import ArgumentParser
from pathlib import Path
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright
p=ArgumentParser(description=__doc__)
p.add_argument('--workspace',required=True,type=Path)
p.add_argument('--porta',type=int,default=18779)
p.add_argument('--saida',required=True,type=Path)
a=p.parse_args();tree=E.parse(str(a.workspace));ns={'q':tree.getroot().nsmap[None]}
assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in tree.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=ns))
a.saida.mkdir(exist_ok=True,parents=True);report={'physicalOutput':False,'panels':[],'errors':[]}
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 try:
  page=b.new_page(viewport={'width':390,'height':664},has_touch=True,is_mobile=True)
  page.on('pageerror',lambda e:report['errors'].append(str(e)))
  page.goto(f'http://127.0.0.1:{a.porta}/operadores.html');page.wait_for_function('operatorCompatible && !vcRoot.inert')
  assert page.locator('.page-tab').count()==5
  for width,height in [(360,600),(390,664),(390,844),(667,300),(780,300),(844,390)]:
   page.set_viewport_size({'width':width,'height':height})
   for i,name in enumerate(['CULTO','PAR LED','OUTRAS LUZES','MOVIMENTOS','MOVIMENTO AVANÇADO']):
    page.locator('.page-tab').nth(i).tap()
    current=page.locator('.operator-page').nth(i);select=current.locator('.mobile-panel-nav select')
    options=select.locator('option').evaluate_all('(nodes)=>nodes.map(x=>x.value)')
    for option in options:
     select.select_option(option)
     # Visit every form subpage without sending a fixture command.
     active=current.locator('.mobile-panel:not([hidden])')
     nested=active.locator('.mobile-form-nav select,.mobile-scene-navigation > select')
     choices=nested.locator('option').evaluate_all('(nodes)=>nodes.map(x=>x.value)') if nested.count() else [None]
     for choice in choices:
      if choice is not None:nested.select_option(choice)
      bad=page.evaluate('''()=>[...document.querySelectorAll('button,.vc-button,input,select,.vc-xypad')].filter(x=>x.checkVisibility()).filter(x=>{const r=x.getBoundingClientRect();return r.bottom>innerHeight+1||r.right>innerWidth+1||r.top<0||r.left<0}).map(x=>({text:x.textContent.slice(0,80),cls:x.className,rect:x.getBoundingClientRect().toJSON()}))''')
      assert not bad,(width,height,name,option,choice,bad)
     report['panels'].append({'width':width,'height':height,'page':name,'panel':option,'subpages':len(choices)})
    if width==390 and height==664:
     select.select_option('0');page.screenshot(path=str(a.saida/f'{i}-vertical.png'))
    if width==844:
     select.select_option('0');page.screenshot(path=str(a.saida/f'{i}-horizontal.png'))
  assert not report['errors'],report['errors'];report['success']=True
 finally:
  b.close();(a.saida/'paineis.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(f"{len(report['panels'])} painéis conferidos: botões e campos dentro da tela, sem rolagem.")
