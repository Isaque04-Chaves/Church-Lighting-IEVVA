"""Inspeciona molduras, alinhamento e cortes de texto sem acionar aparelhos."""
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
a.saida.mkdir(parents=True,exist_ok=True);report={'physicalOutput':False,'checks':[],'errors':[]}
scan='''()=>{const root=document.querySelector(`.operator-page[data-page-index="${state.selectedPage}"]`);const issues=[];
for(const el of root.querySelectorAll('.vc-frame,.vc-frame-content,form,fieldset')){
 if(!el.checkVisibility())continue;const parent=el.parentElement;if(!parent.checkVisibility())continue;
 const r=el.getBoundingClientRect(),p=parent.getBoundingClientRect();
 if(r.right>p.right+2||r.left<p.left-2)issues.push({kind:'frame',id:el.dataset.id,cls:el.className,width:r.width,parentWidth:p.width});
}
for(const el of root.querySelectorAll('.vc-button'))if(el.checkVisibility()&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))issues.push({kind:'text',id:el.dataset.id,text:el.textContent});
return {page:root.dataset.console,issues,scrollWidth:document.documentElement.scrollWidth};}'''
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 try:
  p=browser.new_page(viewport={'width':390,'height':664},has_touch=True,is_mobile=True)
  p.on('pageerror',lambda e:report['errors'].append(str(e)))
  p.goto(f'http://127.0.0.1:{a.porta}/operadores.html');p.wait_for_function('operatorCompatible&&!vcRoot.inert');p.evaluate('document.fonts.ready')
  pin=re.search(r"technicianPIN\s*=\s*'(\d+)'",Path(__file__).with_name('perfis-acesso.js').read_text())[1]
  p.locator('#profileAccess').click()
  p.locator('#profilePIN').fill(pin)
  p.locator('#profilePIN').press('Enter')
  p.wait_for_function('document.body.dataset.operatorProfile === "technician"')
  for w,h in [(360,600),(390,664),(390,844),(667,300),(780,300),(844,390),(768,1024),(1024,768),(1920,1080)]:
   p.set_viewport_size({'width':w,'height':h})
   for i in range(5):
    if p.locator('#pagesSelect').is_visible():p.locator('#pagesSelect').select_option(str(i))
    else:p.locator('.page-tab').nth(i).click()
    p.wait_for_function('(i)=>state.selectedPage===i',arg=i);p.wait_for_timeout(60)
    result=p.evaluate(scan);assert result['scrollWidth']<=w,(w,h,result)
    assert not result['issues'],(w,h,result)
    report['checks'].append({'width':w,'height':h,**result})
    if i==4:
     for tab in p.locator('.operator-move-tabs button').all():
      tab.evaluate('(el)=>el.scrollIntoView({block:"center",behavior:"instant"})');p.wait_for_timeout(100);tab.click();p.wait_for_timeout(60);r=p.evaluate(scan);assert not r['issues'],(w,h,r)
      report['checks'].append({'width':w,'height':h,'localTab':tab.inner_text(),**r})
    if (w,h) in [(390,664),(844,390),(1920,1080)]:
     p.evaluate('window.scrollTo(0,0)');p.screenshot(path=str(a.saida/f'{w}-{i}.png'),full_page=True)
  assert not report['errors'];report['success']=True
 finally:
  browser.close();(a.saida/'alinhamento.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(f"{len(report['checks'])} inspeções de molduras e textos aprovadas.")
