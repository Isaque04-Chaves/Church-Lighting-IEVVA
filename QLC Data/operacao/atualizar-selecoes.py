"""Adiciona feedback de seleção aos emissores; restaura a versão registrada antes de reaplicar."""
from pathlib import Path
from lxml import etree as E
from urllib.parse import quote,unquote
import json,sys
B=Path(__file__).resolve().parents[1];p=B/'infraestrutura-iluminacao-igreja-univ1.qxw';t=E.parse(str(p));n={'q':t.getroot().nsmap[None]};manifest=B/'calibracao/extensao-selecoes.json'
sys.path.insert(0,str(B))
from ressonancia.integracao import linked_emitter, original_emitter
resonance=t.find('.//q:Engine/q:Function[@ID="960"]',n) is not None
old=json.loads(manifest.read_text())if manifest.exists()else{'edits':[]}
def code(f):return '\n'.join(unquote(x.text or '')for x in f.findall('q:Command',n))
def write(f,s):
 for x in f.findall('q:Command',n):f.remove(x)
 for line in s.split('\n'):E.SubElement(f,'{'+n['q']+'}Command').text=quote(line,safe='')
for edit in old['edits']:
 f=t.find('.//q:Function[@ID="%d"]'%edit['id'],n);current=code(f)
 if resonance:current=original_emitter(current,edit['id'])
 assert current==edit['after'],'Código de seleção diverge: '+str(edit['id']);write(f,edit['before'])
settings=json.loads((B/'operacao/selecoes.json').read_text());edits=[]
culto = next(group for group in settings['groups'] if group['name'] == 'culto')
move_power = {button['function']: 217 if button['function'] in (192, 199) else 216
              for button in culto['buttons']}
# Memórias do painel Movimentos (Ministro, Púlpito, Frente do Altar, Laterais Cruzadas).
focus = {193:855, 194:858, 195:862, 196:858, 197:859}
for fn,updates in settings['updates'].items():
 f=t.find('.//q:Function[@ID="'+fn+'"]',n);before=code(f);lines=[]
 for g,value in updates.items():
  g=int(g);value=int(value)
  lines.append('Engine.setFixture(44,%d,%d+64*(Math.floor(Engine.getChannelValue(2,%d)/64)%%2===0?1:0));'%(g,value,224+g))
 if fn=='377':lines.insert(0,'Engine.stopFunction(890);')
 body = before
 if int(fn) in move_power:
  marker = 'Engine.stopOnExit(false);'
  assert marker in body, 'Cena precisa manter a função de brilho após sair: ' + fn
  cue = int(fn)
  # Um único pedido no Loopback evita que a óptica sobrescreva o brilho.
  # 40 = Uniforme aceso, 41 = Uniforme apagado, 42 = Gobo Fixo aceso.
  command = 42 if cue == 197 else 41 if move_power[cue] == 217 else 40
  commands = [marker,
              'if (!Engine.isFunctionRunning(643)) { Engine.startFunction(643); if (!Engine.waitTime(600)) return; }',
              f'Engine.setFixture(38,144,{command});',
              'if (!Engine.waitTime(40)) return;',
              'Engine.setFixture(38,145,(Engine.getChannelValue(2,145)+1)%255);']
  if cue in focus:
   commands.append(f'Engine.startFunction({focus[cue]});')
  body = body.replace(marker, '\n'.join(commands), 1)
 after='\n'.join(lines)+'\n'+body;write(f,linked_emitter(after,int(fn)) if resonance else after);edits.append({'id':int(fn),'before':before,'after':after})
p.write_bytes(E.tostring(t,encoding='UTF-8',xml_declaration=True));manifest.write_text(json.dumps({'description':'Feedback de seleção e acionamento do brilho dos MOVEs pelas cenas de CULTO','edits':edits},ensure_ascii=False,indent=2)+'\n')
