"""Atualiza a extensão do roteador de posições e interrompe se o código divergir.

Execute as guardas antes/depois e regenere os pacotes após usar este utilitário.
"""
from pathlib import Path
from lxml import etree as E
from urllib.parse import quote,unquote
import json,sys
B=Path(__file__).resolve().parents[1];p=B/'infraestrutura-iluminacao-igreja-univ1.qxw';t=E.parse(str(p));n={'q':t.getroot().nsmap[None]};f=t.find('.//q:Function[@ID="643"]',n);manifest=B/'calibracao/extensao-marcacao-ab.json';m=json.loads(manifest.read_text())
sys.path.insert(0,str(B))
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
change('while (true) {',(B/'marcacao/roteador.js').read_text()+'\n'+(B/'operacao/selecoes-roteador.js').read_text()+'\nwhile (true) {')
change('var command=Engine.getChannelValue(2,144);','var command=Engine.getChannelValue(2,144);if(command===21)cancelPosition();')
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
change('for(var sync=884;sync<=887;sync++)Engine.stopFunction(sync);Engine.startFunction(command===20?884:886);Engine.startFunction(command===20?885:887);','operationSyncPower(command===20);')
# Track only the values this router requests, without extra channel reads.
for before in [
 'Engine.setFixture(fixtures[m],opticPhysicalChannels[optical],level)',
 'Engine.setFixture(fixtures[m],opticPhysicalChannels[k],settings[k])',
 'if(command===7)for(var m=0;m<4;m++)Engine.setFixture(fixtures[m],6,0)',
 'Engine.setFixture(fixtures[m],6,strobe)',

 'Engine.setFixture(fixtures[m],5,powerTarget,800)'
]:change(before,before.replace('Engine.setFixture','operationWrite'))
change('if(command>=30&&command<=33){var color=[0,55,110,20][command-30];for(var m=0;m<4;m++)Engine.setFixture(fixtures[m],7,color);}',
       'if(command>=30&&command<30+moveWheels.length)applyMoveWheels(command-30);')
change('operationWrite(fixtures[m],5,powerTarget,800)','operationWrite(fixtures[m],5,powerTarget,700)')
change('[null,0,0,0,0]];var settings','[null,0,0,64,0]];var settings')
change('[null,48,180,0,0]','[null,48,128,0,0]')
change('Engine.getChannelValue(2,42+j)','moveDimmerValue(j)')
sync_check='var matched=true;for(var m=0;m<4;m++)if(Engine.getChannelValue(2,42+m)!==powerTarget)matched=false;'
sync_retry='matched=true;for(var m=0;m<4;m++)if(Engine.getChannelValue(2,42+m)!==powerTarget)matched=false;}'
for before in [sync_check,sync_retry]:
 change(before,before.replace('Engine.getChannelValue(2,42+m)','moveDimmerValue(m)'))
# Uma aba oculta não confirma o pulso de brilho. Nunca prender o controle manual.
change('if(matched){for(var m=0;m<4;m++)dimmerInputs[m]=powerTarget;pendingPowerSync=false;}',
       'for(var m=0;m<4;m++)dimmerInputs[m]=moveDimmerValue(m);pendingPowerSync=false;')
change('if(command>=1&&command<=7){','if(command===8||command===9){pairedOptics(command);}else if(command>=1&&command<=7){')
if resonance:code=linked_router(code)
index=list(f).index(commands[0])
for command in commands:f.remove(command)
for offset,line in enumerate(code.split('\n')):
 command=E.Element('{'+n['q']+'}Command');command.text=quote(line,safe='');command.tail='\n';f.insert(index+offset,command)
command_edits=[]
for id,command in [(389,3)]+[(855+i,10+i)for i in range(8)]+[(874,18),(875,19),(891,20)]:
 function=t.find('.//q:Function[@ID="%d"]'%id,n)
 before_xml=E.tostring(function,encoding='unicode')
 # Publica antes de aguardar80ms para o motor consumir as escritas.
 after_code='Engine.stopOnExit(false);\nEngine.setFixture(41,8,%d);\nEngine.setFixture(41,9,(Engine.getChannelValue(2,197)+1)%%255);\nif(!Engine.waitTime(80))return;'%command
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
