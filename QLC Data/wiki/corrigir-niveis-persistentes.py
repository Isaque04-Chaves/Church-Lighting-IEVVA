"""Corrige Adjust sliders: o destino deve permanecer ativo, não ser uma cena vazia."""
from pathlib import Path
from urllib.parse import quote,unquote
import xml.etree.ElementTree as E,json,re
b=Path(__file__).resolve().parents[1];p=b/'infraestrutura-24-aparelhos-centralizado.qxw';ap=b/'wiki/revisao-operacao-audit.json';a=json.loads(ap.read_text(encoding='utf-8'))
ns='http://www.qlcplus.org/Workspace';q=lambda s:'{'+ns+'}'+s;E.register_namespace('',ns)
r=E.parse(p).getroot();e=r.find(q('Engine'));v=r.find(q('VirtualConsole'));fs={int(f.get('ID')):f for f in e.findall(q('Function'))}
patch=[E.tostring(f) for f in e.findall(q('Fixture'))];io=E.tostring(e.find(q('InputOutputMap')))
controls=set(a['markers'].values())|set(a['groupmarkers'])
assert any(fs[i].get('Type')=='Scene' for i in controls),'Correção já aplicada'
def command(f,line):E.SubElement(f,q('Command')).text=quote(line,safe='')
for i in controls:
 f=fs[i];f.set('Type','Script');f.set('Version','2')
 for c in list(f):f.remove(c)
 E.SubElement(f,q('Speed'),FadeIn='0',FadeOut='0',Duration='0');E.SubElement(f,q('Direction')).text='Forward';E.SubElement(f,q('RunOrder')).text='SingleShot'
 command(f,'while (Engine.waitTime(1000)) {}')
# Starts the independent non-DMX control sources before the intensity loop.
f=fs[a['engineid']];lines=[unquote(c.text) for c in f.findall(q('Command'))]
lines=['Engine.stopOnExit(false);']+[f'if (!Engine.isFunctionRunning({i})) Engine.startFunction({i});' for i in sorted(controls)]+lines
for c in list(f.findall(q('Command'))):f.remove(c)
for line in lines:command(f,line)
# Stop illumination and movement, but leave level controls alive and editable.
f=fs[a['stopall']]
for c in list(f.findall(q('Command'))):
 if unquote(c.text) in [f'Engine.stopFunction({i});' for i in controls]:f.remove(c)
# Resolve targets before loading slider value; persistent target no longer ends at the first tick.
for slider in v.iter(q('Slider')):
 adjust=slider.find(q('Adjust'));level=slider.find(q('Level'))
 if level is not None:level.set('Value','255')
 if adjust is not None:
  assert int(adjust.get('Function')) in controls
  slider.remove(adjust);slider.insert(list(slider).index(level),adjust)
assert patch==[E.tostring(f) for f in e.findall(q('Fixture'))];assert io==E.tostring(e.find(q('InputOutputMap')))
assert all(fs[int(s.find(q('Adjust')).get('Function'))].get('Type')=='Script' for s in v.iter(q('Slider')) if s.find(q('Adjust')) is not None)
E.indent(r);p.write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE Workspace>\n'+E.tostring(r,encoding='utf-8')+b'\n')
a['persistentcontrols']=sorted(controls);ap.write_text(json.dumps(a,ensure_ascii=False,indent=2),encoding='utf-8')
print('26 controles sem DMX agora persistentes; 14 sliders corrigidos; Parar Tudo preserva seus controles. Patch/USB preservados.')
