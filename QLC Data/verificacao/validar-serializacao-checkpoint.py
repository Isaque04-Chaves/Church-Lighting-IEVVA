"""Confere equivalência de serialização sem afrouxar a guarda do checkpoint."""
from pathlib import Path
import tempfile,json
from urllib.parse import unquote,quote
from lxml import etree as E
import importlib.util
B=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('guard',B/'verificacao/verificar-checkpoint-atual.py');g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
p=B/'infraestrutura-iluminacao-igreja-univ1.qxw';original=p.read_bytes();checks=[]
with tempfile.TemporaryDirectory()as tmp:
 dest=Path(tmp)/'workspace.qxw'
 def fresh():
  r=E.fromstring(original);return E.ElementTree(r),{'q':r.nsmap[None]}
 t,n=fresh();f=t.find('.//q:Function[@ID="643"]',n);commands=f.findall('q:Command',n);text='\n'.join(unquote(c.text or '')for c in commands);index=list(f).index(commands[0])
 for c in commands:f.remove(c)
 c=E.Element('{'+n['q']+'}Command');c.text=quote(text,safe='');f.insert(index,c)
 engine=t.find('q:Engine',n);fixtures=engine.findall('q:Fixture',n)
 for fixture in fixtures:engine.remove(fixture)
 for fixture in reversed(fixtures):engine.append(fixture)
 t.write(str(dest));assert g.verify(dest)['success'];checks.append('Command agregado e fixtures reordenados aceitos somente com o mesmo código/definições')
 def rejected(name,mutate):
  t,n=fresh();mutate(t,n);t.write(str(dest))
  try:g.verify(dest)
  except ValueError:checks.append(name+' rejeitado')
  else:raise AssertionError(name+' foi aceito indevidamente')
 rejected('Alteração de memória protegida',lambda t,n:t.find('.//q:Slider[@ID="800"]/q:Level',n).set('Value','1'))
 rejected('Alteração de endereço físico',lambda t,n:setattr(t.find('.//q:Engine/q:Fixture[q:ID="10"]/q:Address',n),'text','199'))
 rejected('Alteração de saída USB',lambda t,n:t.find('.//q:Universe[@ID="0"]/q:Output',n).set('Line','1'))
 def alter_code(t,n):
  c=t.find('.//q:Function[@ID="643"]/q:Command',n);c.text=quote(unquote(c.text or '')+'\nEngine.setFixture(10,0,1);',safe='')
 rejected('Comando novo fora da extensão autorizada',alter_code)
assert p.read_bytes()==original
print(json.dumps({'success':True,'physicalOutput':False,'checks':checks},ensure_ascii=False,indent=2))
