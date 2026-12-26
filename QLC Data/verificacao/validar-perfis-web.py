"""Perfis de interface em cópia somente Loopback; sem acionar aparelhos."""
from pathlib import Path
from argparse import ArgumentParser
from lxml import etree as E
from playwright.sync_api import sync_playwright
import json
p=ArgumentParser(description=__doc__);p.add_argument('--workspace',required=True,type=Path);p.add_argument('--porta',type=int,default=9999);p.add_argument('--saida',required=True,type=Path);a=p.parse_args()
r=E.parse(str(a.workspace));n={'q':r.getroot().nsmap[None]};links=r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n);assert links and all(x.get('Plugin')=='Loopback' for x in links)
a.saida.mkdir(parents=True,exist_ok=True);report={'success':False,'physicalOutput':False,'checks':[]}
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server']);page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def ready():page.wait_for_function('operatorCompatible&&!vcRoot.inert')
 def unlock():
  page.get_by_role('button',name='Preferências e acesso técnico',exact=True).click();page.get_by_label('PIN de quatro dígitos').fill('4826');page.get_by_role('button',name='Entrar',exact=True).click();page.wait_for_function("document.body.dataset.operatorProfile==='technician'")
 try:
  page.goto(f'http://127.0.0.1:{a.porta}/operadores.html');ready();assert page.locator('.page-tab:visible').count()==4
  assert page.locator('.vc-page[data-page-index="4"]').get_attribute('inert')is not None
  page.screenshot(path=str(a.saida/'web-operador-mobile.png'))
  page.get_by_role('button',name='Preferências e acesso técnico',exact=True).click();page.screenshot(path=str(a.saida/'web-pin-mobile.png'))
  page.get_by_label('PIN de quatro dígitos').fill('0000');page.get_by_role('button',name='Entrar',exact=True).click();assert page.locator('#profileMessage').inner_text()=='PIN incorreto.';assert page.locator('.page-tab:visible').count()==4
  page.get_by_role('button',name='Fechar',exact=True).click();unlock();assert page.locator('.page-tab:visible').count()==5
  page.locator('.page-tab').nth(4).click();page.get_by_role('tab',name='EDITAR POSIÇÕES',exact=True).click();assert page.locator('.move-scene-editor:visible fieldset').count()==4
  page.screenshot(path=str(a.saida/'web-tecnico-mobile.png'))
  page.get_by_role('button',name='Voltar ao modo Operador',exact=True).click();assert page.locator('.page-tab:visible').count()==4;assert page.evaluate('state.selectedPage')==0
  report['checks'].append('Operador inicia com quatro abas; PIN errado/cancelar não liberam; correto libera a quinta; retorno oculta e bloqueia a página avançada')
  # Incoming desktop navigation does not open the local protected page or force the desk back.
  page.evaluate("state.socket.send('VC_PAGE|4')");page.wait_for_timeout(300);assert page.evaluate('state.selectedPage')==0;assert not page.locator('.vc-page[data-page-index="4"]').is_visible()
  report['checks'].append('Navegação recebida de outra tela não exibe a área técnica no navegador bloqueado')
  unlock();page.reload();ready();assert page.locator('.page-tab:visible').count()==4
  unlock();page.evaluate('state.socket.close()');page.wait_for_function("document.body.dataset.operatorProfile==='operator'");ready();assert page.locator('.page-tab:visible').count()==4
  report['checks'].append('Recarregar e reconectar encerram o acesso técnico, sem persistência de autorização')
  for width,height in [(320,740),(390,844),(844,390),(1280,800),(1680,1050)]:
   page.set_viewport_size({'width':width,'height':height})
   for technical in [False,True]:
    if technical:unlock()
    assert page.evaluate('document.documentElement.scrollWidth')<=width,(width,technical)
    visible=page.locator('.page-tab:visible');assert visible.count()==(5 if technical else 4)
    for rect in visible.evaluate_all('(els)=>els.map(e=>({width:e.clientWidth,scroll:e.scrollWidth}))'):assert rect['scroll']<=rect['width']+1
    if width==1680:
     page.screenshot(path=str(a.saida/('web-tecnico-desktop.png' if technical else 'web-operador-desktop.png')))
    if technical:page.get_by_role('button',name='Voltar ao modo Operador',exact=True).click()
  report['checks'].append('Dez layouts de Operador/Técnico sem transbordamento ou palavras cortadas; modal utilizável em celular')
  assert not errors,errors;report['success']=True
 finally:
  page.evaluate("state.socket?.readyState===1&&state.socket.send('VC_PAGE|0')");b.close();(a.saida/'web.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
