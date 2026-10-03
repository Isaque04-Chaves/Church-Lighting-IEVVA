"""Última seleção vence por aparelho, inclusive durante os 40 ms de troca."""
from pathlib import Path
from urllib.parse import quote,unquote
import json,xml.etree.ElementTree as E
b=Path(__file__).resolve().parents[1];p=b/'infraestrutura-24-aparelhos-centralizado.qxw';ap=b/'wiki/revisao-operacao-audit.json';a=json.loads(ap.read_text(encoding='utf-8'))
ns='http://www.qlcplus.org/Workspace';q=lambda s:'{'+ns+'}'+s;E.register_namespace('',ns);r=E.parse(p).getroot();e=r.find(q('Engine'));v=r.find(q('VirtualConsole'));fs={int(f.get('ID')):f for f in e.findall(q('Function'))}
for key,recipe in a['recipes'].items():
 i=int(key);f=fs[i];old=[unquote(c.text) for c in f.findall(q('Command'))]
 basevalues={}
 import re
 for line in old:
  m=re.match(r'Engine.setFunctionAttribute\((\d+),0,(\d+)/255\);',line)
  if m:basevalues[int(m[1])]=int(m[2])
 lines=['Engine.stopOnExit(false);']
 for fx in recipe['fixtures']:
  marker=a['basemarkers'][str(fx)];lines.append(f'Engine.setFunctionAttribute({marker},1,{i}/1000);')
 for fx in recipe['fixtures']:
  for j in a['byfx'][str(fx)]['color']+a['byfx'][str(fx)]['level']:lines.append(f'Engine.stopFunction({j});')
 lines.append('if (!Engine.waitTime(40)) return;')
 for fx in recipe['fixtures']:
  marker=a['basemarkers'][str(fx)];lines.append(f'if (Math.abs(Engine.getFunctionAttribute({marker},1)-{i}/1000)<0.000001) {{')
  lines.append(f'Engine.setFunctionAttribute({marker},0,{basevalues[marker]}/255);')
  for j in recipe['leaves']:
   fv=fs[j].find(q('FixtureVal'))
   if fv is not None and int(fv.get('ID'))==fx:lines.append(f'Engine.startFunction({j});')
  lines.append('}')
 lines+=[f'if (!Engine.isFunctionRunning({a["engineid"]})) Engine.startFunction({a["engineid"]});',f'Engine.stopFunction({i});']
 for c in list(f.findall(q('Command'))):f.remove(c)
 for line in lines:E.SubElement(f,q('Command')).text=quote(line,safe='')
# Dedicated level slider makes six duplicate white intensity buttons unnecessary.
removed=set(range(32,38))
for i in removed:e.remove(fs[i]);a['recipes'].pop(str(i))
for parent in v.iter():
 for child in list(parent):
  f=child.find(q('Function'))
  if child.tag==q('Button') and f is not None and int(f.get('ID')) in removed:parent.remove(child)
for f in e.findall(q('Function')):
 for c in list(f.findall(q('Command'))):
  text=unquote(c.text)
  if text in [f'Engine.stopFunction({i});' for i in removed]:f.remove(c)
for parent in v.iter(q('Frame')):
 if parent.get('Caption','').startswith('MOVES - LUZ'):
  for n,bt in enumerate(sorted(parent.findall(q('Button')),key=lambda x:int(x.find(q('Function')).get('ID')))):
   bt.find(q('WindowState')).set('Y',str(34+n*60))
E.indent(r);p.write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE Workspace>\n'+E.tostring(r,encoding='utf-8')+b'\n');ap.write_text(json.dumps(a,ensure_ascii=False,indent=2),encoding='utf-8')
print(f'{len(e.findall(q("Function")))} funções; comandos concorrentes protegidos por aparelho; seis botões redundantes removidos.')
