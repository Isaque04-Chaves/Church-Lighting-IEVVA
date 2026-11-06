from playwright.sync_api import sync_playwright
from pathlib import Path
import json
checks=[]
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto('http://127.0.0.1:9999/operadores.html');p.wait_for_function('operatorCompatible&&!vcRoot.inert')
 for case in ['missing_max','old_brightness','wrong_palette']:
  p.evaluate('''async (mode)=>{const data=await(await fetch('/vc.json')).json();function edit(o){if(o.children){if(mode==='missing_max')o.children=o.children.filter(w=>w.id!==2290);for(const w of o.children){if(mode==='wrong_palette'&&w.id===2160)w.functionId=217;edit(w);}}}data.pages.forEach(edit);if(mode==='old_brightness'){const source=data.pages[3];const w=source.children.find(w=>w.id===503);source.children=source.children.filter(w=>w.id!==503);data.pages[4].children.push(w);}renderPages(data)}''',case)
  assert p.evaluate('!operatorCompatible&&vcRoot.inert');assert not p.locator('#connectionNotice').is_hidden();checks.append(case+': projeto incompatível bloqueado com aviso')
  p.evaluate("async()=>renderPages(await(await fetch('/vc.json')).json())");p.wait_for_function('operatorCompatible&&!vcRoot.inert')
 p.locator('.page-tab').nth(4).click();p.get_by_role('tab',name='EDITAR POSIÇÕES',exact=True).click();form=p.locator('.move-scene-editor');assert all(input.input_value()!=''for input in form.locator('input').all());assert 'aguardam calibração'not in form.inner_text()
 p.evaluate("window.memoryWrites=[];const send=state.socket.send.bind(state.socket);state.socket.send=(m)=>{if(/^(8[0-7][0-9])\\|/.test(m))memoryWrites.push(m);send(m)}")
 field=form.locator('input').first;original=field.input_value();field.fill('');form.get_by_role('button',name='ATUALIZAR POSIÇÕES').click();assert p.evaluate('memoryWrites.length')==0
 field.fill('12.5');form.get_by_role('button',name='ATUALIZAR POSIÇÕES').click();assert p.evaluate('memoryWrites.length')==0;field.fill(original);checks.append('Editor preenchido ao abrir; vazio/fracionário não altera memória; status de calibração atual')
 assert not errors;checks.append('Sem erros JavaScript');b.close()
Path('/tmp/revisao-web.json').write_text(json.dumps({'success':True,'physicalOutput':False,'checks':checks},ensure_ascii=False,indent=2)+'\n');print(checks)
