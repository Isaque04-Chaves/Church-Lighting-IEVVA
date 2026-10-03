"""Valida referências e exporta os scripts reais para o teste sem saída física."""
from pathlib import Path
from urllib.parse import unquote
import xml.etree.ElementTree as E,json,re
from lxml import etree
b=Path(__file__).resolve().parents[1];p=b/'infraestrutura-24-aparelhos-centralizado.qxw'
x=etree.parse(str(p));assert x.docinfo.doctype=='<!DOCTYPE Workspace>'
r=E.parse(p).getroot();q=lambda s:'{http://www.qlcplus.org/Workspace}'+s;e=r.find(q('Engine'));v=r.find(q('VirtualConsole'));fs={int(f.get('ID')):f for f in e.findall(q('Function'))};a=json.loads((b/'wiki/revisao-operacao-audit.json').read_text(encoding='utf-8'))
assert len(fs)==len(e.findall(q('Function')))==416
assert len(e.findall(q('Fixture')))==24
assert len(v)==6 and not list(v.iter(q('SoloFrame')))
wids=[int(z.get('ID')) for z in v.iter() if z.get('Caption') is not None];assert len(wids)==len(set(wids))
export={}
for i,f in fs.items():
 d={'name':f.get('Name'),'type':f.get('Type'),'commands':'\n'.join(unquote(z.text) for z in f.findall(q('Command'))),'values':{}}
 for fv in f.findall(q('FixtureVal')):
  vals=list(map(int,fv.text.split(',')));d['values'][int(fv.get('ID'))]=dict(zip(vals[::2],vals[1::2]));assert all(0<=x<=255 for x in vals[1::2])
 for j in re.findall(r'Engine\.(?:startFunction|stopFunction|setFunctionAttribute|getFunctionAttribute|waitFunctionStop|waitFunctionStart)\((\d+)',d['commands']):assert int(j) in fs,(i,j)
 export[i]=d
for bt in v.iter(q('Button')):
 f=bt.find(q('Function'));g=bt.find(q('WindowState'));assert int(g.get('X'))>=0
 if f is not None:assert int(f.get('ID')) in fs or int(f.get('ID'))==4294967295
for s in v.iter(q('Slider')):
 adj=s.find(q('Adjust'))
 if adj is not None:
  target=int(adj.get('Function'));assert target in fs and adj.get('Attribute')=='0'
  assert fs[target].get('Type')=='Script' and 'while (Engine.waitTime(1000))' in export[target]['commands']
  assert list(s).index(adj)<list(s).index(s.find(q('Level')))
engine=export[a['engineid']]['commands'];assert 'setFixture' not in engine and 'stopFunction' not in engine
assert set(map(int,re.findall(r'Engine.startFunction\((\d+)\)',engine)))==set(a['persistentcontrols'])
stop=export[a['stopall']]['commands']
assert not set(map(int,re.findall(r'Engine.stopFunction\((\d+)\)',stop)))&set(a['persistentcontrols'])
assert len(a['levelmeta'])==22
for i,fx in a['levelmeta'].items():assert set(export[int(i)]['values'][int(fx)])=={2 if int(fx) in [10,11,22,23] else 0}
for fx,sources in a['byfx'].items():
 dim=2 if int(fx) in [10,11,22,23] else 0
 for i in sources['color']:assert dim not in export[i]['values'][int(fx)]
for _,_,i in a['rhythms']:
 assert 'stopFunction' not in export[i]['commands'].replace(f'Engine.stopFunction({i});','')
(b/'wiki/revisao-operacao-test-input.json').write_text(json.dumps({'audit':a,'functions':export},ensure_ascii=False),encoding='utf-8')
print('PASS estático: DOCTYPE, XML, referências, sliders com destinos persistentes, Parar Tudo preserva níveis, 22 dimmers separados.')
