"""Console nativa: cores independentes, faders DMX e máscaras de intensidade.
Sem --publicar, gera somente candidato temporário sem saída física.
"""
from pathlib import Path
from copy import deepcopy
from urllib.parse import quote
import argparse,json,xml.etree.ElementTree as E
base=Path(__file__).resolve().parents[1];main=base/'infraestrutura-24-aparelhos-centralizado.qxw'
args=argparse.ArgumentParser();args.add_argument('--publicar',action='store_true');opts=args.parse_args()
ns='http://www.qlcplus.org/Workspace';q=lambda s:'{'+ns+'}'+s;E.register_namespace('',ns)
old=E.parse(main).getroot();oldeng=old.find(q('Engine'))
r=E.Element(q('Workspace'),CurrentWindow='VC');r.append(deepcopy(old.find(q('Creator'))));eng=E.SubElement(r,q('Engine'))
for item in oldeng:
 if item.tag!=q('Function'):eng.append(deepcopy(item))
vc=E.SubElement(r,q('VirtualConsole'));fid=0;wid=1
groups={'PAR':list(range(10)),'COB':list(range(12,16)),'ESTROBOS':list(range(16,20)),'MOVES':[10,11,22,23]};lights=sum(groups.values(),[])
fixture={int(f.findtext(q('ID'))):f for f in eng.findall(q('Fixture'))}
def ch(p,n,text=None,**a):
 x=E.SubElement(p,q(n),{k:str(v) for k,v in a.items()});x.text=None if text is None else str(text);return x
def func(name,typ,path,hidden=False):
 global fid
 f=ch(eng,'Function',ID=fid,Name=name,Type=typ,Path=path);fid+=1
 if hidden:f.set('Hidden','True')
 return f
def scene(name,values,path='Cores',mask=False,fade=0,hidden=False):
 f=func(name,'Scene',path,hidden)
 if mask:f.set('BlendMode','Mask')
 ch(f,'Speed',FadeIn=fade,FadeOut=0,Duration=0)
 for fx,d in values.items():ch(f,'FixtureVal',','.join(str(x) for kv in sorted(d.items()) for x in kv),ID=fx)
 return int(f.get('ID'))
def script(name,lines,path='Operacao'):
 f=func(name,'Script',path);f.set('Version','2');ch(f,'Speed',FadeIn=0,FadeOut=0,Duration=0);ch(f,'Direction','Forward');ch(f,'RunOrder','SingleShot')
 for line in lines:ch(f,'Command',quote(line,safe=''))
 return int(f.get('ID'))
def fill(i,lines):
 f=eng.find(f'{q("Function")}[@ID="{i}"]')
 for c in list(f.findall(q('Command'))):f.remove(c)
 for line in lines:ch(f,'Command',quote(line,safe=''))
def dim(fx):return 2 if fx in groups['MOVES'] else 0
palettes={
 'PAR': [('BRANCO',(0,0,0,255),'b7c4cd'),('AMBAR',(150,38,0,0),'936830'),('AZUL',(0,0,255,0),'264e86'),('ROXO',(155,0,255,0),'644789'),('VERMELHO',(255,0,0,0),'91424b'),('VERDE',(0,255,0,0),'34715a'),('ROSA',(255,0,95,0),'924366'),('APAGAR',(0,0,0,0),'34404b')],
 'COB':[('QUENTE',(255,255,0,0),'936830'),('NEUTRO',(190,190,190,190),'839098'),('FRIO',(0,0,255,255),'426d85'),('APAGAR',(0,0,0,0),'34404b')],
 'ESTROBOS':[('BRANCO',(0,0,0,255),'b7c4cd'),('AZUL',(0,0,255,0),'264e86'),('ROXO',(155,0,255,0),'644789'),('APAGAR',(0,0,0,0),'34404b')],
 'MOVES':[('BRANCO',(1,),'8597a5'),('APAGAR',(0,),'34404b')]
}
def optical(fx,col):
 if fx in groups['PAR']:return {1:col[0],2:col[1],3:col[2],4:col[3],5:0,6:0,7:0,8:0,9:0}
 if fx in groups['COB']:return {1:col[0],2:col[1],3:col[2],4:col[3],5:0,6:0}
 if fx in groups['ESTROBOS']:return {1:col[0],2:col[1],3:col[2],4:col[3],**{i:0 for i in range(5,15)}}
 return {0:0,1:255 if col[0] else 0,3:0,4:0,5:0,6:0,7:0}
cache={};sources={fx:[] for fx in lights};paletteids={}
def color(fx,col,label):
 values=optical(fx,col);key=(fx,tuple(sorted(values.items())))
 if key not in cache:
  g=next(g for g in groups if fx in groups[g]);i=scene(f'{fixture[fx].findtext(q("Name"))} / {label}',{fx:values},'Cores/'+g,fade=250);cache[key]=i;sources[fx].append(i)
 return cache[key]
for g,fixtures in groups.items():
 for fx in fixtures:
  for name,col,bg in palettes[g]:paletteids[(fx,name)]=color(fx,col,name)
cues={}
for cue in ['RECEPCAO','LOUVOR','PREGACAO','ORACAO','AVISOS','ENCERRAMENTO','LUZ BRANCA','APAGAR LUZES']:
 vals={}
 for fx in lights:
  g=next(g for g in groups if fx in groups[g]);idx=groups[g].index(fx)
  if cue=='APAGAR LUZES':col=(0,) if g=='MOVES' else (0,0,0,0)
  elif g=='PAR':
   col={'RECEPCAO':(110,30,0,0),'LOUVOR':(0,0,255,0) if idx%2==0 else (155,0,255,0),'PREGACAO':(45,10,0,0),'ORACAO':(35,0,65,0),'AVISOS':(110,30,0,0),'ENCERRAMENTO':(0,130,95,0),'LUZ BRANCA':(0,0,0,255)}[cue]
  elif g=='COB':col={'RECEPCAO':(110,110,80,80),'LOUVOR':(190,190,0,0),'PREGACAO':(255,255,0,0),'ORACAO':(95,95,0,0),'AVISOS':(190,190,140,140),'ENCERRAMENTO':(150,150,100,100),'LUZ BRANCA':(220,220,220,220)}[cue]
  elif g=='ESTROBOS':col=(0,0,95,0) if cue=='LOUVOR' else (0,0,0,180) if cue=='LUZ BRANCA' else (0,0,0,0)
  else:col=(1,) if cue in ['LOUVOR','LUZ BRANCA'] else (0,)
  vals[fx]=color(fx,col,cue)
 cues[cue]=vals
# Finite selection commands only. No runtime marker attributes, no intensity scripts.
commands={};commandvalues={}
for cue,vals in cues.items():
 i=script(cue,[],'Culto');commands[cue]=i;commandvalues[i]=vals
groupcommands={}
for g,fixtures in groups.items():
 for name,col,bg in palettes[g]:
  i=script(g+' / '+name,[],'Grupos/'+g);groupcommands[(g,name)]=i;commandvalues[i]={fx:paletteids[(fx,name)] for fx in fixtures}
for i,vals in commandvalues.items():
 lines=['Engine.stopOnExit(false);']+[f'Engine.stopFunction({j});' for j in commandvalues if j!=i]
 lines += [f'Engine.stopFunction({j});' for fx in vals for j in sources[fx]]
 lines+=['if (!Engine.waitTime(40)) return;']+[f'Engine.startFunction({j});' for j in vals.values()]+['if (!Engine.waitTime(40)) return;',f'Engine.stopFunction({i});']
 fill(i,lines)
# Native masks multiply dimmer only. They never contain RGB, shutter or movement channels.
maskcache={};maskids=[];chasers={};effects={}
patternnames=['PISCA LENTO','PISCA RAPIDO','PULSO SUAVE','ALTERNADO','DUPLO FLASH','VARREDURA']
def mask(fixtures,levels):
 vals={fx:{dim(fx):levels[n]} for n,fx in enumerate(fixtures)};key=tuple((fx,levels[n]) for n,fx in enumerate(fixtures))
 if key not in maskcache:
  i=scene('Passo de intensidade '+str(len(maskcache)+1),vals,'Interno/Ritmos',True,hidden=True);maskcache[key]=i;maskids.append(i)
 return maskcache[key]
for g,fixtures in list(groups.items())+[('TODOS',lights)]:
 n=len(fixtures);on=[255]*n;off=[0]*n
 patterns=[[(on,650),(off,650)],[(on,180),(off,300)],[( [v]*n,100) for v in [0,10,37,79,127,176,217,245,255,245,217,176,127,79,37,10]], [([255 if i%2==phase else 0 for i in range(n)],450) for phase in [0,1]],[(on,120),(off,160),(on,120),(off,1000)],[([255 if i==j else 0 for i in range(n)],200) for j in range(n)]]
 for name,steps in zip(patternnames,patterns):
  f=func(g+' / '+name,'Chaser','Interno/Ritmos',True);ci=int(f.get('ID'));chasers[(g,name)]=ci
  ch(f,'Speed',FadeIn=0,FadeOut=0,Duration=500);ch(f,'Direction','Forward');ch(f,'RunOrder','Loop');ch(f,'SpeedModes',FadeIn='PerStep',FadeOut='PerStep',Duration='PerStep')
  for k,(levels,hold) in enumerate(steps):ch(f,'Step',mask(fixtures,levels),Number=k,FadeIn=0,Hold=hold,FadeOut=0)
  effects[(g,name)]=script(g+' / '+name,[],'Ritmos/'+g)
for key,i in effects.items():
 ci=chasers[key];fill(i,[f'Engine.stopFunction({j});' for j in effects.values() if j!=i]+[f'Engine.stopFunction({j});' for j in chasers.values()]+['if (!Engine.waitTime(60)) return;',f'Engine.startFunction({ci});','if (!Engine.waitTime(80)) return;',f'while (Engine.isFunctionRunning({ci})) {{ if (!Engine.waitTime(80)) return; }}'])
stopfx=script('PARAR EFEITOS',[],'Operacao');fill(stopfx,[f'Engine.stopFunction({i});' for i in effects.values()]+[f'Engine.stopFunction({i});' for i in chasers.values()]+['if (!Engine.waitTime(120)) return;'])
# Apagar also releases effects, so the next scene starts static.
f=eng.find(f'{q("Function")}[@ID="{commands["APAGAR LUZES"]}"]');first=f.find(q('Command'));ix=list(f).index(first)
for j in reversed(list(effects.values())+list(chasers.values())):
 c=E.Element(q('Command'));c.text=quote(f'Engine.stopFunction({j});',safe='');f.insert(ix,c)
homes={}
for fx in groups['MOVES']:homes[fx]=scene('CENTRALIZAR '+fixture[fx].findtext(q('Name')),{fx:{8:128,9:0,10:128,11:0}},'Movimento',fade=1500)
homeall=scene('CENTRALIZAR OS QUATRO',{fx:{8:128,9:0,10:128,11:0} for fx in groups['MOVES']},'Movimento',fade=1500)
focus={name:scene('CALIBRAR / '+name,{},'Calibracao',fade=1500) for name in ['MINISTRO','IGREJA','MUSICOS','PULPITO','CENTRO DO ALTAR','LATERAIS']}
manual=script('CONTROLE MANUAL', [f'Engine.stopFunction({i});' for i in list(homes.values())+[homeall]+list(focus.values())]+['if (!Engine.waitTime(120)) return;'], 'Movimento')
# Visual console: 4 pages, consistent header and generous spacing.
BG='111b25';PANEL='1b2936';TEXT='e9eff3';MUTED='9aafbc';ACCENT='39b8a6'
def argb(h):return str(int('ff'+h,16))
def widget(parent,typ,caption,x,y,w,h,bg=PANEL,fg=TEXT,size=11):
 global wid
 x,y,w,h=[round(v*0.84) for v in (x,y,w,h)];size=max(9,round(size*0.9))
 z=ch(parent,typ,ID=wid,Caption=caption);wid+=1;ch(z,'WindowState',Visible='True',X=x,Y=y,Width=w,Height=h)
 a=ch(z,'Appearance');ch(a,'ForegroundColor',argb(fg));ch(a,'BackgroundColor',argb(bg));ch(a,'Font',f'Segoe UI,{size},-1,5,600,0,0,0,0,0,0,0,0,0,0,1');return z
def frame(parent,caption,x,y,w,h,solo=False,bg=PANEL,header=False,disabled=False):
 z=widget(parent,'SoloFrame' if solo else 'Frame',caption,x,y,w,h,bg)
 for n,t in [('AllowResize','False'),('ShowHeader',str(header)),('ShowEnableButton','False'),('Collapsed','False'),('Disabled',str(disabled))]:ch(z,n,t)
 return z
def label(parent,text,x,y,w,h,size=11,fg=MUTED,bg=BG):return widget(parent,'Label',text,x,y,w,h,bg,fg,size)
buttonids={};sliderids={};pageids={};padids={}
def button(parent,text,i,x,y,w,h,bg='304557',fg=TEXT,size=11,action='Toggle'):
 z=widget(parent,'Button',text,x,y,w,h,bg,fg,size);ch(z,'Function',ID=i);ch(z,'Action',action);buttonids.setdefault(str(i),[]).append(int(z.get('ID')));return z
def page(name,title,subtitle):
 p=frame(vc,name,0,0,1440,820,bg=BG);pageids[name]=int(p.get('ID'))
 label(p,title,22,15,700,36,20,TEXT);label(p,subtitle,22,51,780,24,10)
 button(p,'PARAR EFEITOS',stopfx,914,19,235,45,'2d514f');button(p,'BLACKOUT',4294967295,1163,19,255,45,'733f48',action='Blackout')
 label(p,'IEVV  /  PERFIS REAIS  /  UNIVERSO 1',22,794,900,20,9)
 return p
def slider(parent,text,x,y,w,h,fx=None,group=None,gm=False):
 z=widget(parent,'Slider',text,x,y,w,h,'253b4b',TEXT,11);z.set('WidgetStyle','Slider');z.set('InvertedAppearance','false')
 ch(z,'SliderMode','GrandMaster' if gm else 'Submaster' if group else 'Level',ValueDisplayStyle='Percentage')
 value=255 if fx is None else 179 if fx in groups['PAR'] else 204 if fx in groups['COB'] else 128 if fx in groups['ESTROBOS'] else 100
 lv=ch(z,'Level',LowLimit=0,HighLimit=255,Value=value)
 if fx is not None:ch(lv,'Channel',dim(fx),Fixture=fx);sliderids[str(fx)]=int(z.get('ID'))
 elif group:sliderids[group]=int(z.get('ID'))
 else:sliderids['GERAL']=int(z.get('ID'))
 return z
def effectrow(parent,g,x,y,w,h,cols=6):
 for k,name in enumerate(patternnames):button(parent,name,effects[(g,name)],x+(k%cols)*(w+10),y+(k//cols)*(h+10),w,h,'254f58',size=10)
p=page('CULTO','ILUMINACAO / CULTO','Escolha a cena. Os faders mantêm os níveis definidos pelo operador.')
label(p,'01  MOMENTOS DO CULTO',22,92,900,32,12,ACCENT)
descs=['Acolhida em tons quentes','Azul e roxo para o louvor','Frente clara, fundo discreto','Ambiente suave e acolhedor','Luz clara para comunicados','Saída em verde e azul','Conferência de toda a luz','Encerra luz e efeitos']
for k,((name,i),desc) in enumerate(zip(commands.items(),descs)):
 x=22+(k%4)*302;y=138+(k//4)*151
 card=frame(p,name,x,y,286,131)
 button(card,name,i,10,10,266,71,'344b5e' if k!=7 else '733f48',size=15)
 label(card,desc,12,86,262,32,10,MUTED,PANEL)
label(p,'02  RITMO SOBRE A CENA / TODOS OS APARELHOS',22,461,1100,30,12,ACCENT)
effectrow(p,'TODOS',22,511,390,65,3)
label(p,'O ritmo conserva as cores. Para encerrar o pisca, use PARAR EFEITOS.',22,681,1174,40,11)
label(p,'Ajustes individuais: PAR LED e OUTRAS LUZES. Direções: MOVIMENTO.',22,731,1174,35,11)
master=frame(p,'MASTER',1244,91,174,680);label(master,'GERAL',12,16,150,38,15,TEXT,PANEL);slider(master,'NIVEL',35,72,104,536,gm=True)
p=page('PAR LED','PAR LED / CORES E NIVEIS','Cada cartão altera somente um PAR. O nível do grupo fica no canto inferior direito.')
effectrow(p,'PAR',22,87,224,40)
for n,fx in enumerate(groups['PAR']):
 card=frame(p,f'PAR {n+1:02}',22+(n%5)*281,143+(n//5)*201,272,188,solo=True)
 label(card,f'PAR {n+1:02}   /   DMX {fx*10+1:03}',10,4,252,27,11,TEXT,PANEL)
 for k,(name,col,bg) in enumerate(palettes['PAR']):button(card,name,paletteids[(fx,name)],10+(k%2)*130,36+(k//2)*35,122,28,bg,'16232b' if name=='BRANCO' else TEXT,10)
 # Only sources of this exact PAR participate in its local exclusivity.
 # This releases a custom cult color when the operator chooses a manual color/off.
 visible={paletteids[(fx,name)] for name,_,_ in palettes['PAR']}
 for i in sources[fx]:
  if i not in visible:button(card,'Cor da cena deste PAR',i,-1000,-1000,1,1)
levels=frame(p,'NIVEIS PAR',22,558,1396,220)
label(levels,'INTENSIDADE INDIVIDUAL',16,8,1060,23,10,MUTED,PANEL)
for n,fx in enumerate(groups['PAR']):slider(levels,f'PAR {n+1:02}',15+n*111,39,86,163,fx=fx)
label(levels,'GRUPO PAR',1200,8,175,23,11,ACCENT,PANEL);slider(levels,'TODOS OS PAR',1224,39,119,163,group='PAR')
p=page('OUTRAS LUZES','COB / ESTROBOS / MOVES','Cores e níveis por grupo. Os efeitos alteram somente o dimmer do grupo escolhido.')
for gi,g in enumerate(['COB','ESTROBOS','MOVES']):
 panel=frame(p,g,22+gi*470,102,456,676);label(panel,g,18,12,418,35,18,TEXT,PANEL)
 for k,(name,col,bg) in enumerate(palettes[g]):button(panel,name,groupcommands[(g,name)],18+(k%2)*215,62+(k//2)*57,205,47,bg,'16232b' if name=='BRANCO' else TEXT,11)
 if g=='MOVES':label(panel,'Direção dos feixes: página MOVIMENTO',18,117,418,48,10,MUTED,PANEL)
 lv=frame(panel,'NIVEIS '+g,12,189,432,225,bg='233441')
 for k,fx in enumerate(groups[g]):slider(lv,str(k+1).zfill(2),10+k*77,35,62,176,fx=fx)
 label(lv,'APARELHOS',12,3,290,27,10,MUTED,'233441');slider(lv,'GRUPO',332,35,83,176,group=g)
 label(panel,'RITMOS / CORES PRESERVADAS',18,433,418,30,11,ACCENT,PANEL);effectrow(panel,g,18,477,205,49,2)
p=page('MOVIMENTO','MOVES / POSICAO DOS FEIXES','Clique CONTROLE MANUAL para usar os pads. Centralizar é uma posição DMX, não um reset mecânico.')
for n,fx in enumerate(groups['MOVES']):
 card=frame(p,'MOVE '+str(n+1),22+n*351,103,342,338);label(card,'MOVE '+str(n+1).zfill(2),12,4,318,29,13,TEXT,PANEL)
 pad=widget(card,'XYPad','PAN / TILT',12,43,318,279,'253b4b');pad.set('InvertedAppearance','0');pf=ch(pad,'Fixture',ID=fx,Head=0)
 for axis in ['X','Y']:ch(pf,'Axis',ID=axis,LowLimit=0,HighLimit=1,Reverse='False')
 ch(pad,'Window',hMin=0,hMax=255,vMin=0,vMax=255);ch(pad,'Pan',Position=127.5);ch(pad,'Tilt',Position=127.5);padids[str(fx)]=int(pad.get('ID'))
 button(p,f'CENTRALIZAR {n+1:02}',homes[fx],22+n*351,455,342,45,'304557')
button(p,'CENTRALIZAR OS QUATRO',homeall,22,518,688,45,'355563',size=13)
button(p,'CONTROLE MANUAL / LIBERAR FOCOS',manual,726,518,692,45,'2d514f',size=13)
label(p,'FOCOS / AGUARDANDO INSTALACAO E CALIBRACAO',22,588,1396,30,12,ACCENT)
ff=frame(p,'FOCOS - CALIBRAR',22,632,1396,119,disabled=True)
for k,(name,i) in enumerate(focus.items()):button(ff,name+' / CALIBRAR',i,12+(k%3)*461,12+(k//3)*50,447,41,'34404b',MUTED,11)
label(p,'Os seis destinos estão preparados e desabilitados até receberem posições reais.',22,759,1396,30,10)
# XML and fixture/output preservation.
assert [E.tostring(x) for x in eng.findall(q('Fixture'))]==[E.tostring(x) for x in oldeng.findall(q('Fixture'))]
assert E.tostring(eng.find(q('InputOutputMap')))==E.tostring(oldeng.find(q('InputOutputMap')))
meta={'functions':fid,'widgets':wid-1,'sources':sources,'palette':{str(fx)+':'+name:i for (fx,name),i in paletteids.items()},'cues':commands,'cue_values':cues,'groups':groups,'group_commands':{g+':'+n:i for (g,n),i in groupcommands.items()},'effects':{g+':'+n:i for (g,n),i in effects.items()},'chasers':{g+':'+n:i for (g,n),i in chasers.items()},'masks':maskids,'stop_effects':stopfx,'homes':homes,'home_all':homeall,'manual':manual,'focus':focus,'buttons':buttonids,'sliders':sliderids,'pages':pageids,'pads':padids,'addresses':{i:int(f.findtext(q('Address'))) for i,f in fixture.items()}}
E.indent(r)
def save(root,path):path.write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE Workspace>\n'+E.tostring(root,encoding='utf-8')+b'\n')
session=json.loads((base/'wiki/native-test-session.json').read_text(encoding='utf-8-sig'));temp=Path(session['temp']);save(r,temp/'candidate-with-original-output.xml')
test=deepcopy(r);tio=test.find(q('Engine')).find(q('InputOutputMap'))
for x in list(tio):
 if x.tag==q('Universe'):
  for c in list(x):x.remove(c)
 elif x.tag!=q('BeatGenerator'):tio.remove(x)
save(test,temp/'rebuilt-test.qxw')
(base/'wiki/console-nativa-audit.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf-8')
if opts.publicar:save(r,main)
print(json.dumps({'functions':fid,'widgets':wid-1,'pages':4,'test':str(temp/'rebuilt-test.qxw'),'published':opts.publicar}))
