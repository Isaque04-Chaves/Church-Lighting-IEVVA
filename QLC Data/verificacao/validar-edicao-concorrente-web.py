"""Dois navegadores: edição concorrente, envio parcial e estado confirmado da mesa."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
from argparse import ArgumentParser
a=ArgumentParser();a.add_argument('--workspace',type=Path,required=True);a.add_argument('--porta',type=int,default=9999);a.add_argument('--saida',type=Path,required=True);args=a.parse_args()
report={'success':False,'physicalOutput':False,'checks':[]};out=args.saida;out.mkdir(parents=True,exist_ok=True)
from lxml import etree as E
r=E.parse(str(args.workspace));n={'q':r.getroot().nsmap[None]};assert all(x.get('Plugin')=='Loopback'for x in r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n))
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);contexts=[b.new_context(viewport={'width':390,'height':844}),b.new_context()];pages=[c.new_page()for c in contexts];errors=[];frames=[]
 for page in pages:
  page.on('websocket',lambda w:w.on('framesent',lambda f:frames.append(f)))
  page.on('pageerror',lambda e:errors.append(str(e)));page.goto(f'http://127.0.0.1:{args.porta}/operadores.html');page.wait_for_function('operatorCompatible&&!vcRoot.inert')
 p,q=pages
 def setv(id,value):
  q.evaluate('(x)=>sendMessage(`${x[0]}|${x[1]}`)',[id,value]);p.wait_for_function('(x)=>Number(state.widgets[x[0]].data.value)===x[1]',arg=[id,value])
 def value(id):return p.evaluate('(id)=>Number(state.widgets[id].data.value)',id)
 saved={id:value(id)for id in [800,801,2360,2377,2379]}
 def unlock():
  p.get_by_role('button',name='Acesso técnico',exact=True).click();p.get_by_label('PIN de quatro dígitos').fill('4826');p.get_by_role('button',name='Entrar',exact=True).click();p.locator('.page-tab').nth(4).click()
 def submit(form):form.locator('button[type=submit]').click();p.wait_for_timeout(450)
 try:
  unlock();p.get_by_role('tab',name='EDITAR POSIÇÕES',exact=True).click();form=p.locator('.move-scene-editor:visible');x=form.locator('input[data-widget-id="800"]');new=(saved[800]+3)%100;x.fill(str(new));setv(801,(saved[801]+5)%100);submit(form);p.wait_for_function('(v)=>Number(state.widgets[800].data.value)===v',arg=new);assert value(801)==(saved[801]+5)%100
  report['checks'].append('Campo não editado preserva ajuste recebido de outro cliente; envio parcial')
  p.locator('.page-tab').nth(4).click();x.fill(str((new+4)%100));setv(800,(new+9)%100);p.wait_for_timeout(400);assert x.get_attribute('aria-invalid')=='true';submit(form);assert value(800)==(new+9)%100;assert 'Conflito' in form.locator('[role=status]').inner_text();form.get_by_role('button',name='DESCARTAR E RECARREGAR').click();assert int(x.input_value())==(new+9)%100
  report['checks'].append('Edição concorrente do mesmo campo bloqueia envio e descarte recarrega valor atual')
  x.fill(str((new+6)%100));form.locator('select').select_option('1');assert form.locator('select').input_value()=='0';assert value(800)==(new+9)%100;form.get_by_role('button',name='DESCARTAR E RECARREGAR').click()
  report['checks'].append('Trocar seleção com alterações pendentes não salva implicitamente')
  p.get_by_role('tab',name='MARCAÇÃO',exact=True).click();form=p.locator('.move-scene-editor:visible');x=form.locator('input[data-widget-id="2360"]');draft=(saved[2360]+3)%100;x.fill(str(draft));setv(2377,9);submit(form);p.wait_for_function('(v)=>Number(state.widgets[2360].data.value)===v',arg=draft);assert value(2377)==9
  t=form.locator('input[data-widget-id="2379"]');t.fill('4');setv(2379,6);p.wait_for_timeout(400);submit(form);assert value(2379)==6;assert t.get_attribute('aria-invalid')=='true';p.screenshot(path=str(out/'conflito-mobile.png'));form.get_by_role('button',name='DESCARTAR E RECARREGAR').click()
  report['checks'].append('Posições A/B e tempos têm a mesma proteção contra sobrescrita')
  p.locator('.page-tab').nth(3).click();q.evaluate("sendMessage('QLC+API|setFunctionStatus|855|1')");p.wait_for_function("document.querySelector('[data-status=focus]')?.textContent==='MINISTRO'");p.wait_for_timeout(1200);assert 'MINISTRO'in p.locator('[data-status=focus]').inner_text();assert p.locator('[data-id="900"]').get_attribute('aria-pressed')=='true';assert p.locator('[data-id="900"]').evaluate("e=>getComputedStyle(e,'::after').display")!='none'
  p.locator('[data-id="2104"]').click();p.wait_for_function("document.getElementById('operatorStatus').classList.contains('is-blackout')");p.locator('[data-id="2104"]').click();p.wait_for_function("!document.getElementById('operatorStatus').classList.contains('is-blackout')")
  q.evaluate("sendMessage('QLC+API|setFunctionStatus|864|1')");p.wait_for_function("document.querySelector('[data-status=optics]').textContent.includes('Prisma')")
  q.evaluate("sendMessage(`QLC+API|setFunctionStatus|${state.widgets[2131].data.functionId}|1`)");p.wait_for_function("document.querySelector('[data-status=strobe]').textContent.includes('Pisca')")
  q.evaluate("sendMessage(`QLC+API|setFunctionStatus|${state.widgets[2130].data.functionId}|1`)");p.wait_for_function("document.querySelector('[data-status=strobe]').textContent.includes('Luz contínua')")
  report['checks'].append('Blackout, prisma e pisca confirmados no resumo pelos valores da mesa')
  p.screenshot(path=str(out/'movimentos-mobile.png'));p.set_viewport_size({'width':1680,'height':1050});p.screenshot(path=str(out/'movimentos-desktop-web.png'))
  for width,height in [(320,740),(390,844),(844,390),(1680,1050)]:
   p.set_viewport_size({'width':width,'height':height});assert p.evaluate('document.documentElement.scrollWidth')<=width
  report['checks'].append('Foco confirmado pela mesa destacado; resumo em quatro larguras sem excesso horizontal')
  assert not any(str(frame).startswith('QLC+API|getChannelsValues')for frame in frames)
  report['checks'].append('Resumo atualizado por eventos, sem consulta periódica ao Monitor DMX')
  assert not errors,errors;report['success']=True
 except Exception as e:report['error']=str(e);raise
 finally:
  for id,v in saved.items():q.evaluate('(x)=>sendMessage(`${x[0]}|${x[1]}`)',[id,v])
  q.wait_for_timeout(500);b.close();(out/'resultado.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
