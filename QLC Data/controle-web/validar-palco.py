"""Captura a matriz da Web 2.5 em uma cópia Loopback isolada."""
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
a=parser.parse_args();tree=E.parse(str(a.workspace))
links=tree.xpath("//*[local-name()='InputOutputMap']//*[@Plugin]")
if len(links)!=2 or not all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in links):
 raise SystemExit('O teste exige somente o Loopback interno no universo 3.')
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
 const visible=e=>{
  const b=r(e);
  return b.width && b.height && !e.closest('details:not([open]) > :not(summary)');
 };
 let issues=[];
 for(const input of document.querySelectorAll('#profileAccess,#vcRoot input[type=range]')){
  if(!visible(input)||input.closest('[inert]'))continue;
  const b=r(input);
  if(Math.min(b.width,b.height)<44)issues.push(['alvo pequeno',input.getAttribute('aria-label'),b.width,b.height]);
 }
 for(const el of document.querySelectorAll('button,.vc-button,.page-tab,select,summary,.operator-scene,.vc-slider,.panel-switch,.operator-page,.mix,.wheel,.output-rack,.live-accents,.resonance-card,.resonance-tempo,.emblem,.topbar,.operator-moves')){
 if(!visible(el))continue;
 const b=r(el);
 if(b.left< -1||b.right>innerWidth+1||el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+3 &&el.matches('button,.vc-button'))issues.push([el.dataset.id||el.className||el.tagName,Math.round(b.left),Math.round(b.right),el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
 }
 for(const row of document.querySelectorAll('.resonance-buttons,.operator-scenes,.live-accents,.panel-switch,.resonance-tempo,#pagesBar,.operator-move-scene-buttons,.resonance-sliders,.live-tools,.live-aux,.front-lock,.mix,.components label,.mix-actions')){
 const boxes=[...row.children].filter(e=>visible(e)&&e.tagName!=='svg').map(r);
 if(!boxes.length)continue;
 for(const [i,a] of boxes.entries())for(const b of boxes.slice(i+1))if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)issues.push(['overlap',row.className]);
 }
 const lock=document.querySelector('.front-lock');
 if(lock && visible(lock)){
  const rail=r(lock.querySelector('i')),host=r(lock);
  if(rail.right>host.right-3 || rail.left<host.left || rail.bottom>host.bottom ||
    r(lock.querySelector('small')).bottom>host.bottom)issues.push(['Ministração fora da moldura']);
 }
 return [document.documentElement.scrollWidth-innerWidth,issues]
}""")
 results.append([label,*data])
 p.screenshot(path=str(path/(label+'.png')),full_page=True)

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':1024,'height':768},has_touch=True,is_mobile=True)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(f'http://127.0.0.1:{a.porta}/operadores.html')
 p.wait_for_function('operatorCompatible && !vcRoot.inert',timeout=6500)
 results=[]
 devices=[(390,844),(844,390),(800,1280),(1280,800)]
 extra=[(320,640),(1024,768),(768,1024),(1920,1080)]
 themes=['pulse','piano','white-piano','studio','orbit']
 for theme in themes:
  p.evaluate("v=>{let s=document.querySelector('#look');s.value=v;s.dispatchEvent(new Event('change'))}",theme)
  for width,height in devices+(extra if theme in themes[:3] else []):
   p.set_viewport_size({'width':width,'height':height})
   name=f'{theme}-{width}-'
   assert p.locator('#look option').all_text_contents()==['Pulse','Studio','Orbit','Dark Piano','White Piano']
   for i in range(5):
    if i==4:unlock()
    tab(i);check(name+str(i))
    if i==0:assert p.locator('.operator-scene .emblem:visible').count()==8
    if i==2:
     tap=p.locator('.resonance-tempo .vc-button[data-id="2700"]')
     box=tap.bounding_box()
     assert min(box['width'],box['height'])>=44,(name,box)
     for child in ('.tap-pad','#tapReading'):
      bchild=tap.locator(child).bounding_box()
      for axis,size in [('x','width'),('y','height')]:
       assert bchild and box[axis]-1<=bchild[axis] and bchild[axis]+bchild[size]<=box[axis]+box[size]+1,(name,child,box,bchild)
     if width<740 and height>width:
      assert abs(box['height']-p.locator('.live-accents button').first.bounding_box()['height'])<1,name
    if i==1:
     border=p.locator('.operator-pars details:has(.operator-border) summary')
     border.click();check(name+'borda');border.click()
     p.locator('.paint summary').click();check(name+'mix');p.locator('.paint summary').click()
     panels=p.locator('.vc-page[data-page-index="1"] .panel-switch button')
     for j in (1,2):
      panels.nth(j).click()
      levels=p.locator('.operator-panels:visible details:has(.vc-slider) summary')
      levels.click();check(name+'niveis'+str(j));levels.click()
     panels.first.click()
    if i==2:
     for sel,desc in [('.palette-label','palette'),('.cult-picker','cult'),('.smoke-drawer summary','smoke')]:
      p.locator(sel).click(timeout=2500);check(name+desc)
      if desc=='palette':
       assert p.locator('.resonance-speeds').evaluate('''speed=>{
        const list=document.getElementById('paletteOptions');
        return speed.getBoundingClientRect().bottom<=list.getBoundingClientRect().top+1;
       }'''),name
      if desc=='smoke':p.locator(sel).click()
      else:p.keyboard.press('Escape')
    if i==4:
     tabs=p.locator('.operator-move-tabs button')
     tabs.last.click();check(name+'posicoes');tabs.first.click()
     p.locator('#profileAccess').click()
   (path/'geometria.json').write_text(json.dumps(results))
 print(len(results),'checks')
 b.close()
 failures=[row for row in results if row[1] or row[2]]
 assert len(results)==13*(len(themes)*len(devices)+3*len(extra)) and not failures and not errors,(failures,errors)
