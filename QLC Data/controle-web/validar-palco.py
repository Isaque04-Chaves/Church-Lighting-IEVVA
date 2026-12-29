"""Captura a matriz da Web 2.0 em uma cópia Loopback isolada."""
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
a.saida.mkdir(parents=True,exist_ok=True)
path=a.saida
pin=re.search(r"technicianPIN\s*=\s*'(\d+)'",Path(__file__).with_name('perfis-acesso.js').read_text())[1]
errors=[]
def tab(i):
 p.locator('.page-tab').nth(i).click(timeout=3000)
 p.wait_for_timeout(280)

def unlock():
 p.locator('#profileAccess').click()
 p.locator('#profilePIN').fill(pin)
 p.locator('#profilePIN').press('Enter')
 p.wait_for_function('document.body.dataset.operatorProfile==="technician"')
def check(label):
 p.wait_for_timeout(80)
 data=p.evaluate("""()=>{
 const r=e=>e.getBoundingClientRect();
 let issues=[];
 for(const el of document.querySelectorAll('button,.vc-button,select,summary,.operator-scene,.vc-slider,.panel-switch,.operator-page,.mix,.live-accents,.resonance-card,.resonance-tempo,.floor,.topbar,.operator-moves')){
 const b=r(el);if(!b.width||!b.height)continue;
 if(b.left< -1||b.right>innerWidth+1||el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+3 &&el.matches('button,.vc-button'))issues.push([el.dataset.id||el.className||el.tagName,Math.round(b.left),Math.round(b.right),el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
 }
 for(const row of document.querySelectorAll('.resonance-buttons,.operator-scenes,.live-accents,.panel-switch,.hall,#pagesBar,.operator-move-scene-buttons,.resonance-sliders,.live-tools')){
 const boxes=[...row.children].filter(e=>r(e).width&&e.tagName!=='svg').map(r);
 if(!boxes.length)continue;
 for(const [i,a] of boxes.entries())for(const b of boxes.slice(i+1))if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)issues.push(['overlap',row.className]);
 }
 return [document.documentElement.scrollWidth-innerWidth,issues]
}""")
 results.append([label,*data])
 p.screenshot(path=str(path/(label+'.png')),full_page=True)

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':1024,'height':768},has_touch=True)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(f'http://127.0.0.1:{a.porta}/operadores.html')
 p.wait_for_function('operatorCompatible && !vcRoot.inert',timeout=6500)
 results=[]
 for theme in ['pulse','piano','white-piano']:
  p.evaluate("v=>{let s=document.querySelector('#look');s.value=v;s.dispatchEvent(new Event('change'))}",theme)
  for width,height in [(320,640),(390,844),(844,390),(1024,768),(1280,800),(1920,1080)]:
   p.set_viewport_size({'width':width,'height':height})
   name=f'{theme}-{width}-'
   for i in range(5):
    if i==4:unlock()
    tab(i);check(name+str(i))
    if i==1:
     p.locator('.paint summary').click();check(name+'mix');p.locator('.paint summary').click()
    if i==2:
     for sel,desc in [('.palette-label','palette'),('.cult-picker','cult'),('.smoke-drawer summary','smoke')]:
      p.locator(sel).click(timeout=2500);check(name+desc)
      if desc=='smoke':p.locator(sel).click()
      else:p.keyboard.press('Escape')
    if i==4:p.locator('#profileAccess').click()
   (path/'geometria.json').write_text(json.dumps(results))
 print(len(results),'checks')
 b.close()
 failures=[row for row in results if row[1] or row[2]]
 assert len(results)==162 and not failures and not errors,(failures,errors)
