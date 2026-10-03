"""Upgrade único da console, preservando patch e saída USB existentes."""
from pathlib import Path
from copy import deepcopy
import xml.etree.ElementTree as E
from urllib.parse import quote

base=Path(__file__).resolve().parents[1]
path=base/'infraestrutura-24-aparelhos-centralizado.qxw'
ns='http://www.qlcplus.org/Workspace';q=lambda n:'{'+ns+'}'+n
r=E.parse(path).getroot();eng=r.find(q('Engine'));vc=r.find(q('VirtualConsole'))
assert not any(p.get('Caption')=='PAR INDIVIDUAIS' for p in vc),'Upgrade já aplicado'
old_io=E.tostring(eng.find(q('InputOutputMap')))
old_patch=[E.tostring(f) for f in eng.findall(q('Fixture'))]
wid=max(int(e.get('ID')) for e in vc.iter() if e.get('ID','').isdigit() and e.tag!=q('Function') and int(e.get('ID'))<4294967295)+1
fid=max(int(f.get('ID')) for f in eng.findall(q('Function')))+1
def child(parent,n,text=None,**attrs):
 e=E.SubElement(parent,q(n),{k:str(v) for k,v in attrs.items()})
 if text is not None:e.text=str(text)
 return e
def geom(e,x,y,w,h):
 s=e.find(q('WindowState'))
 if s is None:s=child(e,'WindowState')
 s.attrib={'Visible':'True','X':str(round(x)),'Y':str(round(y)),'Width':str(round(w)),'Height':str(round(h))}
def appearance(e,bg=0xff172333,font=11):
 a=child(e,'Appearance');child(a,'ForegroundColor',0xffffffff);child(a,'BackgroundColor',bg)
 child(a,'Font',f'Segoe UI,{font},-1,5,700,0,0,0,0,0,0,0,0,0,0,1')
def widget(parent,typ,caption,x,y,w,h,bg=0xff172333,font=11):
 global wid
 e=child(parent,typ,Caption=caption,ID=wid);wid+=1
 geom(e,x,y,w,h);appearance(e,bg,font)
 return e
def frame(parent,caption,x,y,w,h,solo=False):
 e=widget(parent,'SoloFrame' if solo else 'Frame',caption,x,y,w,h)
 for n,t in [('AllowResize','False'),('ShowHeader','True'),('ShowEnableButton','False'),('Collapsed','False'),('Disabled','False')]:child(e,n,t)
 return e
def button(parent,caption,function,x,y,w,h,bg=0xff36516b,action='Toggle'):
 e=widget(parent,'Button',caption,x,y,w,h,bg)
 child(e,'Function',ID=function);child(e,'Action',action);return e
def script(name,lines):
 global fid
 i=fid;fid+=1;f=child(eng,'Function',ID=i,Type='Script',Name=name,Version=2)
 child(f,'Speed',FadeIn=0,FadeOut=0,Duration=0);child(f,'Direction','Forward');child(f,'RunOrder','SingleShot')
 for line in lines:child(f,'Command',quote(line,safe=''))
 return i
def scene(name,values,fade=600):
 global fid
 i=fid;fid+=1;f=child(eng,'Function',ID=i,Type='Scene',Name=name)
 child(f,'Speed',FadeIn=fade,FadeOut=fade,Duration=0)
 for fixture,d in values.items():child(f,'FixtureVal',','.join(str(x) for kv in sorted(d.items()) for x in kv),ID=fixture)
 return i
def hidden(parent,functions):
 for i in sorted(set(functions)):button(parent,'MONITOR INTERNO',i,-1000,-1000,1,1)
def header(page,title,note):
 widget(page,'Label',title,16,12,950,60,font=19)
 button(page,'PARAR FUNÇÕES',4294967295,984,12,280,60,0xff6e3b46,'StopAll')
 button(page,'BLACKOUT',4294967295,1280,12,294,60,0xff993737,'Blackout')
 widget(page,'Label',note,16,836,1558,40,font=10)
def page(title,note):
 p=frame(vc,title,0,0,1590,880);p.find(q('ShowHeader')).text='False';header(p,title,note);return p
def master(parent,x,y,w,h):
 e=widget(parent,'Slider','GERAL',x,y,w,h);e.set('WidgetStyle','Slider');e.set('InvertedAppearance','false')
 child(e,'SliderMode','GrandMaster',ValueDisplayStyle='Percentage');child(e,'Level',LowLimit=0,HighLimit=255,Value=255)
 return e

cult,detail=list(vc)
detail.set('Caption','GRUPOS DE LUZ')
byid={int(c.get('ID')):c for c in detail if c.get('ID') is not None}
for i in [4,16,28,40]:
 group=byid[i];geom(group,[16,334,652,970][[4,16,28,40].index(i)],90,302,660)
 for b in group.findall(q('Button')):
  s=b.find(q('WindowState'))
  if int(s.get('X'))>=0:
   y=int(s.get('Y'));geom(b,int(s.get('X')),35+(y-30)*1.85,98,78)
 level=group.find(q('Slider'));geom(level,230,35,60,570)
for label in detail.findall(q('Label')):
 if label.get('ID')=='1':label.set('Caption','GRUPOS DE LUZ | Cores e intensidade')
 if label.get('ID')=='66':label.set('Caption','Cores separadas: PAR INDIVIDUAIS. Posição e sincronização: MOVIMENTO. Piscar e paletas: EFEITOS.')

individual=page('PAR INDIVIDUAIS','Cada cartão controla um PAR. Uma cena de grupo/culto substitui os individuais. NÍVEL atua só neste cartão.')
palette=[('BRANCO',(0,0,0,255),0xffd5dfe8),('VERMELHO',(255,0,0,0),0xffa73535),('VERDE',(0,255,0,0),0xff31855b),('AZUL',(0,0,255,0),0xff365eaf),('ÂMBAR',(255,90,0,0),0xffb78433),('ROXO',(180,0,255,0),0xff7550a2),('TURQUESA',(0,255,180,0),0xff318e93),('ROSA',(255,0,90,0),0xffa74c77),('APAGAR',(0,0,0,0),0xff4c535e)]
individual_frames=[];individual_funcs=[]
for fx in range(10):
 f=frame(individual,f'PAR {fx+1:02} · DMX {fx*10+1:03}',16+(fx%5)*314,90+(fx//5)*366,302,350,True)
 individual_frames.append(f)
 for n,(name,col,bg) in enumerate(palette):
  d={0:179 if name!='APAGAR' else 0,1:col[0],2:col[1],3:col[2],4:col[3],**{i:0 for i in range(5,10)}}
  func=scene(f'INDIVIDUAL | PAR {fx+1:02} | {name}',{fx:d});individual_funcs.append(func)
  button(f,name,func,10+(n%2)*113,34+(n//2)*58,105,50,bg)
 s=widget(f,'Slider','NÍVEL',242,34,50,290);s.set('WidgetStyle','Slider');s.set('InvertedAppearance','false')
 child(s,'SliderMode','Submaster',ValueDisplayStyle='Percentage');child(s,'Level',LowLimit=0,HighLimit=255,Value=255)

movement=page('MOVIMENTO','CENTRALIZAR mantém a posição DMX. LIBERAR PADS encerra a centralização; prepare os pads antes de liberar.')
moveframes=[byid[i] for i in [52,54,56,58]]
for n,f in enumerate(moveframes):
 detail.remove(f);movement.append(f);geom(f,16+n*394,90,378,355)
 f.set('Caption',f'MOVE {n+1:02} · Pan / Tilt 16 bits')
 pad=f.find(q('XYPad'));geom(pad,12,34,354,305)
sync=byid[127];detail.remove(sync);movement.append(sync);geom(sync,16,460,1558,170)
for n,b in enumerate(sync.findall(q('Button'))):geom(b,12+n*386,38,374,105)
homes=[]
for n,fx in enumerate([10,11,22,23]):
 homes.append(script(f'POSIÇÃO | CENTRALIZAR MOVE {n+1:02}',[]))
home_all=script('POSIÇÃO | CENTRALIZAR TODOS',[])
allhomes=homes+[home_all]
def fill_home(i,targets):
 f=next(f for f in eng.findall(q('Function')) if f.get('ID')==str(i))
 lines=[f'Engine.stopFunction({j});' for j in [100,101,102]+[j for j in allhomes if j!=i]]
 lines+=['if (!Engine.waitTime(120)) return;']
 for fx in targets:
  for ch,val in [(8,128),(9,0),(10,128),(11,0)]:lines.append(f'Engine.setFixture({fx}, {ch}, {val}, 2000);')
 lines+=['if (Engine.waitTime(2100)) {','while (Engine.waitTime(40)) {']
 for fx in targets:
  for ch,val in [(8,128),(9,0),(10,128),(11,0)]:lines.append(f'Engine.setFixture({fx}, {ch}, {val});')
 lines+=['}','}']
 for line in lines:child(f,'Command',quote(line,safe=''))
for i,fx in zip(homes,[10,11,22,23]):fill_home(i,[fx])
fill_home(home_all,[10,11,22,23])
release=script('POSIÇÃO | LIBERAR PADS',[f'Engine.stopFunction({j});' for j in [100,101,102]+allhomes]+['Engine.waitTime(120);'])
for i in [100,101,102]:
 f=next(f for f in eng.findall(q('Function')) if f.get('ID')==str(i))
 for n,j in enumerate(allhomes):f.insert(3+n,E.Element(q('Command')));f[3+n].text=quote(f'Engine.stopFunction({j});',safe='')
center=frame(movement,'POSIÇÃO CENTRAL · não é reset mecânico',16,646,1558,175)
for n,i in enumerate(homes):button(center,f'CENTRALIZAR {n+1:02}',i,12+n*252,35,240,70)
button(center,'CENTRALIZAR TODOS',home_all,1020,35,254,70,0xff476987)
button(center,'LIBERAR PADS',release,1286,35,254,70,0xff77603f)
widget(center,'Label','Centro = 32768 / 65535. Sem acionar canal de lâmpada/reset; direção física deve ser calibrada.',12,118,1516,32,font=10)
button(cult,'CENTRALIZAR MOVES',home_all,16,790,310,40)
button(cult,'LIBERAR PADS',release,342,790,250,40)
label=cult.find(q("Label"))
for l in cult.findall(q('Label')):
 if l.get('ID')=='125':geom(l,608,790,966,40);l.set('Caption','Posição física depende da montagem. Centralizar mantém os moves até LIBERAR PADS.')

effects=page('EFEITOS E PALETAS','Escolha uma paleta estática para operação discreta. Piscar tem tempos próprios. Trocar de página não interrompe efeitos.')
blink=byid[132];detail.remove(blink);effects.append(blink);geom(blink,16,90,570,630)
for n,b in enumerate(sorted(blink.findall(q('Button')),key=lambda b:int(b.find(q('Function')).get('ID')))):
 s=b.find(q('WindowState'))
 if int(s.get('X'))>=0:geom(b,16,45+n*108,538,90)
palettes=frame(effects,'PALETAS PAR · alternância entre aparelhos',602,90,972,630,True)
looks=[('AZUL + ÂMBAR',(0,0,255,0),(255,90,0,0)),('ROXO + TURQUESA',(180,0,255,0),(0,255,180,0)),('ROSA + AZUL',(255,0,90,0),(0,0,255,0)),('BRANCO + AZUL',(0,0,0,255),(0,0,255,0)),('ÂMBAR SIMÉTRICO',(255,90,0,0),(0,0,255,0)),('ROXO SIMÉTRICO',(180,0,255,0),(0,255,180,0)),('BRANCO SUAVE',(0,0,0,255),(0,0,0,255)),('APAGAR PAR',(0,0,0,0),(0,0,0,0))]
look_funcs=[]
for n,(name,a,b) in enumerate(looks):
 vals={}
 for fx in range(10):
  col=(a if (min(fx,9-fx)%2==0 if 'SIMÉTRICO' in name else fx%2==0) else b)
  vals[fx]={0:0 if n==7 else 90 if n==6 else 140,1:col[0],2:col[1],3:col[2],4:col[3],**{ch:0 for ch in range(5,10)}}
 i=scene('PALETA PAR | '+name,vals,1500);look_funcs.append(i)
 button(palettes,name,i,16+(n%2)*474,40+(n//2)*128,458,110)
master(effects,16,736,240,84)
widget(effects,'Label','Paletas atuam nos PAR; COB, estrobos e moves mantêm suas cenas. Para uma cena completa, volte à página do culto.',280,736,1294,84)

# Intertravamento por monitores ocultos: individual cancela grupo PAR;
# grupo/paleta cancela todos os individuais, sem tornar individuais exclusivos entre si.
group_funcs={int(f.get('ID')) for f in eng.findall(q('Function')) if int(f.get('ID'))<172 and any(int(v.get('ID'))<10 for v in f.findall(q('FixtureVal')))}
group_funcs|={9,167,168,169,170}
for f in individual_frames:hidden(f,group_funcs|set(look_funcs))
hidden(byid[4],look_funcs)
hidden(palettes,group_funcs)
# Resetar posição disponível também no acesso rápido; pads precisam ser liberados explicitamente.
for p in [individual,movement]:
 # Não duplica um slider global em cada cartão; a operação do culto mantém o geral.
 pass

# Plano: duas cópias de Monitor são usadas pelo QLC+. Corrige ambas pelo mesmo centro.
for mon in eng.findall(q('Monitor')):
 for fx in mon.findall(q('FxItem')):
  i=int(fx.get('ID'))
  if i<10:x=400+i*(4200/9);z=400
  elif i in [10,11,22,23]:x=400+[10,11,22,23].index(i)*1400;z=1133.333333
  elif i in [12,13,14,15]:x=400+[12,13,14,15].index(i)*1400;z=2600
  elif i in [16,17,18,19]:x=1240+[16,17,18,19].index(i)*840;z=1866.666667
  else:x=400 if i==20 else 4600;z=1866.666667
  fx.set('XPos',f'{x:.6f}');fx.set('ZPos',f'{z:.6f}')
for mon in eng.findall(q('Monitor'))[:-1]:eng.remove(mon)

assert old_io==E.tostring(eng.find(q('InputOutputMap')))
assert old_patch==[E.tostring(f) for f in eng.findall(q('Fixture'))]
E.register_namespace('',ns);E.indent(r,space='  ')
path.write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE Workspace>\n'+E.tostring(r,encoding='utf-8')+b'\n')
print(f'5 páginas; {fid} funções; {len(individual_funcs)} cenas individuais; 8 paletas; 5 centralizações. USB/patch preservados.')
