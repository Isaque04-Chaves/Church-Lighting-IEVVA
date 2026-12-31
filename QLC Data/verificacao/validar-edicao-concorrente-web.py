"""Dois navegadores: edição concorrente, envio parcial e estado confirmado da mesa."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
from argparse import ArgumentParser
a=ArgumentParser();a.add_argument('--workspace',type=Path,required=True);a.add_argument('--porta',type=int,default=9999);a.add_argument('--saida',type=Path,required=True);args=a.parse_args()
report={'success':False,'physicalOutput':False,'checks':[]};out=args.saida;out.mkdir(parents=True,exist_ok=True)
from lxml import etree as E
r=E.parse(str(args.workspace));n={'q':r.getroot().nsmap[None]};links=r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n)
assert len(links)==2 and all(x.get('Plugin')=='Loopback' and x.getparent().get('ID')=='2' and x.get('Line')=='0' for x in links)
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);contexts=[b.new_context(viewport={'width':390,'height':844}),b.new_context()];pages=[c.new_page()for c in contexts];errors=[];frames=[]
 for page in pages:
  page.on('websocket',lambda w:w.on('framesent',lambda f:frames.append(f)))
  page.on('pageerror',lambda e:errors.append(str(e)));page.goto(f'http://127.0.0.1:{args.porta}/operadores.html');page.wait_for_function('operatorCompatible&&!vcRoot.inert')
 p,q=pages
 def setv(id,value):
  q.evaluate('(x)=>sendMessage(`${x[0]}|${x[1]}`)',[id,value]);p.wait_for_function('(x)=>Number(state.widgets[x[0]].data.value)===x[1]',arg=[id,value])
 def value(id):return p.evaluate('(id)=>Number(state.widgets[id].data.value)',id)
 saved={id:value(id)for id in [800,801]}
 def unlock():
  p.get_by_role('button',name='Preferências e acesso técnico',exact=True).click();p.get_by_label('PIN de quatro dígitos').fill('4826');p.get_by_role('button',name='Entrar',exact=True).click();p.locator('.page-tab').nth(4).click()
 def submit(form):form.locator('button[type=submit]').click();p.wait_for_timeout(450)
 try:
  unlock()
  p.get_by_role('tab',name='EDITAR POSIÇÕES',exact=True).click()
  form=p.locator('.move-scene-editor:visible')
  assert form.evaluate("""async form => {
    const changes=[];
    const observer = new MutationObserver(entries=>changes.push(...entries));
    observer.observe(form,{subtree:true,childList:true,attributes:true});
    await new Promise(done=>setTimeout(done,800));
    observer.disconnect();
    return !changes.length;
  }"""), 'Editor em repouso reescreveu a interface'
  report['checks'].append('Editor em repouso mantém campos, validação e aviso estáveis')
  x=form.locator('input[data-widget-id="800"]')
  new=(saved[800]+3)%100;x.fill(str(new));setv(801,(saved[801]+5)%100);submit(form);p.wait_for_function('(v)=>Number(state.widgets[800].data.value)===v',arg=new);assert value(801)==(saved[801]+5)%100
  report['checks'].append('Campo não editado preserva ajuste recebido de outro cliente; envio parcial')
  p.locator('.page-tab').nth(4).click();x.fill(str((new+4)%100));setv(800,(new+9)%100);p.wait_for_timeout(400);assert x.get_attribute('aria-invalid')=='true';submit(form);assert value(800)==(new+9)%100;assert 'Conflito' in form.locator('[role=status]').inner_text();form.get_by_role('button',name='DESCARTAR E RECARREGAR').click();assert int(x.input_value())==(new+9)%100
  report['checks'].append('Edição concorrente do mesmo campo bloqueia envio e descarte recarrega valor atual')
  x.fill(str((new+6)%100));form.locator('select').select_option('1');assert form.locator('select').input_value()=='0';assert value(800)==(new+9)%100;form.get_by_role('button',name='DESCARTAR E RECARREGAR').click()
  report['checks'].append('Trocar seleção com alterações pendentes não salva implicitamente')
  setv(800,0)
  p.wait_for_function("document.querySelector('.move-scene-editor input[data-widget-id=\"800\"]').value==='0'")
  x.fill('')
  p.wait_for_timeout(400)
  assert x.input_value()==''
  submit(form)
  assert value(800)==0
  x.fill('35')
  submit(form)
  p.wait_for_function('Number(state.widgets[800].data.value)===35')
  report['checks'].append('Campo iniciado em zero aceita limpeza e impede envio vazio')
  p.locator('.page-tab',has_text='MOVIMENTOS').click()
  q.evaluate("sendMessage('QLC+API|setFunctionStatus|855|1')")
  p.wait_for_function("state.widgets[900].el.getAttribute('aria-pressed')==='true'")
  assert p.locator('#operatorStatus').count()==0
  report['checks'].append('Foco confirmado pela mesa destacado no botão correspondente')
  p.screenshot(path=str(out/'movimentos-mobile.png'));p.set_viewport_size({'width':1680,'height':1050});p.screenshot(path=str(out/'movimentos-desktop-web.png'))
  for width,height in [(320,740),(390,844),(844,390),(1680,1050)]:
   p.set_viewport_size({'width':width,'height':height});assert p.evaluate('document.documentElement.scrollWidth')<=width
  report['checks'].append('Controles em quatro larguras sem excesso horizontal')
  # A consulta de dois canais em U3 confirma a composição de todos os clientes.
  # Abrir o editor não cria consultas por MOVE.
  readings = {f for f in frames if str(f).startswith('QLC+API|getChannelsValues|')}
  assert 'QLC+API|getChannelsValues|1|1|264' in readings
  assert 'QLC+API|getChannelsValues|3|247|2' in readings
  assert readings <= {'QLC+API|getChannelsValues|1|1|155','QLC+API|getChannelsValues|1|1|264',
                      'QLC+API|getChannelsValues|3|247|2','QLC+API|getChannelsValues|5|1|332'}, readings
  report['checks'].append('Leituras limitadas aos intervalos compartilhados pelo palco e Técnico')
  assert not errors,errors;report['success']=True
 except Exception as e:report['error']=str(e);raise
 finally:
  for id,v in saved.items():q.evaluate('(x)=>sendMessage(`${x[0]}|${x[1]}`)',[id,v])
  q.wait_for_timeout(500);b.close();(out/'resultado.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
