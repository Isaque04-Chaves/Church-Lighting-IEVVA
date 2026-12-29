"""Valida a apresentação contínua, com rolagem vertical permitida e sem paginação mobile."""
from argparse import ArgumentParser
from pathlib import Path
import json
import re
from lxml import etree as E
from playwright.sync_api import sync_playwright
parser=ArgumentParser(description=__doc__)
parser.add_argument('--workspace',required=True,type=Path)
parser.add_argument('--porta',type=int,default=18779)
parser.add_argument('--saida',required=True,type=Path)
a=parser.parse_args();tree=E.parse(str(a.workspace));ns={'q':tree.getroot().nsmap[None]}
assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in tree.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=ns))
a.saida.mkdir(parents=True,exist_ok=True);r={'physicalOutput':False,'layouts':[],'errors':[]}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 try:
  p=b.new_page(viewport={'width':390,'height':664},has_touch=True,is_mobile=True)
  p.on('pageerror',lambda e:r['errors'].append(str(e)))
  p.goto(f'http://127.0.0.1:{a.porta}/operadores.html');p.evaluate("""document.fonts.load('400 12px \"Inter\"')""");p.wait_for_function('operatorCompatible && !vcRoot.inert')
  pin=re.search(r"technicianPIN\s*=\s*'(\d+)'",Path(__file__).with_name('perfis-acesso.js').read_text())[1]
  p.locator('#profileAccess').click()
  p.locator('#profilePIN').fill(pin)
  p.locator('#profilePIN').press('Enter')
  p.wait_for_function('document.body.dataset.operatorProfile === "technician"')
  for w,h in [(360,600),(390,664),(390,844),(667,300),(780,300),(844,390),(768,1024),(1024,768),(1920,1080)]:
   p.set_viewport_size({'width':w,'height':h})
   for i in range(5):
    p.locator('.page-tab').nth(i).tap();p.wait_for_function('(i)=>state.selectedPage===i',arg=i);p.wait_for_timeout(100)
    assert p.locator('.mobile-deck,.mobile-panel-nav,.mobile-form-nav').count()==0
    assert p.locator('.move-degree-limits').count()==0
    if i==4:assert p.locator('.move-numbers').count()==4
    assert p.get_by_role('button',name='APLICAR LIMITES',exact=True).count()==0
    m=p.evaluate('''()=>{const root=document.querySelector(`.operator-page[data-page-index="${state.selectedPage}"]`);const buttons=[...root.querySelectorAll('.vc-button')].filter(x=>x.checkVisibility());return {page:root.dataset.console,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,buttons:buttons.length,minWidth:Math.min(...buttons.map(x=>x.getBoundingClientRect().width)),minHeight:Math.min(...buttons.map(x=>x.getBoundingClientRect().height)),lastButton:Math.max(...buttons.map(x=>x.getBoundingClientRect().bottom))}}''')
    assert m['scrollWidth']<=w,(w,h,m)
    assert m['minWidth']>=44 and m['minHeight']>=44,(w,h,m)
    if i==3:assert p.locator('.operator-move-scene-buttons .vc-button:visible').count()==10 and p.locator('[data-id="908"]:visible').count()==1
    # Scrolling reaches every enabled button rather than clipping off-screen content.
    root=p.locator('.operator-page').nth(i)
    for button in root.locator('.vc-button').all():
     if button.is_visible():
      button.evaluate('(el)=>el.scrollIntoView({block:"center",behavior:"instant"})');p.wait_for_timeout(30);box=button.bounding_box();assert box['y']+box['height']<=h+1,(w,h,m,box)
    if i==4 and w==390:assert m['scrollHeight']>h,m
    p.evaluate('window.scrollTo(0,0)');r['layouts'].append({'width':w,'height':h,**m})
    if w==390 and h==664:p.screenshot(path=str(a.saida/f'{i}-vertical.png'))
    if w==844:p.screenshot(path=str(a.saida/f'{i}-horizontal.png'))
  assert not r['errors'];r['success']=True
 finally:
  b.close();(a.saida/'layout-continuo.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
print(f"{len(r['layouts'])} layouts aprovados: controles juntos e acessíveis por rolagem vertical, sem paginação.")
