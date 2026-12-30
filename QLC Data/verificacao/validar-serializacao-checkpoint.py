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
 t.write(str(dest))
 result=g.verify(dest)
 assert result['success'] and result['loopbackChannels']==268 and result['outputMap']=='portátil 59d8600'
 checks.append('Command agregado e fixtures reordenados aceitos somente com o mesmo código/definições')
 def rejected(name,mutate):
  t,n=fresh();mutate(t,n);t.write(str(dest))
  try:g.verify(dest)
  except ValueError:checks.append(name+' rejeitado')
  else:raise AssertionError(name+' foi aceito indevidamente')
 rejected('Alteração de memória protegida',lambda t,n:t.find('.//q:Slider[@ID="800"]/q:Level',n).set('Value','1'))
 rejected('Alteração de endereço físico',lambda t,n:setattr(t.find('.//q:Engine/q:Fixture[q:ID="10"]/q:Address',n),'text','199'))
 rejected('Alteração de saída USB',lambda t,n:t.find('.//q:Universe[@ID="0"]/q:Output',n).set('Line','1'))
 rejected('UID USB não registrado',lambda t,n:t.find('.//q:Universe[@ID="0"]/q:Output',n).set('UID','outro'))
 loopback='.//q:Universe[@ID="2"]/q:Output/q:PluginParameters'
 for size in ('248','267','269','512'):
  rejected('Loopback com '+size+' canais',lambda t,n:t.find(loopback,n).set('UniverseChannels',size))
 rejected('Linha de entrada do Loopback',lambda t,n:t.find('.//q:Universe[@ID="2"]/q:Input',n).set('Line','1'))
 rejected('Saída externa no U3',lambda t,n:t.find('.//q:Universe[@ID="2"]/q:Output',n).set('Plugin','ArtNet'))
 def remove_indicators(t,n):
  bank=t.find('.//q:Engine/q:Fixture[q:ID="47"]',n)
  bank.getparent().remove(bank)
  t.find(loopback,n).set('UniverseChannels','248')
 rejected('Remoção do banco 47 com redução simultânea do Loopback',remove_indicators)
 for field,value in [('Address','255'),('Channels','11'),('Universe','0')]:
  rejected('Banco 47 com '+field+' incorreto',lambda t,n:setattr(t.find('.//q:Engine/q:Fixture[q:ID="47"]/q:'+field,n),'text',value))
 def alter_code(t,n):
  c=t.find('.//q:Function[@ID="643"]/q:Command',n);c.text=quote(unquote(c.text or '')+'\nEngine.setFixture(10,0,1);',safe='')
 rejected('Comando novo fora da extensão autorizada',alter_code)
assert p.read_bytes()==original
print(json.dumps({'success':True,'physicalOutput':False,'checks':checks},ensure_ascii=False,indent=2))
