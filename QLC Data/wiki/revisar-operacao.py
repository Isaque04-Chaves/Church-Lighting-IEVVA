"""Revisão única: fontes independentes por aparelho; ritmo somente no dimmer."""
from pathlib import Path
from copy import deepcopy
from urllib.parse import quote,unquote
import json
import xml.etree.ElementTree as E
base=Path(__file__).resolve().parents[1];path=base/'infraestrutura-24-aparelhos-centralizado.qxw'
ns='http://www.qlcplus.org/Workspace';q=lambda s:'{'+ns+'}'+s
E.register_namespace('',ns);r=E.parse(path).getroot();eng=r.find(q('Engine'));vc=r.find(q('VirtualConsole'))
assert not any(f.get('Name')=='INTERNO | MOTOR DE INTENSIDADE' for f in eng.findall(q('Function'))),'Já aplicado'
io=E.tostring(eng.find(q('InputOutputMap')));patch=[E.tostring(f) for f in eng.findall(q('Fixture'))]
original={int(f.get('ID')):deepcopy(f) for f in eng.findall(q('Function'))}
groups=[list(range(10)),list(range(12,16)),list(range(16,20)),[10,11,22,23]]
lights=sum(groups,[]);groupnames=['PAR','COB','ESTROBOS','MOVES','TODOS']
def child(p,n,text=None,**a):
 e=E.SubElement(p,q(n),{k:str(v) for k,v in a.items()});e.text=None if text is None else str(text);return e
def flatten(i):
 f=original[i];out={}
 if f.get('Type')=='Scene':
  for v in f.findall(q('FixtureVal')):
   a=list(map(int,v.text.split(',')));out[int(v.get('ID'))]=dict(zip(a[::2],a[1::2]))
 elif f.get('Type')=='Collection':
  for c in f.findall(q('Step'))+f.findall(q('Function')):
   j=int(c.text if c.text and c.text.strip() else c.get('ID'));out.update(flatten(j))
 else:raise ValueError((i,f.get('Type')))
 return out
# Keep only useful optical recipes: original manual scenes, cult selections and individual PAR.
recipes={i:flatten(i) for i in list(range(0,9))+list(range(10,19))+list(range(20,29))+list(range(30,39))+list(range(172,262))+[64,69,74,79,84,89,94,99]}
movement=set(range(100,104))|set(range(262,268))|set(range(440,452))
for f in list(eng.findall(q('Function'))):eng.remove(f)
for i in sorted(movement):eng.append(deepcopy(original[i]))
fid=500;wid=max(int(x.get('ID')) for x in vc.iter() if x.get('ID','').isdigit() and int(x.get('ID'))<4294967295)+1
def function(name,typ,i=None):
 global fid
 if i is None:i=fid;fid+=1
 f=child(eng,'Function',ID=i,Type=typ,Name=name);return f
def script(name,lines,i=None):
 f=function(name,'Script',i);f.set('Version','2');child(f,'Speed',FadeIn=0,FadeOut=0,Duration=0);child(f,'Direction','Forward');child(f,'RunOrder','SingleShot')
 for s in lines:child(f,'Command',quote(s,safe=''))
 return int(f.get('ID'))
def scene(name,fx=None,vals=None):
 f=function(name,'Scene');child(f,'Speed',FadeIn=350 if fx is not None else 0,FadeOut=0,Duration=0)
 if fx is not None:child(f,'FixtureVal',','.join(str(v) for kv in sorted(vals.items()) for v in kv),ID=fx)
 return int(f.get('ID'))
byfx={i:{'color':[],'level':[]} for i in lights};cache={};leafmaps={};levelmeta={}
def leaf(fx,kind,values):
 key=(fx,kind,tuple(sorted(values.items())))
 if key not in cache:
  i=scene(f'INTERNO | {kind.upper()} | aparelho {fx} | {len(byfx[fx][kind])+1}',fx,values);cache[key]=i;byfx[fx][kind].append(i)
  if kind=='level':levelmeta[i]=fx
 return cache[key]
for i,values in recipes.items():
 leaves=[]
 for fx,d in values.items():
  assert fx in lights
  dim=2 if fx in groups[3] else 0
  assert dim in d
  color={k:v for k,v in d.items() if k!=dim}
  if color:leaves.append(leaf(fx,'color',color))
  leaves.append(leaf(fx,'level',{dim:d[dim]}))
 leafmaps[i]=leaves
markers={fx:scene(f'INTERNO | NÍVEL aparelho {fx}') for fx in lights}
groupmarkers=[scene('INTERNO | NÍVEL '+name) for name in groupnames[:4]]
rhythmmarker=scene('INTERNO | SELETOR RITMO')
engineid=fid;fid+=1
enginecode=[
 'var levels = '+json.dumps(levelmeta)+';',
 'var markers = '+json.dumps(markers)+';',
 'var groups = '+json.dumps(groups)+';',
 'var gm = '+json.dumps(groupmarkers)+';',
 'var previous = -1; var tick = 0;',
 'while (Engine.waitTime(25)) {',
 f'  var mode = Math.round(Engine.getFunctionAttribute({rhythmmarker}, 0) * 100);',
 '  if (mode < 1 || mode > 30) mode = 0;',
 '  if (mode !== previous) { tick = 0; previous = mode; }',
 '  var target = Math.floor((mode-1)/6); var pattern = (mode-1)%6;',
 '  var selected = target===4 ? [].concat(groups[0],groups[1],groups[2],groups[3]) : (groups[target] || []);',
 '  var ms = tick * 25;',
 '  for (var key in levels) {',
 '    var id = Number(key); var fx = levels[key]; var factor = 1;',
 '    var index = selected.indexOf(fx);',
 '    if (mode && index >= 0) {',
 '      if (pattern===0) factor = ms%1300 < 650 ? 1 : 0;',
 '      else if (pattern===1) factor = ms%480 < 180 ? 1 : 0;',
 '      else if (pattern===2) factor = (1-Math.cos(2*Math.PI*(ms%2000)/2000))/2;',
 '      else if (pattern===3) factor = Math.floor(ms/450)%2 === index%2 ? 1 : 0;',
 '      else if (pattern===4) { var t=ms%1400; factor=(t<120 || (t>=280 && t<400)) ? 1 : 0; }',
 '      else factor = Math.floor(ms/200)%selected.length === index ? 1 : 0;',
 '    }',
 '    var g=0; while (g<4 && groups[g].indexOf(fx)<0) g++;',
 '    var value = factor * Engine.getFunctionAttribute(markers[fx],0) * Engine.getFunctionAttribute(gm[g],0);',
 '    Engine.setFunctionAttribute(id,0,value);',
 '  }',
 '  tick++;',
 '}',
]
script('INTERNO | MOTOR DE INTENSIDADE',enginecode,engineid)
# Every selection touches only its fixtures. Color and dimmer leaves are separate.
for i,values in recipes.items():
 stops=sum((byfx[fx]['color']+byfx[fx]['level'] for fx in values),[])
 lines=['Engine.stopOnExit(false);']+[f'Engine.stopFunction({j});' for j in stops]+['if (!Engine.waitTime(40)) return;']
 lines += [f'Engine.startFunction({j});' for j in leafmaps[i]]
 lines += [f'if (!Engine.isFunctionRunning({engineid})) Engine.startFunction({engineid});']
 script(original[i].get('Name'),lines,i)
rhythms=[]
for group,name in enumerate(groupnames):
 for k,caption in enumerate(['Pisca lento','Pisca rápido','Pulso suave','Alternado','Duplo flash','Varredura']):
  mode=group*6+k+1
  i=script('RITMO | '+name+' | '+caption,['Engine.stopOnExit(false);',f'Engine.setFunctionAttribute({rhythmmarker},0,{mode}/100);',f'if (!Engine.isFunctionRunning({engineid})) Engine.startFunction({engineid});'])
  rhythms.append((name,caption,i))
stoprhythm=script('RITMO | PARAR — manter cena',['Engine.stopOnExit(false);',f'Engine.setFunctionAttribute({rhythmmarker},0,0);']+[f'Engine.setFunctionAttribute({i},0,Engine.getFunctionAttribute({markers[fx]},0)*Engine.getFunctionAttribute({groupmarkers[next(g for g in range(4) if fx in groups[g])]},0));' for i,fx in levelmeta.items()])
# Stop all includes restoring rhythm state, avoiding a dimmer left at the dark phase.
allcurrent=[int(f.get('ID')) for f in eng.findall(q('Function')) if f.get('Type')=='Script']
stopall=script('OPERAÇÃO | PARAR TUDO',['Engine.stopOnExit(false);',f'Engine.setFunctionAttribute({rhythmmarker},0,0);']+[f'Engine.stopFunction({i});' for i in sorted(set(allcurrent)|set(cache.values())) if i!=engineid]+[f'Engine.stopFunction({engineid});']+[f'Engine.setFunctionAttribute({i},0,1);' for i in levelmeta])
def widget(p,typ,caption,x,y,w,h):
 global wid
 e=child(p,typ,Caption=caption,ID=wid);wid+=1;child(e,'WindowState',Visible='True',X=x,Y=y,Width=w,Height=h)
 a=child(e,'Appearance');child(a,'ForegroundColor',4294967295);child(a,'BackgroundColor',4279705651);child(a,'Font','Segoe UI,11,-1,5,700,0,0,0,0,0,0,0,0,0,0,1');return e
def button(p,caption,i,x,y,w,h):
 b=widget(p,'Button',caption,x,y,w,h);child(b,'Function',ID=i);child(b,'Action','Toggle');return b
# Eliminate all hidden buttons and all SoloFrame cancellation, not just the last known conflict.
removed=0
for p in vc.iter():
 if p.tag==q('SoloFrame'):p.tag=q('Frame')
 for b in list(p.findall(q('Button'))):
  g=b.find(q('WindowState'))
  if g is not None and int(g.get('X','0'))<0:p.remove(b);removed+=1
 for d in list(p.findall(q('SpeedDial'))):p.remove(d)
for p in list(vc):
 if p.get('Caption') in ['EFEITOS E PALETAS','RITMOS E PISCAS']:vc.remove(p)
# Remove obsolete color chases / pulse / redundant MOVES intensity steps; keep optical whites and off.
for p in vc.iter():
 for b in list(p.findall(q('Button'))):
  f=b.find(q('Function'));action=b.find(q('Action'))
  if action is not None and action.text=='StopAll':
   action.text='Toggle';f.set('ID',str(stopall));b.set('Caption','PARAR TUDO')
  elif f is not None and int(f.get('ID')) not in recipes and int(f.get('ID')) not in movement and int(f.get('ID'))!=4294967295:p.remove(b)
# Sliders adjust dedicated non-DMX markers: they scale dimmer leaves only.
for p in vc.iter():
 sliders=list(p.findall(q('Slider')))
 for s in sliders:
  mode=s.find(q('SliderMode'))
  if mode is None or mode.text!='Submaster':continue
  caption=p.get('Caption','');marker=None
  if caption.startswith('PAR ') and 'DMX' in caption:
   fx=int(caption.split()[1])-1;marker=markers[fx]
  elif caption.startswith('PAR LED'):marker=groupmarkers[0]
  elif caption.startswith('COB'):marker=groupmarkers[1]
  elif caption.startswith('ESTROBOS'):marker=groupmarkers[2]
  elif caption.startswith('MOVES'):marker=groupmarkers[3]
  if marker is None:p.remove(s);continue
  mode.text='Adjust';child(s,'Adjust',Attribute=0,Function=marker)
  level=s.find(q('Level'));level.set('Value','255')
# Remove now-empty timing panels and update explanatory labels.
for p in vc.iter():
 for f in list(p.findall(q('Frame'))):
  if f.get('Caption','').startswith(('TRANSIÇÃO','SEQUÊNCIA')) and not f.findall(q('Button')) and not f.findall(q('Slider')):p.remove(f)
for p in vc:
 for l in p.findall(q('Label')):
  g=l.find(q('WindowState'))
  if p.get('Caption')=='PAR INDIVIDUAIS' and g is not None and int(g.get('Y','0'))>800:l.set('Caption','Cada PAR é independente. Cenas de culto substituem o conjunto; ritmo preserva as cores.')
  if p.get('Caption')=='GRUPOS DE LUZ' and l.get('ID')=='66':l.set('Caption','Cores: GRUPOS / PAR INDIVIDUAIS. Brilho e pisca: RITMOS E PISCAS. Posição: MOVIMENTO / FOCOS.')
# Only one rhythm motor, thirty small selectors. No colored effect scenes.
page=widget(vc,'Frame','RITMOS E PISCAS',0,0,1590,880)
for name,value in [('AllowResize','False'),('ShowHeader','False'),('ShowEnableButton','False'),('Collapsed','False'),('Disabled','False')]:child(page,name,value)
widget(page,'Label','RITMOS — sobre a cena ativa, preservando todas as cores',16,10,1030,60)
button(page,'PARAR RITMO / MANTER CENA',stoprhythm,1056,10,518,60)
for row,name in enumerate(groupnames):
 widget(page,'Label',name,16,95+row*135,165,80)
 for col,(_,caption,i) in enumerate(rhythms[row*6:row*6+6]):button(page,caption,i,190+col*231,95+row*135,220,100)
widget(page,'Label','Primeiro escolha Louvor ou outra cena. Depois escolha um ritmo. Os grupos fora do ritmo mantêm a iluminação.',16,798,1558,60)
# Reposition retained manual controls into a predictable vertical list.
for p in vc:
 if p.get('Caption')!='GRUPOS DE LUZ':continue
 for frame in p.findall(q('Frame')):
  if not frame.get('Caption','').startswith(('PAR LED','COB','ESTROBOS','MOVES')):continue
  visible=frame.findall(q('Button'))
  for n,b in enumerate(sorted(visible,key=lambda b:int(b.find(q('Function')).get('ID')))):
   s=b.find(q('WindowState'));s.set('X','10');s.set('Y',str(34+n*60));s.set('Width','220');s.set('Height','52')
# Releasing pads must stop active focuses too.
for i in [103,267]:
 f=eng.find(f'{q("Function")}[@ID="{i}"]')
 for j in [441,443,445,447,449,451]:child(f,'Command',quote(f'Engine.stopFunction({j});',safe=''))
# Delete unreachable obsolete manual scenes (group MOVES level buttons retained above for now).
functions={int(f.get('ID')):f for f in eng.findall(q('Function'))}
assert len(functions)==len(eng.findall(q('Function')))
assert io==E.tostring(eng.find(q('InputOutputMap')));assert patch==[E.tostring(f) for f in eng.findall(q('Fixture'))]
assert not list(vc.iter(q('SoloFrame')))
for b in vc.iter(q('Button')):
 f=b.find(q('Function'));a=b.find(q('Action'))
 if f is not None:assert int(f.get('ID')) in functions or (int(f.get('ID'))==4294967295 and a.text=='Blackout')
assert all(len(functions[i].findall(q('FixtureVal')))==1 for i in levelmeta)
for i,fx in levelmeta.items():
 v=functions[i].find(q('FixtureVal'));assert list(map(int,v.text.split(',')))[::2]==[2 if fx in groups[3] else 0]
E.indent(r);path.write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE Workspace>\n'+E.tostring(r,encoding='utf-8')+b'\n')
audit={'recipes':{str(i):{'fixtures':list(values),'leaves':leafmaps[i]} for i,values in recipes.items()},'byfx':byfx,'levelmeta':levelmeta,'markers':markers,'groupmarkers':groupmarkers,'rhythmmarker':rhythmmarker,'engineid':engineid,'stoprhythm':stoprhythm,'stopall':stopall,'rhythms':rhythms}
(base/'wiki/revisao-operacao-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf-8')
print(f'{len(functions)} funções; {len(list(vc))} páginas; {removed} monitores removidos; {len(levelmeta)} fontes de dimmer separadas; motor {engineid}.')
