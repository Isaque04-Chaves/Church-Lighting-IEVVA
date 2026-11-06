from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import etree as E
import json
r=E.parse('/workspace/.cloud-setup/test/workspace.qxw');n={'q':r.getroot().nsmap[None]};assert all(x.get('Plugin')=='Loopback'for x in r.xpath('//q:InputOutputMap//q:Input|//q:InputOutputMap//q:Output',namespaces=n))
out=Path('QLC Data/wiki/evidencias/2026-11-05-escala80');out.mkdir(exist_ok=True);report={'checks':[],'errors':[],'physicalOutput':False}
words=r'''(els)=>{const failures=[];for(const el of els){if(!el.getClientRects().length)continue;let walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode()){let re=/[A-Za-zÀ-ÿ0-9]+/g,m;while(m=re.exec(node.textContent)){let range=document.createRange();range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);let rects=[...range.getClientRects()].filter(r=>r.width>0);if(new Set(rects.map(r=>Math.round(r.top))).size>1)failures.push(m[0]);}}}return failures}'''
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(has_touch=True);p.on('pageerror',lambda e:report['errors'].append(str(e)));p.goto('http://127.0.0.1:9999/operadores.html');p.wait_for_function('operatorCompatible&&!vcRoot.inert')
 for width,height in [(320,640),(360,740),(390,664),(600,960),(800,1280),(844,390),(1024,768),(1280,590),(1366,768),(1680,1050)]:
  p.set_viewport_size({'width':width,'height':height})
  for i in range(5):
   p.locator('#pagesBar .page-tab').nth(i).click();p.wait_for_timeout(350)
   assert p.evaluate('Math.abs(document.querySelector("#app").getBoundingClientRect().width-innerWidth)<2'),(width,i,'app não preenche largura')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,i,'horizontal overflow')
   tabs=p.locator('#pagesBar .page-tab');assert tabs.count()==5
   scaled=tabs.first.bounding_box()['height'];p.evaluate("document.documentElement.style.setProperty('--operator-ui-scale','1')");baseline=tabs.first.bounding_box()['height'];p.evaluate("document.documentElement.style.removeProperty('--operator-ui-scale')");assert abs(scaled/baseline-.8)<.02,(width,i,'escala diferente de80%')
   failures=tabs.evaluate_all(words);assert not failures,(width,i,failures)
   assert tabs.evaluate_all('(els)=>els.every(e=>e.scrollWidth<=e.clientWidth+1)'),(width,i,'tab text clipped')
   failures=p.locator('.vc-page:visible .vc-button:visible').evaluate_all(words);assert not failures,(width,i,failures)
   header=p.locator('.topbar').bounding_box();assert header['height']<=150,(width,i,'header too tall')
   if i==3:
    assert p.locator('.operator-page:visible .operator-move-actions').evaluate('(e)=>{let r=e.getBoundingClientRect(),kids=[...e.children].map(c=>c.getBoundingClientRect());return Math.abs(kids[0].left-r.left)<2&&Math.abs(kids.at(-1).right-r.right)<2}')
    bounds=p.locator('.operator-page:visible .operator-scene-window > .vc-button').evaluate_all('(els)=>els.map(e=>{let r=e.getBoundingClientRect();return {x:r.x,right:r.right,y:r.y}})');rows={}
    for bb in bounds:rows.setdefault(round(bb['y']),[]).append(bb)
    for row in rows.values():assert abs(min(b['x']for b in row)-min(b['x']for b in bounds))<2 and abs(max(b['right']for b in row)-max(b['right']for b in bounds))<2,(width,i,'uneven row')
   if width==390 or (width in [844,1280]and i==3):p.screenshot(path=str(out/f'tela-{i}-{width}.png'),full_page=True)
   report['checks'].append(f'{width}x{height}, tela{i}: palavras inteiras, cinco guias, largura e grades aprovadas')
 assert not report['errors'];report['success']=True;(out/'web.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');b.close()
print('50 layouts aprovados em escala80%')
