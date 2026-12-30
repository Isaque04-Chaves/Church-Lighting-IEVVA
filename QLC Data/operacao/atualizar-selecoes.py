"""Adiciona feedback de seleção aos emissores; restaura a versão registrada antes de reaplicar."""
from pathlib import Path
from lxml import etree as E
from urllib.parse import quote,unquote
import json,sys
B=Path(__file__).resolve().parents[1];p=B/'infraestrutura-iluminacao-igreja-univ1.qxw';t=E.parse(str(p));n={'q':t.getroot().nsmap[None]};manifest=B/'calibracao/extensao-selecoes.json'
sys.path.insert(0,str(B))
from marcacao.pedidos import position_request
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
# Memórias do painel Movimentos (Ministro, Púlpito, Frente do Altar).
focus = {193:10, 194:13, 195:17, 196:13, 197:17}
for fn,updates in settings['updates'].items():
 f=t.find('.//q:Function[@ID="'+fn+'"]',n);before=code(f);lines=[]
 signals=[]
 for g,value in updates.items():
  bank,attribute=settings['signals'][int(g)]
  request=str(int(value))
  # A barra branca dos estrobos precisa distinguir dois toques na mesma cena/cor.
  if int(g) in (0,3) and int(value):
   request+=f'+(Engine.getFunctionAttribute({bank},{attribute})<64?64:0)'
  signals.append(f'Engine.setFunctionAttribute({bank},{attribute},{request});')
 if int(fn) not in move_power:
  lines.extend(signals)
 if fn=='377':lines.insert(0,'Engine.stopFunction(890);')
 if fn=='377' or int(fn) in move_power:
  lines.extend(f'if(Engine.isFunctionRunning({i}))Engine.stopFunction({i});' for i in range(1040,1044))
 body = before
 if int(fn) in move_power:
  marker = 'Engine.stopOnExit(false);'
  assert marker in body, 'Cena precisa manter a função de brilho após sair: ' + fn
  cue = int(fn)
  # As fontes de temperatura já existem no espelho. Troque também a lista
  # de exclusão para que Quente, Neutro e Frio possam reassumir o controle.
  source={192:130,193:134,195:162,196:166,197:180}.get(cue)
  if source:
   for i in range(4):
    neutral=81+i*4
    body=body.replace(f'Engine.startFunction({neutral});',f'Engine.startFunction({source+i});')
    body=body.replace(f'Engine.stopFunction({source+i});',f'Engine.stopFunction({neutral});')
  if cue<=197:
   lines.insert(0,f'Engine.setFunctionAttribute(992,3,{cue-191}+(Engine.getFunctionAttribute(992,3)<16?16:0));')
  # Pedidos independentes, sem competição entre os faders LTP de scripts.
  power = 21 if move_power[cue] == 217 else 20
  commands = [marker,
              'if (!Engine.isFunctionRunning(643)) { Engine.startFunction(643); if (!Engine.waitTime(600)) return; }',
              *signals,
              f'Engine.setFunctionAttribute(992,2,{power}+(Engine.getFunctionAttribute(992,2)<64?64:0));',
              'Engine.setFunctionAttribute(992,5,5+(Engine.getFunctionAttribute(992,5)<64?64:0));']
  # O foco faz parte do mesmo toque. Não crie uma segunda função atrasada.
  if cue in focus or power == 21:
   commands.append(position_request(focus.get(cue, 0)))
  commands.append('if (!Engine.waitTime(40)) return;')
  body = body.replace(marker, '\n'.join(commands), 1)
 after='\n'.join(lines)+'\n'+body;write(f,linked_emitter(after,int(fn)) if resonance else after);edits.append({'id':int(fn),'before':before,'after':after})
p.write_bytes(E.tostring(t,encoding='UTF-8',xml_declaration=True));manifest.write_text(json.dumps({'description':'Feedback de seleção e acionamento do brilho dos MOVEs pelas cenas de CULTO','edits':edits},ensure_ascii=False,indent=2)+'\n')
