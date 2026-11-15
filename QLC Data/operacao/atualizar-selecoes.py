"""Adiciona feedback de seleção aos emissores; restaura a versão registrada antes de reaplicar."""
from pathlib import Path
from lxml import etree as E
from urllib.parse import quote,unquote
import json,argparse
B=Path(__file__).resolve().parents[1];p=B/'infraestrutura-iluminacao-igreja-univ1.qxw';t=E.parse(str(p));n={'q':t.getroot().nsmap[None]};manifest=B/'calibracao/extensao-selecoes.json'
old=json.loads(manifest.read_text())if manifest.exists()else{'edits':[]}
def code(f):return '\n'.join(unquote(x.text or '')for x in f.findall('q:Command',n))
def write(f,s):
 for x in f.findall('q:Command',n):f.remove(x)
 for line in s.split('\n'):E.SubElement(f,'{'+n['q']+'}Command').text=quote(line,safe='')
for edit in old['edits']:
 f=t.find('.//q:Function[@ID="%d"]'%edit['id'],n);assert code(f)==edit['after'],'Código de seleção diverge: '+str(edit['id']);write(f,edit['before'])
settings=json.loads((B/'operacao/selecoes.json').read_text());edits=[]
for fn,updates in settings['updates'].items():
 f=t.find('.//q:Function[@ID="'+fn+'"]',n);before=code(f);lines=[]
 for g,value in updates.items():
  g=int(g);value=int(value)
  lines.append('Engine.setFixture(44,%d,%d+64*(Math.floor(Engine.getChannelValue(2,%d)/64)%%2===0?1:0));'%(g,value,224+g))
 if fn=='377':lines.insert(0,'Engine.stopFunction(890);')
 after='\n'.join(lines)+'\n'+before;write(f,after);edits.append({'id':int(fn),'before':before,'after':after})
p.write_bytes(E.tostring(t,encoding='UTF-8',xml_declaration=True));manifest.write_text(json.dumps({'description':'Feedback de seleção sem saída física; emissores originais preservados após o prefixo','edits':edits},ensure_ascii=False,indent=2)+'\n')
