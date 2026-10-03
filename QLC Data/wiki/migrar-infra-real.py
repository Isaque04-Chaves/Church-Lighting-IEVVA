"""Migração única do mapa planejado para as fontes locais de 03/10/2026.
Não cria cópias do projeto. Executar somente sobre o mapa antigo de 134 canais.
"""
from pathlib import Path
import xml.etree.ElementTree as E
from urllib.parse import quote, unquote
import re, shutil, os

base = Path(__file__).resolve().parents[1]
project = base / 'infraestrutura-24-aparelhos-centralizado.qxw'
WN = 'http://www.qlcplus.org/Workspace'
FN = 'http://www.qlcplus.org/FixtureDefinition'
q = lambda n: '{'+WN+'}'+n
tree = E.parse(project); root = tree.getroot(); engine = root.find(q('Engine'))
fixtures = {int(f.findtext(q('ID'))): f for f in engine.findall(q('Fixture'))}
assert len(fixtures) == 24 and fixtures[0].findtext(q('Channels')) == '5', 'Migração já aplicada ou mapa inesperado'
move_ids = [10,11,22,23]
cob_ids = [12,13,14,15]
strobe_ids = [16,17,18,19]
profiles = {
 'led': ('SOG', 'SOG-1864F-1', 'Color Changer', ['Intensidade','Vermelho','Verde','Azul','Branco','Strobo','Programa automatico','Velocidade programa','Efeito borda','Velocidade borda']),
 'move': ('IEVV - perfil local', 'MOV 230W', 'Moving Head', ['Roda de cores','Shutter e strobo','Intensidade','Gobos','Prisma','Rotacao prisma','Efeito e macro','Foco','Pan','Pan fino','Tilt','Tilt fino','Velocidade movimento','Lampada e reset','CH15 - nao documentado','CH16 - nao documentado']),
 'cob': ('IEVV - perfil local','COB 400W','Color Changer',['Intensidade','LED1 quente','LED2 quente','LED1 frio','LED2 frio','Strobo','FX automaticos','Reset']),
 'estrobo': ('IEVV - perfil local','STROBO 1000W - 48+8 segmentos','Color Changer',['Intensidade','Vermelho','Verde','Azul','Branco','Cor','Modo RGB','Velocidade RGB','Modo branco','Velocidade branco','Strobo RGBW','Modo RGBW','Velocidade RGBW','Cor fundo','Tom fundo']),
 'fumaca': ('IEVV - perfil local','FOG HAZER 1500W','Other',['Ventilador','Fumaca'])
}
def sub(parent, name, text=None, **attrs):
    e=E.SubElement(parent,name,attrs)
    if text is not None: e.text=str(text)
    return e
def serialize(r, namespace, doctype, path):
    E.register_namespace('',namespace)
    E.indent(r,space='  ')
    path.write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE '+doctype.encode()+b'>\n'+E.tostring(r,encoding='utf-8')+b'\n')
for key,(manufacturer,model,typ,names) in profiles.items():
    r=E.Element('{'+FN+'}FixtureDefinition')
    c=sub(r,'Creator');sub(c,'Name','Q Light Controller Plus');sub(c,'Version','5.2.2');sub(c,'Author','Projeto Igreja - fontes locais 2026-10-03')
    sub(r,'Manufacturer',manufacturer);sub(r,'Model',model);sub(r,'Type',typ)
    for i,name in enumerate(names):
        ch=sub(r,'Channel',Name=name); group='Effect'; byte='0'; colour=None
        if name=='Intensidade': group='Intensity'
        elif name in ['Vermelho','Verde','Azul','Branco']:
            group='Intensity';colour={'Vermelho':'Red','Verde':'Green','Azul':'Blue','Branco':'White'}[name]
        elif key=='cob' and i in range(1,5): group='Intensity';colour='White'
        elif name.startswith('Pan'): group='Pan';byte='1' if 'fino' in name else '0'
        elif name.startswith('Tilt'): group='Tilt';byte='1' if 'fino' in name else '0'
        elif name=='Roda de cores':group='Colour'
        elif name=='Gobos':group='Gobo'
        elif name=='Foco':group='Beam'
        elif name=='Shutter e strobo':group='Shutter'
        elif name.startswith('Strobo'):group='Shutter'
        elif name=='Velocidade movimento':group='Speed'
        elif name in ['Reset','Lampada e reset']:group='Maintenance'
        sub(ch,'Group',group,Byte=byte)
        if colour:sub(ch,'Colour',colour)
        if key=='led' and i==6:
            for lo,hi,label in [(0,50,'Controle manual'),(51,100,'Selecao de cor'),(101,150,'Salto'),(151,200,'Gradual'),(201,250,'Pulso'),(251,255,'Som')]:sub(ch,'Capability',label,Min=str(lo),Max=str(hi))
        elif key=='led' and i==8:
            for lo,hi,label in [(0,3,'Borda desligada'),(4,50,'Funcao 1'),(51,100,'Funcao 2'),(101,150,'Funcao 3'),(151,200,'Funcao 4'),(201,255,'Funcao 5')]:sub(ch,'Capability',label,Min=str(lo),Max=str(hi))
        elif key=='move' and i==1:
            sub(ch,'Capability','Fechado - perfil FreeStyler',Min='0',Max='0')
            sub(ch,'Capability','Faixas intermediarias nao documentadas',Min='1',Max='254')
            sub(ch,'Capability','Aberto - perfil FreeStyler',Min='255',Max='255')
        else:
            known=group in ['Intensity','Pan','Tilt']
            sub(ch,'Capability','0 a 100%' if known else 'Valores 0-255; consultar fontes e validar faixas',Min='0',Max='255')
    mode=sub(r,'Mode',Name=f'{len(names)} canais')
    for i,name in enumerate(names):sub(mode,'Channel',name,Number=str(i))
    if key=='move':
        h=sub(mode,'Head')
        for i in range(16):sub(h,'Channel',i)
    path=base/'perfis-orcamento'/f'orcamento-{key}.qxf'
    serialize(r,FN,'FixtureDefinition',path)
    dest=Path(os.environ['USERPROFILE'])/'QLC+'/'Fixtures';dest.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(path,dest/path.name)

patch=[]
for fid,f in fixtures.items():
    if fid<10:key='led';address=1+10*fid
    elif fid in move_ids:key='move';address=201+16*move_ids.index(fid)
    elif fid in cob_ids:key='cob';address=345+8*cob_ids.index(fid)
    elif fid in strobe_ids:key='estrobo';address=283+15*strobe_ids.index(fid)
    else:key='fumaca';address=281 if fid==20 else 343
    man,model,typ,names=profiles[key]
    for tag,value in [('Manufacturer',man),('Model',model),('Mode',f'{len(names)} canais'),('Channels',len(names)),('Address',address-1)]: f.find(q(tag)).text=str(value)
    patch.append((fid,f.findtext(q('Name')),address,address+len(names)-1,key))

def migrated_values(fid,old,funid):
    level=old.get(0,0)
    if fid in move_ids:
        # A roda não oferece mistura RGB. Branco (posição 0 do perfil) até conhecer as faixas.
        return {0:0,1:255 if level else 0,2:level,3:0,4:0,5:0,6:0,7:0}
    if fid in cob_ids:
        warm,cool=128,128
        # Paleta real do COB: neutro, suave, quente, frio, misturas, apagado.
        palette={10:(128,128),11:(128,128),12:(255,0),13:(0,255),14:(192,64),15:(64,192),16:(255,128),17:(128,255),18:(0,0)}
        warm,cool=palette.get(funid,(128,128))
        return {0:level,1:warm,2:warm,3:cool,4:cool,5:0,6:0,7:0}
    if fid<10:return {**old,**{i:0 for i in range(5,10)}}
    if fid in strobe_ids:return {**old,**{i:0 for i in range(5,15)}}
    raise ValueError('Cena antiga de fumaça inesperada')
for f in engine.findall(q('Function')):
    funid=int(f.get('ID'))
    for v in f.findall(q('FixtureVal')):
        fid=int(v.get('ID'));a=list(map(int,v.text.split(',')));old=dict(zip(a[::2],a[1::2]))
        new=migrated_values(fid,old,funid)
        v.text=','.join(str(x) for kv in sorted(new.items()) for x in kv)
    if f.get('Type')=='Script' and funid in [100,101,102]:
        for c in f.findall(q('Command')):f.remove(c)
        master=11 if funid==101 else 10
        followers={100:[23],101:[22],102:[11,22,23]}[funid]
        lines=['Engine.stopFunction(102);'] if funid!=102 else ['Engine.stopFunction(100);','Engine.stopFunction(101);']
        addr=int(fixtures[master].findtext(q('Address')))
        lines+=['while (Engine.waitTime(40)) {',f'var pan = Engine.getChannelValue(0, {addr+8}) * 256 + Engine.getChannelValue(0, {addr+9});',f'var tilt = Engine.getChannelValue(0, {addr+10}) * 256 + Engine.getChannelValue(0, {addr+11});']
        for follower in followers:
            lines+= [f'var p = {"pan" if follower==11 else "65535 - pan"};',f'Engine.setFixture({follower}, 8, Math.floor(p / 256));',f'Engine.setFixture({follower}, 9, p % 256);',f'Engine.setFixture({follower}, 10, Math.floor(tilt / 256));',f'Engine.setFixture({follower}, 11, tilt % 256);']
        lines+=['}']
        for line in lines:sub(f,q('Command'),quote(line,safe=''))

# Substitui rótulos que prometiam RGB inexistente por funções reais.
cob_labels={10:'NEUTRO',11:'NEUTRO SUAVE',12:'QUENTE',13:'FRIO',14:'MAIS QUENTE',15:'MAIS FRIO',16:'QUENTE + FRIO',17:'FRIO + QUENTE',18:'APAGAR GRUPO',19:'VARIAR BRANCOS'}
move_labels={30:'BRANCO',31:'BRANCO SUAVE',32:'NÍVEL 25%',33:'NÍVEL 40%',34:'NÍVEL 55%',35:'NÍVEL 70%',36:'NÍVEL 85%',37:'NÍVEL 100%',38:'APAGAR GRUPO',39:'PULSO BRANCO'}
for f in engine.findall(q('Function')):
    fid=int(f.get('ID'))
    if fid in cob_labels:f.set('Name','COB | '+cob_labels[fid])
    if fid in move_labels:f.set('Name','MOVES | '+move_labels[fid])
    if fid in range(32,38):
        for v in f.findall(q('FixtureVal')):
            a=list(map(int,v.text.split(',')));d=dict(zip(a[::2],a[1::2]));d[2]=[64,102,140,179,217,255][fid-32];v.text=','.join(str(x) for kv in sorted(d.items()) for x in kv)
    if 45<=fid<=49:
        f.set('Name',f'COB | VARIAR BRANCOS | PASSO {fid-44}')
        warm,cool=[(255,0),(192,64),(128,128),(64,192),(0,255)][fid-45]
        for v in f.findall(q('FixtureVal')):
            d={0:255,1:warm,2:warm,3:cool,4:cool,5:0,6:0,7:0}
            v.text=','.join(str(x) for kv in sorted(d.items()) for x in kv)
    if 55<=fid<=59:
        f.set('Name',f'MOVES | PULSO BRANCO | PASSO {fid-54}')
        for v in f.findall(q('FixtureVal')):
            a=list(map(int,v.text.split(',')));d=dict(zip(a[::2],a[1::2]));d[2]=[64,128,191,128,64][fid-55]
            v.text=','.join(str(x) for kv in sorted(d.items()) for x in kv)
for frame in root.iter(q('SoloFrame')):
    if frame.get('ID') in ['16','40']:
        labels=cob_labels if frame.get('ID')=='16' else move_labels
        for b in frame.findall(q('Button')):
            fn=b.find(q('Function'))
            if fn is not None and int(fn.get('ID')) in labels:
                fid=int(fn.get('ID'));b.set('Caption',labels[fid])
                # Neutral backgrounds for white-only fixtures.
                b.find(q('Appearance')).find(q('BackgroundColor')).text='5596532'
for label in root.iter(q('Label')):
    caption=label.get('Caption','')
    if 'RGBW' in caption:label.set('Caption',caption.replace('RGBW','PAR/estrobo RGBW · COB quente/frio · moves roda de cores'))
    if 'Todos os grupos em branco' in caption:label.set('Caption','PAR/estrobos brancos · COB neutros · moves abertos')

# Layout frontal por barras: 1A PAR, 1B moves, 2 estrobos/fumaça, 3 COB.
for fx in engine.find(q('Monitor')).findall(q('FxItem')):
    fid=int(fx.get('ID'))
    if fid<10:x=250+fid*500;z=350
    elif fid in move_ids:x=850+move_ids.index(fid)*1100;z=1000
    elif fid in strobe_ids:x=1300+strobe_ids.index(fid)*800;z=1750
    elif fid in cob_ids:x=850+cob_ids.index(fid)*1100;z=2650
    else:x=250 if fid==20 else 4750;z=1750
    fx.set('XPos',str(x));fx.set('ZPos',str(z))

serialize(root,WN,'Workspace',project)
# Validação integral das referências e limites de canais após a escrita.
again=E.parse(project).getroot();eng=again.find(q('Engine'));used=set()
for fid,name,start,end,key in patch:
    slots=set(range(start,end+1));assert not used&slots and 1<=start<=end<=512;used|=slots
for v in again.iter(q('FixtureVal')):
    fid=int(v.get('ID'));nums=list(map(int,v.text.split(',')));assert len(nums)%2==0
    for ch,val in zip(nums[::2],nums[1::2]):assert 0<=ch<int(fixtures[fid].findtext(q('Channels'))) and 0<=val<=255
function_ids={f.get('ID') for f in eng.findall(q('Function'))}
for f in eng.findall(q('Function')):
    for step in f.findall(q('Step')):assert step.text in function_ids
for b in again.iter(q('Button')):
    fn=b.find(q('Function'))
    if fn is not None:assert fn.get('ID') in function_ids or fn.get('ID')=='4294967295'

doc=['# Equipamentos e endereços DMX','', '[Início](../README.md) · [Fontes e pendências](07-fontes-infra-real.md)','', 'Mapa migrado em 03/10/2026 a partir dos arquivos do pastor e das fotos locais. 24 aparelhos; **260 canais ocupados**, último endereço 376. Universo 1.','', '| Aparelho | Início | Fim | Perfil |','| --- | --- | --- | --- |']
for fid,name,start,end,key in sorted(patch,key=lambda x:x[2]):doc.append(f'| {name} | {start:03} | {end:03} | {profiles[key][1]} / {len(profiles[key][3])} CH |')
doc+=['','Reservas: **101–200** (10 PAR futuros), **265–280** (espaço liberado pela correção dos moves para 16 CH), **377–512** (expansão). Nenhum aparelho virtual foi criado nas reservas.','', '## Canais relativos','']
for key,(_,model,_,names) in profiles.items():
    doc+=['### '+model,'','| Canal | Função |','| --- | --- |']+[f'| {i+1} | {name} |' for i,name in enumerate(names)]+['']
doc+=['## Instalação','',r'Perfis ativos: `perfis-orcamento/*.qxf`, instalados diretamente em `C:\Users\Windows\QLC+\Fixtures`. Reinicie o QLC+ para recarregar a biblioteca.','', 'Layout frontal: PAR no fundo (1A), moves na barra 1B, estrobos e fumaça na barra 2, COB na frente (3). A escala 2D é esquemática.','', 'PC → USB → SL1000 → DMX → splitter 1/8. Saídas 1–4 para barras 1A, 1B, 2 e 3; terminador no último aparelho de cada linha. O splitter replica o Universo 1. A saída USB deve ser selecionada quando a interface estiver conectada.']
(base/'wiki/03-equipamentos-dmx.md').write_text('\n'.join(doc)+'\n',encoding='utf-8')
print(f'Migrado: {len(fixtures)} aparelhos, {len(used)} canais, {len(function_ids)} funções. Referências e canais válidos.')
