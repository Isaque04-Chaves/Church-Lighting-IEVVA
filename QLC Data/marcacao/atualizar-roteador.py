"""Atualiza somente a extensão A/B autorizada; aborta se o roteador divergir.

Execute as guardas antes/depois e regenere os pacotes após usar este utilitário.
"""
from pathlib import Path
from lxml import etree as E
from urllib.parse import quote,unquote
import json
B=Path(__file__).resolve().parents[1];p=B/'infraestrutura-iluminacao-igreja-univ1.qxw';t=E.parse(str(p));n={'q':t.getroot().nsmap[None]};f=t.find('.//q:Function[@ID="643"]',n);manifest=B/'calibracao/extensao-marcacao-ab.json';m=json.loads(manifest.read_text())
for edit in reversed(m['router_edits']):
 a=[c for c in f.findall('q:Command',n)if unquote(c.text or '')==edit['after']];assert len(a)==1;a[0].text=quote(edit['before'],safe='')
edits=[]
def change(before,after):
 a=[c for c in f.findall('q:Command',n)if before in unquote(c.text or '')];assert len(a)==1,before
 c=a[0];old=unquote(c.text);new=old.replace(before,after,1);edits.append({'before':old,'after':new});c.text=quote(new,safe='')
change('while (true) {',(B/'marcacao/roteador.js').read_text()+'\nwhile (true) {')
change('var command=Engine.getChannelValue(2,144);','var command=Engine.getChannelValue(2,144);markingCancel(2,command===21);')
change('if (nextMode !== mode) {','if (nextMode !== mode) { markingCancel(3);')
change('if (!center(i)) return;','markingCancel(4);if (!center(i)) return;')
change('mode = -1; var targets = [];','markingCancel(5);mode = -1; var targets = [];')
change('padTargets[source]=p.slice();','markingCancel(1);padTargets[source]=p.slice();')
change('Engine.setFixture(fixtures[j],5,dimmer);','if(!markingOwnPower(dimmer)){markingCancel(6);Engine.setFixture(fixtures[j],5,dimmer);}')
change('if (level !== shutterInputs[j]) Engine.setFixture(fixtures[j],6,level);','if (level !== shutterInputs[j]) {markingCancel(7);Engine.setFixture(fixtures[j],6,level);}')
change('if(pendingPadSync&&JSON.stringify(inputPositions())', 'markingWatchPending();\nif(pendingPadSync&&JSON.stringify(inputPositions())')
change('var readoutAddresses = [200,220,240,260];','markingTick();markingFeedback();\nvar readoutAddresses = [200,220,240,260];')
m['router_edits']=edits;p.write_bytes(E.tostring(t,encoding='UTF-8',xml_declaration=True));manifest.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
