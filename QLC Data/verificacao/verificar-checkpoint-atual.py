"""Protege as dez posições atuais, sem alegar conferência física não confirmada."""
from pathlib import Path
from lxml import etree as E
import hashlib,json,argparse,zipfile,tempfile,sys
from copy import deepcopy
from urllib.parse import unquote
BASE=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(BASE))
from ressonancia.integracao import MIRROR, original_emitter, original_router
# Mapa portátil gravado em 59d8600. Hash do InputOutputMap completo em C14N
# sem espaços de indentação. Não é o hash de uma interface USB conectada.
PORTABLE_IO_SHA256='3b2438742ddc9e4188539c1e5e6c478a39b275997a27edfd382011f903c21bc4'

def snapshot(project):
 r=E.parse(str(project),E.XMLParser(remove_blank_text=True));n={'q':r.getroot().nsmap[None]};h=lambda b:hashlib.sha256(b).hexdigest();canon=lambda x:E.tostring(x,method='c14n')
 return {'limites':{str(i):dict(r.xpath('//q:Slider[@ID=$id]/q:Level',namespaces=n,id=str(i))[0].attrib)for i in range(2004,2037)},'vinculos_memorias':{str(i):[dict(c.attrib,canal=c.text)for c in r.xpath('//q:Slider[@ID=$id]/q:Level/q:Channel',namespaces=n,id=str(i))]for i in range(800,880)},'chamadas_focos':{str(i):h(canon(r.find('q:Engine/q:Function[@ID="%d"]'%i,n)))for i in list(range(855,863))+[874,875]},'memorias':{str(i):dict(r.xpath('//q:VirtualConsole//*[@ID=$id and @Caption]/q:Level',namespaces=n,id=str(i))[0].attrib)for i in range(800,880)},'roteador_sha256':h(canon(r.find('q:Engine/q:Function[@ID="643"]',n))),'fixtures_sha256':h(b''.join(canon(x)for x in r.findall('q:Engine/q:Fixture',n))),'saidas_sha256':h(canon(r.find('q:Engine/q:InputOutputMap',n))),'perfis_sha256':{p.name:h(p.read_bytes())for p in sorted((BASE/'perfis-orcamento').glob('*.qxf'))}}
def verify(project, checkpoint=None):
 directory=Path(checkpoint) if checkpoint else BASE/'calibracao/2026-11-04-bcb3326'
 m=json.loads((directory/'mapa.json').read_text())
 backup=directory/'projeto-e-perfis.zip'
 if not backup.is_file() or hashlib.sha256(backup.read_bytes()).hexdigest()!=m['backup_sha256']:
  raise ValueError('Backup do checkpoint ausente ou com SHA256 divergente')
 try:
  with zipfile.ZipFile(backup) as z:
   names=z.namelist()
   if len(names)!=len(set(names)) or set(names)!=set(m['arquivos_sha256']):
    raise ValueError('Lista de arquivos do backup diverge do checkpoint')
   for name,digest in m['arquivos_sha256'].items():
    if hashlib.sha256(z.read(name)).hexdigest()!=digest:
     raise ValueError('Arquivo do backup com SHA256 divergente: '+name)
   reference=E.fromstring(z.read('infraestrutura-iluminacao-igreja-univ1.qxw'),E.XMLParser(remove_blank_text=True))
   ns={'q':reference.nsmap[None]}
   fixtures=[f for f in reference.findall('q:Engine/q:Fixture',ns) if f.findtext('q:Name',namespaces=ns) not in {'PAR LED 17','PAR LED 18','PAR LED 19','PAR LED 20'}]
   active_digest=hashlib.sha256(b''.join(E.tostring(f,method='c14n') for f in fixtures)).hexdigest()
 except (zipfile.BadZipFile,RuntimeError,KeyError) as exc:
  raise ValueError('Backup do checkpoint inválido') from exc
 # Normalize only the explicitly authorized A/B extension; the original router stays exact.
 marking=BASE/'calibracao/extensao-marcacao-ab.json'
 current=E.parse(str(project));cn={'q':current.getroot().nsmap[None]}
 channels=176
 portable=False
 added=[f for f in current.findall('q:Engine/q:Fixture',cn) if f.findtext('q:ID',namespaces=cn) in {'40','41'}]
 if added:
  extension=json.loads(marking.read_text())
  bank_ids={f.findtext('q:ID',namespaces=cn) for f in added}
  if bank_ids not in ({'40','41'},{'41'}):raise ValueError('Bancos de posição incompletos')
  bank_names={40:'INTERNO - MARCACAO A',41:'INTERNO - MARCACAO B E TEMPOS' if '40' in bank_ids else 'INTERNO - PEDIDOS DE POSICAO'}
  template=next(f for f in current.findall('q:Engine/q:Fixture',cn) if f.findtext('q:ID',namespaces=cn)=='39')
  for fixture in added:
   i=int(fixture.findtext('q:ID',namespaces=cn));expected_fixture=deepcopy(template)
   for tag,value in [('ID',i),('Name',bank_names[i]),('Address',176+(i-40)*12)]:expected_fixture.find('q:'+tag,cn).text=str(value)
   canon=lambda x:E.tostring(E.fromstring(E.tostring(x),E.XMLParser(remove_blank_text=True)),method='c14n')
   if canon(fixture)!=canon(expected_fixture):raise ValueError('Banco interno de posição alterado')
   fixture.getparent().remove(fixture)
  telemetry=current.find('.//q:Fixture[q:ID="42"]',cn)
  if telemetry is not None:
   expected_telemetry=deepcopy(template)
   for tag,value in [('ID','42'),('Name','INTERNO - ESTADO DA OPERACAO'),('Address','200')]:expected_telemetry.find('q:'+tag,cn).text=value
   if canon(telemetry)!=canon(expected_telemetry):raise ValueError('Banco interno de estado diverge')
   telemetry.getparent().remove(telemetry)
  new_banks=[(43,212,'INTERNO - CORREDOR CENTRAL'),(44,224,'INTERNO - PEDIDOS DE SELECAO'),(45,236,'INTERNO - FEEDBACK DE SELECAO')]
  present=[]
  for identifier,address,name in new_banks:
   bank=current.find('.//q:Fixture[q:ID="%d"]'%identifier,cn)
   if bank is None:continue
   expected_bank=deepcopy(template)
   for tag,value in [('ID',identifier),('Name',name),('Address',address)]:expected_bank.find('q:'+tag,cn).text=str(value)
   if canon(bank)!=canon(expected_bank):raise ValueError('Banco interno adicional diverge: '+str(identifier))
   bank.getparent().remove(bank);present.append(identifier)
  if present and present!=[43,44,45]:raise ValueError('Bancos internos adicionais incompletos')
  # O banco 45 termina no canal 248, mas o banco 47 pode ocupar 257–268.
  # Valide o endereço e os 12 canais antes de calcular o alcance do Loopback.
  channels=248 if present else 212 if telemetry is not None else 200
  io=current.find('q:Engine/q:InputOutputMap',cn)
  if io is None:raise ValueError('Mapa de entradas e saídas ausente')
  portable=hashlib.sha256(canon(io)).hexdigest()==PORTABLE_IO_SHA256
  resonance=current.find('.//q:Engine/q:Function[@ID="960"]',cn) is not None
  if resonance:
   room=current.find('.//q:InputOutputMap/q:Universe[@ID="4"]',cn)
   if room is None or len(room):raise ValueError('O espelho da Ressonância deve ficar sem conexões')
   room.getparent().remove(room)
   control=current.find('.//q:Fixture[q:ID="46"]',cn)
   expected_control=deepcopy(template)
   for tag,value in [('ID','46'),('Name','INTERNO - Ressonancia'),('Address','176')]:
    expected_control.find('q:'+tag,cn).text=value
   if canon(control)!=canon(expected_control):raise ValueError('Banco de comandos da Ressonância diverge')
   control.getparent().remove(control)
   indicators=current.find('.//q:Fixture[q:ID="47"]',cn)
   if indicators is not None:
    expected_indicators=deepcopy(template)
    for tag,value in [('ID','47'),('Name','INTERNO - LEDs de estado da Ressonancia'),('Address','256')]:
     expected_indicators.find('q:'+tag,cn).text=value
    if canon(indicators)!=canon(expected_indicators):raise ValueError('Banco de indicadores da Ressonância diverge')
    if present!=[43,44,45] or telemetry is None:raise ValueError('Bancos de operação incompletos')
    channels=int(indicators.findtext('q:Address',namespaces=cn))+int(indicators.findtext('q:Channels',namespaces=cn))
    indicators.getparent().remove(indicators)
   elif any(int(x.get('Channel','-1'))>=256 for x in current.findall('.//q:Input[@Universe="2"]',cn)):
    raise ValueError('Indicadores da Ressonância sem o banco 47')
   for physical,mirror in MIRROR.items():
    physical_node=current.find('.//q:Fixture[q:ID="%d"]'%physical,cn)
    mirror_node=current.find('.//q:Fixture[q:ID="%d"]'%mirror,cn)
    expected=deepcopy(physical_node)
    expected.find('q:ID',cn).text=str(mirror)
    expected.find('q:Name',cn).text='BASE - '+physical_node.findtext('q:Name',namespaces=cn)
    expected.find('q:Universe',cn).text='4'
    if canon(mirror_node)!=canon(expected):raise ValueError('Espelho da Ressonância diverge')
    mirror_node.getparent().remove(mirror_node)
  params=current.find('q:Engine/q:InputOutputMap/q:Universe[@ID="2"]/q:Output[@Plugin="Loopback"]/q:PluginParameters',cn)
  actual_channels=params.get('UniverseChannels') if params is not None else None
  if actual_channels!=str(channels):
   raise ValueError(f'Loopback U3: esperados {channels} canais para os bancos instalados, encontrado {actual_channels!r}')
  if portable:
   # O mapa completo já foi conferido. Reconstitua, só na cópia em memória,
   # o vínculo do backup para comparar também o restante com a referência física.
   usb='q:Engine/q:InputOutputMap/q:Universe[@ID="0"]/q:Output'
   output=current.find(usb,cn)
   output.getparent().replace(output,deepcopy(reference.find(usb,ns)))
  params.set('UniverseChannels','176')
  strobe_white = current.find('.//q:Fixture[q:ID="46"]',cn)
  if strobe_white is not None:
   expected_white = deepcopy(current.find('.//q:Fixture[q:ID="12"]',cn))
   for tag,value in [('ID','46'),('Name','INTERNO - BRANCO ESTROBOS'),('Address','16'),('Universe','3')]:
    expected_white.find('q:'+tag,cn).text = value
   if canon(strobe_white) != canon(expected_white) or current.findall('.//q:Universe[@ID="3"]/q:Output',cn):
    raise ValueError('Banco interno de branco dos estrobos diverge')
   strobe_white.getparent().remove(strobe_white)
  # Authorized position calls use the same router inbox instead of delayed pulses.
  for edit in extension.get('command_edits',[]):
   function=current.find('.//q:Function[@ID="%d"]'%edit['id'],cn)
   actual='\n'.join(unquote(c.text or '')for c in function.findall('q:Command',cn))
   if resonance:actual=original_emitter(actual,edit['id'])
   if actual!=edit['after_code']:raise ValueError('Chamada posicional diverge: '+str(edit['id']))
   reference_function=E.fromstring(edit['before_xml'].encode())
   # All metadata outside Command must also remain exact.
   a=deepcopy(function);b=deepcopy(reference_function)
   for node in a.findall('q:Command',cn):a.remove(node)
   for node in b.findall('q:Command',cn):b.remove(node)
   # O QLC+ explicitou os padrões do script de Corredor Central ao salvar.
   if edit['id']==891:
    for tag,default in [('Direction','Forward'),('RunOrder','Loop')]:
     node=a.find('q:'+tag,cn)
     if b.find('q:'+tag,cn) is None and node is not None and node.text==default and not node.attrib and not len(node):
      a.remove(node)
   if canon(a)!=canon(b):raise ValueError('Metadados da chamada divergem: '+str(edit['id']))
   function.getparent().replace(function,reference_function)
  router=current.find('.//q:Function[@ID="643"]',cn)
  commands=router.findall('q:Command',cn)
  if not commands:raise ValueError('Roteador sem comandos')
  code='\n'.join(unquote(c.text or '') for c in commands)
  if resonance:code=original_router(code)
  for edit in reversed(extension['router_edits']):
   if code.count(edit['after'])!=1:raise ValueError('Marcação: extensão do roteador diverge')
   code=code.replace(edit['after'],edit['before'],1)
  reference_commands=reference.findall('.//q:Function[@ID="643"]/q:Command',ns)
  reference_code='\n'.join(unquote(c.text or '') for c in reference_commands)
  if code!=reference_code:raise ValueError('Marcação: código original do roteador diverge')
  # QLC+ can split a multiline Command when saving. Restore its reference
  # partition only after comparing every decoded byte of the original code.
  index=list(router).index(commands[0])
  for command in commands:router.remove(command)
  for offset,command in enumerate(reference_commands):router.insert(index+offset,deepcopy(command))
  # Fixture order is not significant; definitions, IDs and addresses still are.
  engine=current.find('q:Engine',cn)
  current_fixtures=engine.findall('q:Fixture',cn)
  by_id={f.findtext('q:ID',namespaces=cn):f for f in current_fixtures}
  if len(by_id)!=len(current_fixtures):raise ValueError('IDs de fixtures duplicados')
  order=[f.findtext('q:ID',namespaces=ns) for f in reference.findall('q:Engine/q:Fixture',ns)]
  order += [i for i in by_id if i not in order]
  index=list(engine).index(current_fixtures[0])
  for fixture in current_fixtures:engine.remove(fixture)
  for offset,i in enumerate(i for i in order if i in by_id):engine.insert(index+offset,by_id[i])
  with tempfile.TemporaryDirectory() as tmp:
   normalized=Path(tmp)/'normalized.qxw';current.write(str(normalized));a=snapshot(normalized)
 else:a=snapshot(project)
 expected=m['protegido'].copy()
 # The four reserve PARs may be absent; every remaining fixture stays exact.
 if a['fixtures_sha256']==active_digest:expected['fixtures_sha256']=active_digest
 for name,digest in expected['perfis_sha256'].items():
  data=(BASE/'perfis-orcamento'/name).read_bytes()
  # Reconstitui somente a categoria histórica antes de conferir o hash integral.
  if name=='orcamento-estrobo.qxf':data=data.replace(b'<Type>Strobe</Type>',b'<Type>Color Changer</Type>',1)
  if name=='orcamento-fumaca.qxf':data=data.replace(b'<Type>Hazer</Type>',b'<Type>Other</Type>',1)
  if hashlib.sha256(data.replace(b'\r\n',b'\n')).hexdigest()==digest:a['perfis_sha256'][name]=digest
 software_reference=None
 software_dir=BASE/'calibracao/2026-11-15-software-2a168a4'
 if a['memorias']!=expected['memorias'] and software_dir.exists():
  software=json.loads((software_dir/'mapa.json').read_text());archive=software_dir/'projeto-e-perfis.zip'
  if hashlib.sha256(archive.read_bytes()).hexdigest()!=software['backupSHA256']:raise ValueError('Backup de software diverge')
  with zipfile.ZipFile(archive)as z:
   if set(z.namelist())!=set(software['filesSHA256'])or len(z.namelist())!=len(set(z.namelist())):raise ValueError('Arquivos do backup de software divergem')
   for name,digest in software['filesSHA256'].items():
    if hashlib.sha256(z.read(name)).hexdigest()!=digest:raise ValueError('Hash de software diverge: '+name)
   original=E.fromstring(z.read('infraestrutura-iluminacao-igreja-univ1.qxw'))
   original_mem={str(i):dict(original.find('.//q:Slider[@ID="%d"]/q:Level'%i,cn).attrib)for i in range(800,880)}
  if original_mem!=software['memorias']:raise ValueError('Mapa de software não corresponde ao backup')
  if a['memorias']==original_mem:expected['memorias']=original_mem;software_reference=software['sourceCommit']
  # Tilt do Ministro ajustado no projeto recebido em b14b130. Os arquivos históricos continuam íntegros.
  minister={**original_mem}
  for id,value in {'801':'25','803':'31','805':'30','807':'32'}.items():
   minister[id]={**original_mem[id],'Value':value}
  if a['memorias']==minister:expected['memorias']=minister;software_reference='b14b130'
 differences=[k for k,v in expected.items()if a[k]!=v]
 if differences:raise ValueError('Checkpoint atual diverge: '+', '.join(differences))
 return {'success':True,'loopbackChannels':channels,'outputMap':'portátil 59d8600' if portable else 'referência original','checkpoint':'2026-11-04-bcb3326','memoriasPreservadas':80,'confirmacaoFisica':('referência física anterior preservada; ajustes de software '+software_reference+' sem nova confirmação física' if software_reference else m['confirmacao_fisica']),'softwareReference':software_reference,'physicalOutput':False}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--workspace',type=Path,default=BASE/'infraestrutura-iluminacao-igreja-univ1.qxw');a=p.parse_args();print(json.dumps(verify(a.workspace),ensure_ascii=False,indent=2))
