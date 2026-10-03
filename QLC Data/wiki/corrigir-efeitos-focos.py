"""Correção única dos monitores e criação de efeitos e focos calibráveis."""
from pathlib import Path
import xml.etree.ElementTree as E
from urllib.parse import quote

base=Path(__file__).resolve().parents[1]
path=base/'infraestrutura-24-aparelhos-centralizado.qxw'
ns='http://www.qlcplus.org/Workspace';q=lambda s:'{'+ns+'}'+s
E.register_namespace('',ns)
r=E.parse(path).getroot();eng=r.find(q('Engine'));vc=r.find(q('VirtualConsole'))
assert not any(f.get('Name','').startswith('RITMO |') for f in eng.findall(q('Function'))),'Já aplicado'
io=E.tostring(eng.find(q('InputOutputMap')));patch=[E.tostring(f) for f in eng.findall(q('Fixture'))]
fid=max(int(f.get('ID')) for f in eng.findall(q('Function')))+1
wid=max(int(e.get('ID')) for e in vc.iter() if e.get('ID','').isdigit() and int(e.get('ID'))<4294967295)+1
def child(p,n,text=None,**a):
 e=E.SubElement(p,q(n),{k:str(v) for k,v in a.items()});e.text=None if text is None else str(text);return e
def function(name,typ):
 global fid
 e=child(eng,'Function',ID=fid,Type=typ,Name=name);fid+=1;return e
def widget(p,typ,caption,x,y,w,h):
 global wid
 e=child(p,typ,Caption=caption,ID=wid);wid+=1
 child(e,'WindowState',Visible='True',X=x,Y=y,Width=w,Height=h)
 a=child(e,'Appearance');child(a,'ForegroundColor',4294967295);child(a,'BackgroundColor',4279705651);child(a,'Font','Segoe UI,11,-1,5,700,0,0,0,0,0,0,0,0,0,0,1')
 return e
def frame(p,caption,x,y,w,h,solo=False):
 e=widget(p,'SoloFrame' if solo else 'Frame',caption,x,y,w,h)
 for n,t in [('AllowResize','False'),('ShowHeader','True'),('ShowEnableButton','False'),('Collapsed','False'),('Disabled','False')]:child(e,n,t)
 return e
def button(p,caption,i,x,y,w,h):
 b=widget(p,'Button',caption,x,y,w,h);child(b,'Function',ID=i);child(b,'Action','Toggle');return b
def script(name,lines):
 f=function(name,'Script');f.set('Version','2');child(f,'Speed',FadeIn=0,FadeOut=0,Duration=0);child(f,'Direction','Forward');child(f,'RunOrder','SingleShot')
 for s in lines:child(f,'Command',quote(s,safe=''))
 return int(f.get('ID'))
def scene(name,values):
 f=function(name,'Scene');child(f,'Speed',FadeIn=0,FadeOut=0,Duration=0)
 for fx,v in values.items():child(f,'FixtureVal',','.join(str(x) for kv in sorted(v.items()) for x in kv),ID=fx)
 return int(f.get('ID'))
# Internal steps must never compete with their parent in a SoloFrame.
internal=set(range(40,60))|set(range(104,167));removed=0
for s in vc.iter(q('SoloFrame')):
 for b in list(s.findall(q('Button'))):
  g=b.find(q('WindowState'));f=b.find(q('Function'))
  if g is not None and f is not None and int(g.get('X','0'))<0 and int(f.get('ID')) in internal:s.remove(b);removed+=1
groups={'PAR':list(range(10)),'COB':list(range(12,16)),'ESTROBOS':list(range(16,20)),'MOVES':[10,11,22,23]}
allfx=sum(groups.values(),[])
def values(active,level=210):
 d={}
 for fx in allfx:
  on=fx in active
  if fx in groups['PAR']:v={0:level if on else 0,1:0,2:0,3:255,4:0,5:0,6:0,7:0,8:0,9:0}
  elif fx in groups['COB']:v={0:level if on else 0,1:255,2:255,3:0,4:0,5:0,6:0}
  elif fx in groups['ESTROBOS']:v={0:level if on else 0,1:0,2:0,3:0,4:255,5:0,6:0,7:0,8:0,9:0,10:0,11:0,12:0,13:0,14:0}
  else:v={0:0,1:255,2:level if on else 0,3:0,4:0,5:0,6:0}
  d[fx]=v
 return d
optical=[]
for f in eng.findall(q('Function')):
 i=int(f.get('ID'));t=f.get('Type')
 if t in ('Scene','Chaser','Collection') and i not in internal and i not in range(262,268):optical.append(i)
optical+=list(range(167,171))
page=frame(vc,'RITMOS E PISCAS',0,0,1590,880)
page.find(q('ShowHeader')).text='False'
widget(page,'Label','RITMOS — escolha um padrão; clique novamente para parar',16,12,1558,56)
solo=frame(page,'PAR / COB / ESTROBOS / MOVES / CONJUNTO',16,86,1558,710,True)
parents=[];chaserids=[];stepset=set();records=[]
for row,(group,fixtures) in enumerate(list(groups.items())+[('TODOS',allfx)]):
 widget(solo,'Label',group,12,36+row*128,190,40)
 a=fixtures[::2];b=fixtures[1::2]
 patterns=[('Pisca lento',[(fixtures,650,0),([],650,0)]),('Pisca rápido',[(fixtures,180,0),([],300,0)]),('Pulso suave',[(fixtures,1000,900),([],1000,900)]),('Alternado',[(a,450,0),(b,450,0)]),('Duplo flash',[(fixtures,120,0),([],160,0),(fixtures,120,0),([],1000,0)]),('Varredura',[(fixtures[i:i+1],200,0) for i in range(len(fixtures))])]
 for col,(label,sequence) in enumerate(patterns):
  ch=function('RITMO INTERNO | '+group+' | '+label,'Chaser');ci=int(ch.get('ID'));chaserids.append(ci)
  child(ch,'Speed',FadeIn=0,FadeOut=0,Duration=500);child(ch,'Direction','Forward');child(ch,'RunOrder','Loop');child(ch,'SpeedModes',FadeIn='PerStep',FadeOut='PerStep',Duration='PerStep')
  for k,(active,duration,fade) in enumerate(sequence):
   si=scene('PASSO RITMO | '+group+' | '+label+' | '+str(k+1),values(active));stepset.add(si)
   child(ch,'Step',si,Number=k,FadeIn=fade,Hold=duration-fade,FadeOut=0)
  # Stop all competing optical looks before starting, avoiding HTP retaining the on level.
  parent=script('RITMO | '+group+' | '+label,[f'Engine.stopFunction({i});' for i in optical]+['if (!Engine.waitTime(800)) return;',f'Engine.startFunction({ci});',f'Engine.waitFunctionStop({ci});'])
  parents.append(parent);button(solo,label,parent,210+col*218,36+row*128,208,94);records.append((group,label,parent,ci))
# Mutual exclusion across old and new effects, and reciprocal cancellation by manual looks.
for s in list(vc.iter(q('SoloFrame'))):
 if s is solo:continue
 refs={int(b.find(q('Function')).get('ID')) for b in s.findall(q('Button')) if b.find(q('Function')) is not None}
 if refs & (set(optical)|set(range(167,171))):
  for i in parents:button(s,'MONITOR RITMO',i,-1000,-1000,1,1)
for i in optical:button(solo,'MONITOR LOOK',i,-1000,-1000,1,1)
widget(page,'Label','PAR azul • COB quente • estrobos e moves brancos. Posição dos moves preservada. Um ritmo global por vez.',16,812,1558,50)
# Separate focus page. Empty editable scenes intentionally send no invented position.
focuspage=frame(vc,'FOCOS DOS MOVES',0,0,1590,880);focuspage.find(q('ShowHeader')).text='False'
widget(focuspage,'Label','FOCOS DOS 4 MOVES — preparar no local antes de usar',16,12,1558,60)
focusframe=frame(focuspage,'DESTINOS — posições ainda não calibradas',16,100,1558,530,True)
focusparents=[];focusrecords=[]
for k,name in enumerate(['Ministro','Igreja / plateia','Músicos','Púlpito','Centro do altar','Laterais do altar']):
 sf=function('CALIBRAR FOCO | '+name,'Scene');child(sf,'Speed',FadeIn=2000,FadeOut=0,Duration=0);si=int(sf.get('ID'))
 pi=script('FOCO | '+name,[f'Engine.stopFunction({i});' for i in [100,101,102,262,263,264,265,266]]+['if (!Engine.waitTime(150)) return;',f'Engine.startFunction({si});',f'Engine.waitFunctionStop({si});'])
 focusparents.append(pi);focusrecords.append((name,si,pi));button(focusframe,name+' — CALIBRAR',pi,18+(k%3)*510,50+(k//3)*210,492,186)
widget(focuspage,'Label','Cada cena guarda Pan/Tilt independente dos quatro aparelhos. Não altera cor, intensidade ou reset mecânico.',16,654,1558,70)
widget(focuspage,'Label','Até calibrar, estes botões não enviam posições. Consulte a Wiki: 09-ritmos-focos.md.',16,740,1558,70)
# Foci and synchronization/home cannot remain active together.
for i in [100,101,102,262,263,264,265,266]:
 f=eng.find(f'{q("Function")}[@ID="{i}"]')
 for pi in reversed(focusparents):
  c=E.Element(q('Command'));c.text=quote(f'Engine.stopFunction({pi});',safe='');f.insert(0,c)
for pi in focusparents:
 f=eng.find(f'{q("Function")}[@ID="{pi}"]')
 for other in reversed(focusparents):
  if other!=pi:
   c=E.Element(q('Command'));c.text=quote(f'Engine.stopFunction({other});',safe='');f.insert(0,c)
# Validate references, unique IDs, internal-step isolation and untouched patch/output.
functions={int(f.get('ID')):f for f in eng.findall(q('Function'))}
assert len(functions)==len(eng.findall(q('Function')))
for f in functions.values():
 for step in f.findall(q('Step')):assert int(step.text) in functions
for s in vc.iter(q('SoloFrame')):
 refs={int(b.find(q('Function')).get('ID')) for b in s.findall(q('Button')) if b.find(q('Function')) is not None}
 assert not refs & stepset
 for b in s.findall(q('Button')):
  g=b.find(q('WindowState'));f=b.find(q('Function'))
  if g is not None and f is not None and int(g.get('X','0'))<0:assert int(f.get('ID')) not in internal
assert io==E.tostring(eng.find(q('InputOutputMap')))
assert patch==[E.tostring(f) for f in eng.findall(q('Fixture'))]
E.indent(r);path.write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE Workspace>\n'+E.tostring(r,encoding='utf-8')+b'\n')
print(f'{removed} monitores conflitantes removidos; {len(parents)} ritmos; {len(focusparents)} focos; {len(functions)} funções. Patch e USB preservados.')
for record in focusrecords:print(record)
