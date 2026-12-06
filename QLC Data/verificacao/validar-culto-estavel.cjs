/* node validar-culto-estavel.cjs COPIA_ARTNET_LOCAL PORTA RELATORIO */
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const [workspace, port, output, mode] = process.argv.slice(2);
assert(mode === undefined || mode === '--apagamento');
assert(workspace && /^\d+$/.test(port) && output, 'Informe COPIA PORTA RELATORIO');
const base = path.resolve(__dirname, '..');
const source = path.join(base, 'infraestrutura-iluminacao-igreja-univ1.qxw');
assert.notEqual(path.resolve(workspace), source);
const project = JSON.parse(execFileSync('python3', ['-c', `
import json,sys
from lxml import etree as E
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]}
o=r.xpath('//q:InputOutputMap//q:Output[@Plugin="ArtNet"]',namespaces=n)
assert len(o)==1 and o[0].get('Line')=='0' and o[0].getparent().get('ID')=='0'
assert o[0].get('UID')=='127.0.0.1' or (o[0].get('UID','')=='' and o[0].get('Name')=='127.0.0.1')
p=o[0].find('q:PluginParameters',n);assert p.get('outputIP')=='127.0.0.2' and p.get('transmitMode')=='Full'
for x in r.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n):
 if x is not o[0]:assert x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2'
assert len(r.xpath('//q:InputOutputMap/q:Universe[@ID="2"]/*[@Plugin="Loopback"]',namespaces=n))==2
fs={}
for f in r.findall('q:Engine/q:Function',n):
 vals={}
 for v in f.findall('q:FixtureVal',n):
  a=list(map(int,v.text.split(',')));vals[v.get('ID')]=dict(zip(a[::2],a[1::2]))
 fs[f.get('ID')]={'values':vals,'cycle':sum(sum(int(s.get(k,'0')) for k in ['FadeIn','Hold','FadeOut']) for s in f.findall('q:Step',n))}
print(json.dumps(fs))
`, workspace], {encoding: 'utf8'}));

const udp=require('node:dgram').createSocket({type:'udp4',reuseAddr:true});
const report={physicalOutput:false,measurement:'quadros ArtDMX completos em 127.0.0.2:6454',checks:[]};
let baseline=null,active=null,frames=0,failure=null;
udp.on('message',(b,a)=>{
 if(a.address!=='127.0.0.1'||b.length<394||b.toString('ascii',0,8)!=='Art-Net\0'||b.readUInt16LE(8)!==0x5000||b.readUInt16LE(14)!==0)return;
 if(!active)return;
 const row=Array.from(b.subarray(18,394));frames++;
 if(!baseline)baseline=row;
 // Somente PAR/COB/estrobos: movimento e feedback não integram a cena estática.
 for(let i=0;i<376;i++)if((i<160||i>=282)&&row[i]!==baseline[i]){
  failure=failure||{scene:active,address:i+1,expected:baseline[i],actual:row[i]};
 }
});
udp.bind(6454,'127.0.0.2');
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),wait=ms=>new Promise(r=>setTimeout(r,ms));
const call=id=>ws.send(`QLC+API|setFunctionStatus|${id}|1`);
ws.onopen=async()=>{try{
 // Nenhuma Ressonância é iniciada neste ensaio.
 for(const id of (mode==='--apagamento'?[199]:[193,194,198,199])){
  active=null;call(id);await wait(4200);baseline=null;failure=null;frames=0;active=id;
  await wait(20000);active=null;assert(frames>=100,'Sem quadros suficientes');assert.equal(failure,null,JSON.stringify(failure));
  if(id===199){
   for(const address of [0,10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,282,297,312,327,344,352,360,368]){
    assert(baseline[address]===0 || baseline.slice(address+1,address+5).every(v=>v===0),'APAGAR CULTO deve apagar a luz em CH'+(address+1));
    assert.equal(baseline[address+6],0,'Programa automático deve ficar desligado');
   }
   for(const address of [205,225,245,265])assert.equal(baseline[address],0,'APAGAR CULTO deve zerar dimmer dos MOVEs');
  }
  report.checks.push({scene:id,frames,stable:true});console.log('PASS cena '+id+': '+frames+' quadros estáveis');
 }
 report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}
finally{active=null;fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();udp.close();}};
ws.onerror=e=>{console.error(e.message);ws.close();udp.close();process.exitCode=1;};
