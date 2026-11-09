"""Navegação direta nas cinco janelas; somente cópia Loopback sem saída física."""
from argparse import ArgumentParser
from pathlib import Path
import json
from lxml import etree as E
from playwright.sync_api import sync_playwright
p=ArgumentParser(description=__doc__);p.add_argument('--workspace',required=True,type=Path);p.add_argument('--porta',type=int,default=18780);p.add_argument('--saida',required=True,type=Path);a=p.parse_args()
t=E.parse(str(a.workspace));n={'q':t.getroot().nsmap[None]};connections=t.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n)
assert connections and all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in connections)
a.saida.mkdir(parents=True,exist_ok=True);report={'physicalOutput':False,'checks':[],'errors':[],'success':False}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 try:
  for agent,ua in [('Samsung Internet','Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Safari/537.36'),('Safari','Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')]:
   page=browser.new_page(user_agent=ua,has_touch=True,viewport={'width':800,'height':1280});page.on('pageerror',lambda e:report['errors'].append(str(e)))
   page.goto(f'http://127.0.0.1:{a.porta}/operadores.html');page.wait_for_function('operatorCompatible&&!vcRoot.inert')
   page.get_by_role('button',name='Acesso técnico',exact=True).click();page.get_by_label('PIN de quatro dígitos').fill('4826');page.get_by_role('button',name='Entrar',exact=True).click()
   for width,height in [(390,664),(800,1280),(1280,800),(1200,800),(1920,1080)]:
    page.set_viewport_size({'width':width,'height':height})
    # Reproduzir também a classe automática que acionava o dropdown nativo.
    page.evaluate('pagesWrap.classList.add("is-compact")')
    assert not page.locator('#pagesSelect').is_visible()
    assert page.locator('#pagesBar .page-tab:visible').count()==5
    for index in range(5):
     page.locator('#pagesBar .page-tab').nth(index).click();page.wait_for_function('(i)=>state.selectedPage===i',arg=index)
     boxes=page.locator('#pagesBar .page-tab').evaluate_all('(els)=>els.map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,width:r.width}})')
     assert max(b['top'] for b in boxes)-min(b['top'] for b in boxes)<2
     assert all(b['left']>=0 and b['right']<=width+1 and b['width']>0 for b in boxes)
     assert page.evaluate('document.documentElement.scrollWidth')<=width
    report['checks'].append({'agent':agent,'width':width,'height':height,'tabs':5,'dropdown':False})
    if agent=='Samsung Internet' and width in [800,1280]:
     page.locator('#pagesBar .page-tab').nth(3).click();page.screenshot(path=str(a.saida/f'samsung-{width}.png'),full_page=True)
   page.close()
  assert not report['errors'];report['success']=True
 finally:
  browser.close();(a.saida/'abas.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
