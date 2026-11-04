"""Preserva a referência de software recebida da main, sem declarar nova calibração física."""
from pathlib import Path
from lxml import etree as E
from urllib.parse import quote,unquote
import hashlib,json
BASE=Path(__file__).resolve().parents[1]
def snapshot(project,normalize=True):
 r=E.parse(str(project),E.XMLParser(remove_blank_text=True));n={'q':r.getroot().nsmap[None]};h=lambda b:hashlib.sha256(b).hexdigest();canon=lambda x:E.tostring(x,method='c14n')
 router=r.find('q:Engine/q:Function[@ID="643"]',n)
 if normalize:
  rules=json.loads((BASE/'calibracao/extensao-sync-brilho-2026-11-04.json').read_text())['comandos_roteador']+json.loads((BASE/'calibracao/extensao-optica-2026-10-24.json').read_text())['comandos_roteador'];rules={a['depois']:a['antes']for a in rules}
  for repeat in range(2):
   for c in router.findall('q:Command',n):
    s=unquote(c.text or '')
    if s in rules:c.text=quote(rules[s],safe='')
 bank=r.find('q:Engine/q:Fixture[q:ID="39"]',n)
 if bank is not None:
  assert bank.findtext('q:Universe',namespaces=n)=='2' and bank.findtext('q:Address',namespaces=n)=='164' and bank.findtext('q:Channels',namespaces=n)=='12'
  bank.getparent().remove(bank)
  param=r.find('q:Engine/q:InputOutputMap/q:Universe[@ID="2"]/q:Output/q:PluginParameters',n)
  assert param.get('UniverseChannels')=='176';param.set('UniverseChannels','164')
 return {'memorias':{str(i):dict(r.xpath('//q:VirtualConsole//*[@ID=$id and @Caption]/q:Level',namespaces=n,id=str(i))[0].attrib)for i in range(800,880)},'roteador':h(canon(router)),'fixtures':h(b''.join(canon(x)for x in r.findall('q:Engine/q:Fixture',n))),'saidas':h(b''.join(canon(x)for x in r.findall('.//q:InputOutputMap',n))),'perfis':{p.name:h(p.read_bytes())for p in sorted((BASE/'perfis-orcamento').glob('*.qxf')) if p.name!='sincronia-intensidades.qxf'}}
def verify(project):
 ref=json.loads((BASE/'calibracao/referencia-software-b3c3589.json').read_text());a=snapshot(project);assert a==ref['protegido'],'Alteração não autorizada de posição, perfil físico ou saída em relação à mainb3c3589'
 return {'success':True,'physicalCheckpoint':False,'softwareBaseline':'b3c3589','memoriasPreservadas':80,'physicalOutput':False,'checks':list(a),'historicalCheckpoint':'e7c9add já divergia em memorias e entradas/saidas na main recebida; não substituído'}
if __name__=='__main__':print(json.dumps(verify(BASE/'infraestrutura-iluminacao-igreja-univ1.qxw'),ensure_ascii=False,indent=2))
