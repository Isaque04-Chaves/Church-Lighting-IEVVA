"""Atualiza a extensão do roteador de posições e interrompe se o código divergir.

Execute as guardas antes/depois e regenere os pacotes após usar este utilitário.
"""
from pathlib import Path
from lxml import etree as E
from urllib.parse import quote,unquote
import json,sys
B=Path(__file__).resolve().parents[1];p=B/'infraestrutura-iluminacao-igreja-univ1.qxw';t=E.parse(str(p));n={'q':t.getroot().nsmap[None]};f=t.find('.//q:Function[@ID="643"]',n);manifest=B/'calibracao/extensao-marcacao-ab.json';m=json.loads(manifest.read_text())
sys.path.insert(0,str(B))
from marcacao.pedidos import position_request
from ressonancia.integracao import linked_emitter, linked_router, original_emitter, original_router
resonance=t.find('.//q:Engine/q:Function[@ID="960"]',n) is not None
# Restore only known command extensions before generating their next version.
for edit in m.get('command_edits',[]):
 old=t.find('.//q:Function[@ID="%d"]'%edit['id'],n)
 actual='\n'.join(unquote(c.text or '')for c in old.findall('q:Command',n))
 if resonance:actual=original_emitter(actual,edit['id'])
 assert actual==edit['after_code'],'Chamada posicional diverge'
 replacement=E.fromstring(edit['before_xml'].encode())
 old.getparent().replace(old,replacement)
commands=f.findall('q:Command',n)
code='\n'.join(unquote(c.text or '')for c in commands)
if resonance:code=original_router(code)
for edit in reversed(m['router_edits']):
 assert code.count(edit['after'])==1,'Extensão existente do roteador diverge'
 code=code.replace(edit['after'],edit['before'],1)
edits=[]
def change(before,after):
 global code
 assert code.count(before)==1,before
 code=code.replace(before,after,1);edits.append({'before':before,'after':after})
change('while (true) {',(B/'marcacao/roteador.js').read_text()+'\nwhile (true) {')
signals=json.loads((B/'operacao/selecoes.json').read_text())['signals']
selection_start='var selectionSignals='+json.dumps(signals,separators=(',',':'))+';\n'+(B/'operacao/selecoes-roteador.js').read_text()
# Capture o estado antes das esperas de partida, sem executar o último botão salvo.
change('if (!Engine.waitTime(300)) return;',
       selection_start+'var positionRequest=Engine.getFunctionAttribute(1100,6);\n'
       'var moveRequests={2:Engine.getFunctionAttribute(992,2),5:Engine.getFunctionAttribute(992,5),6:Engine.getFunctionAttribute(992,6)};\nif (!Engine.waitTime(300)) return;')
change('var lastOpticRequest=Engine.getChannelValue(2,145);var pendingPowerSync=true;', 'var pendingPowerSync=true;')
change(next(line for line in code.splitlines() if line.startswith('var opticRequest=')), 'operationButtons();')
change('if (nextMode !== mode) {','if (nextMode !== mode) { cancelPosition();')
change('if (!center(i)) return;','cancelPosition();if (!center(i)) return;')
change('padTargets[source]=p.slice();','cancelPosition();padTargets[source]=p.slice();')
scene_start=code.index('mode = -1; var targets = [];')
scene_end=code.index('pendingPadSync=true; } sceneTriggers[scene]',scene_start)+len('pendingPadSync=true;')
change(code[scene_start:scene_end],'selectPosition(scene);')
change('Engine.setFixture(fixtures[j],5,dimmer);','operationWrite(fixtures[j],5,dimmer);')
change('if (level !== shutterInputs[j]) Engine.setFixture(fixtures[j],6,level);','if (level !== shutterInputs[j]) operationWrite(fixtures[j],6,level);')
change('if(pendingPadSync&&JSON.stringify(inputPositions())', 'watchPendingPosition();\nif(pendingPadSync&&JSON.stringify(inputPositions())')
# Aproveita a segunda metade do intervalo de leitura dos pads sem criar outro timer.
change('var current = inputPositions();','var current = inputPositions();if(positionFade||choreography)movementTick();')
change('var readoutAddresses = [200,220,240,260];','positionTick();positionFeedback();\nvar readoutAddresses = [200,220,240,260];')
change('Engine.setFixture(fixtures[m],opticPhysicalChannels[optical],level)',
       'operationWrite(fixtures[m],opticPhysicalChannels[optical],level)')
change('Engine.getChannelValue(2,42+j)','moveDimmerValue(j)')
sync_check='var matched=true;for(var m=0;m<4;m++)if(Engine.getChannelValue(2,42+m)!==powerTarget)matched=false;'
sync_retry='matched=true;for(var m=0;m<4;m++)if(Engine.getChannelValue(2,42+m)!==powerTarget)matched=false;}'
for before in [sync_check,sync_retry]:
 change(before,before.replace('Engine.getChannelValue(2,42+m)','moveDimmerValue(m)'))
# Uma aba oculta não confirma o pulso de brilho. Nunca prender o controle manual.
change('if(matched){for(var m=0;m<4;m++)dimmerInputs[m]=powerTarget;pendingPowerSync=false;}',
       'for(var m=0;m<4;m++)dimmerInputs[m]=moveDimmerValue(m);pendingPowerSync=false;')
if resonance:code=linked_router(code)
index=list(f).index(commands[0])
for command in commands:f.remove(command)
for offset,line in enumerate(code.split('\n')):
 command=E.Element('{'+n['q']+'}Command');command.text=quote(line,safe='');command.tail='\n';f.insert(index+offset,command)
command_edits=[]
for id,command in [(389,3)]+[(855+i,10+i)for i in range(8)]+[(874,18),(875,19),(891,20)]:
 function=t.find('.//q:Function[@ID="%d"]'%id,n)
 before_xml=E.tostring(function,encoding='unicode')
 after_code='Engine.stopOnExit(false);\n'+position_request(command)+'\nif(!Engine.waitTime(80))return;'
 if id==389:
  # Mantém a recuperação manual após um STOP global, sem emissor atrasado.
  after_code=after_code.replace('Engine.stopOnExit(false);','Engine.stopOnExit(false);\nif(!Engine.isFunctionRunning(643)){Engine.startFunction(643);if(!Engine.waitTime(80))return;return;}',1)
 for node in function.findall('q:Command',n):function.remove(node)
 deployed=linked_emitter(after_code,id) if resonance else after_code
 for line in deployed.split('\n'):
  node=E.SubElement(function,'{'+n['q']+'}Command');node.text=quote(line,safe='')
 command_edits.append({'id':id,'before_xml':before_xml,'after_code':after_code})
m['command_edits']=command_edits
m['router_edits']=edits;p.write_bytes(E.tostring(t,encoding='UTF-8',xml_declaration=True));manifest.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
