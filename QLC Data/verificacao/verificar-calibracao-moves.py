"""Confere os focos físicos registrados pelo operador, sem executar o motor ou emitir DMX."""
from pathlib import Path
import argparse, hashlib, json
from urllib.parse import quote, unquote
from lxml import etree as E
BASE=Path(__file__).resolve().parents[1]
CHECKPOINT=BASE/'calibracao/2026-10-17-e7c9add/mapa.json'
def digest(data):return hashlib.sha256(data).hexdigest()
def extract(project):
    tree=E.parse(str(project),E.XMLParser(remove_blank_text=True));ns={'q':tree.getroot().nsmap[None]}
    widgets={int(w.get('ID')):w for w in tree.xpath('//q:VirtualConsole//*[@ID and @Caption]',namespaces=ns)}
    memories={str(i):dict(widgets[i].find('q:Level',ns).attrib) for i in range(800,864)}
    router=tree.xpath('//q:Engine/q:Function[@ID="643"]',namespaces=ns)[0]
    # Only authorized optics clauses can be normalized; position code stays protected.
    optics=json.loads((BASE/'calibracao/extensao-optica-2026-10-24.json').read_text())
    replacements={x['depois']:x['antes'] for x in optics['comandos_roteador']}
    for command in router.findall('q:Command',ns):
        decoded=unquote(command.text or '')
        if decoded in replacements:command.text=quote(replacements[decoded],safe='')
    # Authorized intensity-only change: normalize before the ten-scene extension.
    fade=json.loads((BASE/'calibracao/extensao-fade-moves-800ms.json').read_text())
    if digest(E.tostring(router,method='c14n'))==fade['roteador_sha256']:
        replacements={x['depois']:x['antes'] for x in fade['comandos_roteador']}
        for command in router.findall('q:Command',ns):
            decoded=unquote(command.text or '')
            if decoded in replacements:command.text=quote(replacements[decoded],safe='')
    # Normalize only the four explicitly authorized extension commands back to
    # their original bytes before checking the immutable physical checkpoint.
    extension=json.loads((BASE/'calibracao/extensao-dez-cenas.json').read_text())
    router_hash=digest(E.tostring(router,method='c14n'))
    if router_hash==extension['roteador_expandido_sha256']:
        replacements={x['depois']:x['antes'] for x in extension['comandos_roteador']}
        for command in router.findall('q:Command',ns):
            decoded=unquote(command.text or '')
            if decoded in replacements:command.text=quote(replacements[decoded],safe='')
        fixture=tree.xpath('//q:Engine/q:Fixture[q:ID="38"]',namespaces=ns)[0]
        if fixture.findtext('q:Channels',namespaces=ns)!='164' or fixture.findtext('q:Mode',namespaces=ns)!='164 canais internos':
            raise ValueError('Extensão interna inesperada')
        fixture.find('q:Channels',ns).text='146';fixture.find('q:Mode',ns).text='146 canais internos'
    fixtures=tree.xpath('//q:Engine/q:Fixture',namespaces=ns)
    outputs=tree.xpath('//q:InputOutputMap',namespaces=ns)
    return {'memorias':memories,'roteador_sha256':digest(E.tostring(router,method='c14n')),
            'fixtures_sha256':digest(b''.join(E.tostring(x,method='c14n') for x in fixtures)),
            'entradas_saidas_sha256':digest(b''.join(E.tostring(x,method='c14n') for x in outputs)),
            'perfis_sha256':{p.name:digest(p.read_bytes()) for p in sorted((BASE/'perfis-orcamento').glob('*.qxf'))}}
def verify(project):
    expected=json.loads(CHECKPOINT.read_text())['protegido'];actual=extract(project)
    extension=json.loads((BASE/'calibracao/extensao-dez-cenas.json').read_text())
    # Only this internal profile may grow; all physical profiles remain exact.
    if actual['perfis_sha256']['controle-joysticks.qxf']==extension['perfil_interno_sha256']:
        actual['perfis_sha256']['controle-joysticks.qxf']=expected['perfis_sha256']['controle-joysticks.qxf']
    differences=[k for k in expected if expected[k]!=actual[k]]
    if differences:raise ValueError('Calibração diverge do checkpoint e7c9add: '+', '.join(differences)+'. Não sobrescreva o checkpoint; confira a autorização e registre uma nova versão se houve recalibração física.')
    return {'success':True,'checkpoint':'e7c9add','memoriasPreservadas':64,'physicalOutput':False,'checks':list(expected)}
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--workspace',type=Path,default=BASE/'infraestrutura-iluminacao-igreja-univ1.qxw');p.add_argument('--saida',type=Path);a=p.parse_args()
    result=verify(a.workspace);text=json.dumps(result,ensure_ascii=False,indent=2)+'\n'
    if a.saida:a.saida.parent.mkdir(parents=True,exist_ok=True);a.saida.write_text(text)
    print(text,end='')
