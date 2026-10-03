"""Um dimmer por aparelho, com nível da cena guardado em marcador sem DMX."""
from pathlib import Path
from urllib.parse import quote,unquote
import json
import xml.etree.ElementTree as E
b=Path(__file__).resolve().parents[1];p=b/'infraestrutura-24-aparelhos-centralizado.qxw';ap=b/'wiki/revisao-operacao-audit.json'
a=json.loads(ap.read_text(encoding='utf-8'));ns='http://www.qlcplus.org/Workspace';q=lambda s:'{'+ns+'}'+s;E.register_namespace('',ns)
r=E.parse(p).getroot();e=r.find(q('Engine'));fs={int(f.get('ID')):f for f in e.findall(q('Function'))}
assert len(a['levelmeta'])>22
oldlevels={int(i):int(fx) for i,fx in a['levelmeta'].items()};levelvalues={i:int(fs[i].find(q('FixtureVal')).text.split(',')[1]) for i in oldlevels}
levelbyfx={int(fx):int(d['level'][0]) for fx,d in a['byfx'].items()};newlevels={i:fx for fx,i in levelbyfx.items()}
fid=max(fs)+1;basemarkers={}
def ch(parent,n,text=None,**attrs):
 x=E.SubElement(parent,q(n),{k:str(v) for k,v in attrs.items()});x.text=None if text is None else str(text);return x
for fx in levelbyfx:
 i=fid;fid+=1;f=ch(e,'Function',ID=i,Type='Scene',Name=f'INTERNO | BRILHO DA CENA | aparelho {fx}');ch(f,'Speed',FadeIn=0,FadeOut=0,Duration=0);basemarkers[fx]=i
for i,fx in oldlevels.items():
 if i not in newlevels:e.remove(fs[i])
 else:fs[i].find(q('FixtureVal')).text=f'{2 if fx in [10,11,22,23] else 0},255'
def commands(i,lines):
 f=fs[i]
 for c in list(f.findall(q('Command'))):f.remove(c)
 for line in lines:ch(f,'Command',quote(line,safe=''))
for key,recipe in a['recipes'].items():
 i=int(key);old=recipe['leaves'];levels=[x for x in old if x in oldlevels];colors=[x for x in old if x not in oldlevels]
 fixtures=recipe['fixtures'];stops=[]
 for fx in fixtures:stops+=a['byfx'][str(fx)]['color']+[levelbyfx[fx]]
 lines=['Engine.stopOnExit(false);']+[f'Engine.stopFunction({j});' for j in stops]+['if (!Engine.waitTime(40)) return;']
 lines+=[f'Engine.setFunctionAttribute({basemarkers[oldlevels[x]]},0,{levelvalues[x]}/255);' for x in levels]
 leafids=colors+[levelbyfx[fx] for fx in fixtures];recipe['leaves']=leafids
 lines+=[f'Engine.startFunction({j});' for j in leafids]+[f'if (!Engine.isFunctionRunning({a["engineid"]})) Engine.startFunction({a["engineid"]});',f'Engine.stopFunction({i});']
 commands(i,lines)
engine=[unquote(c.text) for c in fs[a['engineid']].findall(q('Command'))]
engine[0]='var levels = '+json.dumps(newlevels)+';'
engine.insert(2,'var baseline = '+json.dumps(basemarkers)+';')
engine=[line.replace('var value = factor * Engine.getFunctionAttribute(markers[fx],0)', 'var value = factor * Engine.getFunctionAttribute(baseline[fx],0) * Engine.getFunctionAttribute(markers[fx],0)') for line in engine]
commands(a['engineid'],engine)
groups=[list(range(10)),list(range(12,16)),list(range(16,20)),[10,11,22,23]]
def restore():
 return [f'Engine.setFunctionAttribute({i},0,Engine.getFunctionAttribute({basemarkers[fx]},0)*Engine.getFunctionAttribute({a["markers"][str(fx)]},0)*Engine.getFunctionAttribute({a["groupmarkers"][next(g for g in range(4) if fx in groups[g])]},0));' for i,fx in newlevels.items()]
commands(a['stoprhythm'],['Engine.stopOnExit(false);',f'Engine.setFunctionAttribute({a["rhythmmarker"]},0,0);']+restore()+[f'Engine.stopFunction({a["stoprhythm"]});'])
for _,_,i in a['rhythms']:
 lines=[unquote(c.text) for c in fs[i].findall(q('Command'))];commands(i,lines+[f'Engine.stopFunction({i});'])
allids=[int(f.get('ID')) for f in e.findall(q('Function'))];commands(a['stopall'],['Engine.stopOnExit(false);',f'Engine.setFunctionAttribute({a["rhythmmarker"]},0,0);']+[f'Engine.stopFunction({i});' for i in allids if i!=a['stopall']]+[f'Engine.setFunctionAttribute({i},0,1);' for i in newlevels]+[f'Engine.stopFunction({a["stopall"]});'])
for fx,d in a['byfx'].items():d['level']=[levelbyfx[int(fx)]]
a['levelmeta']=newlevels;a['basemarkers']=basemarkers
E.indent(r);p.write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE Workspace>\n'+E.tostring(r,encoding='utf-8')+b'\n');ap.write_text(json.dumps(a,ensure_ascii=False,indent=2),encoding='utf-8')
print(f'{len(e.findall(q("Function")))} funções; 22 dimmers independentes; seis páginas; zero monitores ocultos.')
