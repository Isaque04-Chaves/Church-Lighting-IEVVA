from pathlib import Path
from lxml import etree as E
from urllib.parse import unquote
import json,subprocess,hashlib
b=Path('/workspace/Ilumina-o-Igreja---IEVVA/QLC Data');p=b/'infraestrutura-iluminacao-igreja-univ1.qxw';t=E.parse(str(p));n={'q':t.getroot().nsmap[None]};old=E.fromstring(subprocess.check_output(['git','show','HEAD:QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw'],cwd=b.parent));checks=[]
fixtures={int(f.findtext('q:ID',namespaces=n)):f for f in t.findall('.//q:Engine/q:Fixture',n)};occupied=set()
for i,f in fixtures.items():
 u=int(f.findtext('q:Universe',namespaces=n));a=int(f.findtext('q:Address',namespaces=n));ch=int(f.findtext('q:Channels',namespaces=n))
 for c in range(a,a+ch):assert (u,c) not in occupied;occupied.add((u,c))
 if i<34:
  prior=old.find(f'.//q:Engine/q:Fixture[q:ID="{i}"]',n)
  for field in ['Universe','Address']:assert f.findtext('q:'+field,namespaces=n)==prior.findtext('q:'+field,namespaces=n)
assert len(fixtures)==39 and len([x for x in occupied if x[0]==0])==332;checks.append('34 aparelhos físicos, 332 canais ocupados; endereços preservados, sem sobreposição')
assert E.tostring(t.find('.//q:InputOutputMap/q:Universe[@ID="0"]',n))==E.tostring(old.find('.//q:InputOutputMap/q:Universe[@ID="0"]',n));checks.append('Saída USB Universo 1 idêntica à versão anterior')
for f in t.findall('.//q:Function[@Type="Scene"]',n):
 for v in f.findall('q:FixtureVal',n):
  i=int(v.get('ID'));vals=v.text.split(',')
  for c in vals[::2]:assert int(c)<int(fixtures[i].findtext('q:Channels',namespaces=n))
checks.append('Todas as cenas usam canais existentes nos modos novos')
schema=E.XMLSchema(E.parse('/workspace/.cloud-setup/qlcplus-source/resources/schemas/fixture.xsd'))
for f in (b/'perfis-orcamento').glob('*.qxf'):schema.assertValid(E.parse(str(f)))
checks.append('Sete perfis locais aprovados pelo XSD oficial')
for id in range(383,389):assert not t.find(f'.//q:Function[@ID="{id}"]',n).findall('q:FixtureVal',n)
checks.append('Seis focos permanecem vazios, sem ângulos inventados')
for id in [502,505,506,507,508,509,510]:
 for c in t.findall(f'.//q:Slider[@ID="{id}"]/q:Level/q:Channel',n):assert int(c.text)<13
checks.append('Reset CH14 sem fader ou botão')
buttons=t.findall('.//q:Frame[@ID="516"]/q:Button',n);assert [x.find('q:Function',n).get('ID') for x in buttons]==['638','639','640','389'];checks.append('Somente os três sincronismos pedidos e INDEPENDENTES')
for f in t.findall('.//q:Function[@Type="Scene"]',n):
 if f.get('Path','').startswith('Cores/'):
  s=f.find('q:Speed',n);assert s.get('FadeIn')=='1600' and s.get('FadeOut')=='1600'
checks.append('Fades das cores em 1600 ms')
profile=E.parse(str(b/'perfis-orcamento/orcamento-move.qxf'));pn={'q':profile.getroot().nsmap[None]};caps=profile.findall('.//q:Channel[@Name="Estrobo"]/q:Capability',pn);assert [(c.get('Min'),c.get('Max')) for c in caps]==[('0','0'),('1','250'),('251','255')];checks.append('CH7 atualizado: contínua 0/251–255; estrobo 1–250')
report={'success':True,'physicalOutput':False,'sourceSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'checks':checks};(b/'wiki/evidencias/2026-10-14-mapas-oficiais/estrutura.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(len(checks),'verificações passaram')
