/* Regressão do projeto vigente no QLC+ 5.2.2. Exclusivamente cópia ArtNet em loopback.
 * node validar-motor.cjs COPIA.qxw PORTA RELATORIO.json
 * Requer Node 22+, Python/lxml e a instância indicada já aberta com a cópia.
 */
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const [workspace, port, output, mode] = process.argv.slice(2);
assert(mode === undefined || mode === '--niveis' || mode === '--ritmos');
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
const m = JSON.parse(fs.readFileSync(path.join(base,'wiki/console-nativa-audit.json')));
const lights = Object.values(m.groups).flat();
const moves = [10,11,22,23], moveAddresses = [200,220,240,260];
const dimmers = new Set(lights.map(fx=>m.addresses[fx]));
const report = {at:new Date().toISOString(),engine:'QLC+ 5.2.2',physicalOutput:false,
 measurement:'complete ArtDMX frames; 127.0.0.1 → 127.0.0.2 only',
 sourceSHA256:createHash('sha256').update(fs.readFileSync(source)).digest('hex'),
 testSHA256:createHash('sha256').update(fs.readFileSync(workspace)).digest('hex'),checks:[],frames:0,checkedFrames:0};
const udp = require('node:dgram').createSocket({type:'udp4',reuseAddr:true});
let latest, queue = [];
udp.on('message',(b,a)=>{
 if(a.address!=='127.0.0.1' || b.length<18 || b.toString('ascii',0,8)!=='Art-Net\0' || b.readUInt16LE(8)!==0x5000 || b.readUInt16LE(14)!==0) return;
 const size=b.readUInt16BE(16);if(size<376 || b.length!==18+size) return;
 latest=Array.from(b.subarray(18,394));queue.push(latest);if(queue.length>1500)queue.shift();report.frames++;
});
udp.bind(6454,'127.0.0.2');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ws = new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`);
let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending && s.startsWith(pending.prefix)) {const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){assert(!pending);return new Promise((resolve,reject)=>{pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>{pending=null;reject(Error(q));},5000)};ws.send(q);});}
async function frame(){const count=report.frames;for(let i=0;i<300 && report.frames===count;i++)await sleep(10);assert(report.frames>count,'Sem quadros ArtDMX');return latest.slice();}
async function start(id, wait=1900){ws.send(`QLC+API|setFunctionStatus|${id}|1`);await sleep(wait);}
async function slider(id,value){ws.send(`${id}|${value}`);await sleep(180);}
const ok=label=>{report.checks.push(label);console.log('PASS '+label);};
function sameMoves(a,b){for(const p of moveAddresses)assert.deepEqual(a.slice(p,p+14),b.slice(p,p+14));}
function sceneValues(v,id){for(const [fx,values] of Object.entries(project[id].values))for(const [ch,value]of Object.entries(values))assert.equal(v[m.addresses[fx]+Number(ch)],value,`Cena ${id}, fixture ${fx}, CH${Number(ch)+1}`);}
async function levels(){
 await start(m.stop_effects,250);await slider(43,255);await start(m.cues['LUZ BRANCA']);
 for(const group of Object.keys(m.groups))await slider(m.sliders[group],255);
 for(const fx of [...m.groups.COB,...m.groups.ESTROBOS])await slider(m.sliders[fx],255);
 ws.send('VC_PAGE|4');await sleep(200);await start(216,500);
 for(const group of ['COB','ESTROBOS']){
  for(const fx of m.groups[group]){
   const before=await frame();await slider(m.sliders[fx],0);const after=await frame();assert.equal(after[m.addresses[fx]],0);
   for(const other of lights.filter(x=>x!==fx))assert.equal(after[m.addresses[other]],before[m.addresses[other]]);
   await slider(m.sliders[fx],173);assert.equal((await frame())[m.addresses[fx]],173);await slider(m.sliders[fx],255);
  }ok(group+': quatro níveis individuais em zero e 173 sem afetar os demais');
 }
 for(const group of Object.keys(m.groups)){
  const before=await frame();await slider(m.sliders[group],128);const after=await frame();
  for(const fx of m.groups[group])assert(Math.abs(after[m.addresses[fx]]-128)<=1);
  for(const fx of lights.filter(x=>!m.groups[group].includes(x)))assert.equal(after[m.addresses[fx]],before[m.addresses[fx]]);
  sameMoves(after,before);await slider(m.sliders[group],255);ok(group+': nível coletivo em 128 e retorno a 255');
 }
 const before=await frame();await slider(43,128);let v=await frame();
 for(const p of [...dimmers,...moveAddresses.map(p=>p+5)])assert(Math.abs(v[p]-128)<=1);
 for(const p of moveAddresses)assert.deepEqual(v.slice(p,p+4),before.slice(p,p+4));
 await slider(43,0);v=await frame();for(const p of [...dimmers,...moveAddresses.map(p=>p+5)])assert.equal(v[p],0);
 await slider(43,255);assert.deepEqual(await frame(),before);ok('GERAL: 128, zero e recuperação; Pan/Tilt preservados');
 function findBlackout(o){if(!o||typeof o!=='object')return;if(o.caption==='BLACKOUT')return o;for(const x of Object.values(o)){const f=findBlackout(x);if(f)return f;}}
 const button=findBlackout(await(await fetch(`http://127.0.0.1:${port}/vc.json`)).json());assert(button);
 ws.send(`${button.id}|255`);await sleep(250);v=await frame();for(const p of [...dimmers,...moveAddresses.map(p=>p+5)])assert.equal(v[p],0);
 for(const p of moveAddresses)assert.deepEqual(v.slice(p,p+4),before.slice(p,p+4));
 ws.send(`${button.id}|0`);await sleep(250);assert.deepEqual(await frame(),before);ok('BLACKOUT apaga intensidades, preserva direção e recupera os valores ao liberar');
 await start(217,500);
}
async function rhythms(){
 let v;await slider(43,255);
 await start(m.cues.LOUVOR);await start(m.stop_effects,250);
 await slider(209,173);for(const group of ['COB','ESTROBOS']){await slider(m.sliders[group],255);for(const fx of m.groups[group])await slider(m.sliders[fx],173);}
 for(const [name,id]of Object.entries(m.effects)){
  await start(m.stop_effects,200);const before=await frame();const group=name.split(':')[0];const target=group==='TODOS'?lights:m.groups[group];
  ws.send(`QLC+API|setFunctionStatus|${id}|1`);await sleep(180);queue=[];
  const until=Date.now()+Math.max(2000,project[m.chasers[name]].cycle+300);
  const observed=new Map(target.map(fx=>[fx,new Set()]));
  while(Date.now()<until){await frame();for(const a of queue.splice(0)){
   report.checkedFrames++;
   for(let ch=0;ch<376;ch++)if(!dimmers.has(ch))assert.equal(a[ch],before[ch],`${name}: óptica CH${ch+1}`);
   for(const fx of lights){const p=m.addresses[fx];if(target.includes(fx)){observed.get(fx).add(a[p]);assert(a[p]<=before[p],name+' excede nível');if(name.endsWith('CAUDA'))assert(a[p]>=Math.floor(before[p]*.19),name+' abaixo do piso');}else assert.equal(a[p],before[p],name+' fora do grupo');}
  }}
  for(const [fx,seen]of observed){assert(seen.size>2,`${name}: fixture ${fx} não varia`);assert(Math.max(...seen)>=before[m.addresses[fx]]*.85,`${name}: fixture ${fx} não reacende`);}
  await start(m.stop_effects,250);assert.deepEqual(await frame(),before,name+' não recupera níveis');ok('Ritmo '+name+': intensidade, cores, escopo e recuperação');
 }
}
ws.onopen=async()=>{try{
 const data=await(await fetch(`http://127.0.0.1:${port}/vc.json`)).json();assert.equal(data.app.version,'5.2.2');
 assert.equal((await query('QLC+API|getFunctionsNumber')).split('|').at(-1),String(m.functions));
 if(mode==='--niveis'){await levels();report.success=true;return;}
 if(mode==='--ritmos'){await rhythms();report.success=true;return;}
 let v=await frame();for(const p of moveAddresses){assert.deepEqual(v.slice(p,p+4),[170,0,127,0]);assert(v.slice(p+4,p+14).every(x=>x===0));};
 assert.equal(v[280],0);assert.equal(v[281],0);assert.equal(v[342],0);assert.equal(v[343],0);ok('Abertura: MOVEs em Pan 0°/Tilt 0°, feixes e fumaça em zero');
 ws.send('VC_PAGE|4');await sleep(200);await start(216,800);v=await frame();for(const p of moveAddresses)assert.equal(v[p+5],255);ok('ACENDER MOVEs escreve CH6 nos quatro');
 for(const [id,value]of [[262,117],[263,139],[264,161],[265,183]])await slider(id,value);
 await slider(505,51);await slider(509,90);ws.send('283|XYPAD|60.5|195.25');await sleep(250);
 let baseline=await frame();
 for(const [name,id]of Object.entries(m.cues)) {await start(id);v=await frame();sameMoves(v,baseline);for(const source of Object.values(m.cue_values[name]))sceneValues(v,source);ok('CULTO '+name+': cores corretas e MOVEs preservados');}
 for(const [name,id]of Object.entries(m.formatura)){await start(id);v=await frame();sameMoves(v,baseline);ok('FORMATURA '+name+': MOVEs preservados');}
 for(const [name,id]of Object.entries(m.group_commands)){
  await start(id);v=await frame();sameMoves(v,baseline);const [group,color]=name.split(':');
  for(const fx of m.groups[group])sceneValues(v,m.palette[`${fx}:${color}`]);ok('Cor '+name);
 }
 await rhythms();
 for(const mode of [0,1,2,3,4,5,1,0,5,0,5]){
  await start(m.borda.cenas[mode],180);v=await frame();
  for(const fx of m.groups.PAR)assert.equal(v[m.addresses[fx]+8],[0,25,75,125,175,225][mode],`Borda ${mode}, PAR ${fx}`);
 }
 ok('Cinco bordas e Off nos PARs ativos, incluindo retorno a funções já acionadas');
 await slider(m.borda.velocidade,157);await start(m.cues.PREGACAO);v=await frame();for(const fx of m.groups.PAR){assert.equal(v[m.addresses[fx]+8],225);assert.equal(v[m.addresses[fx]+9],157);}ok('Borda e velocidade preservadas entre cenas');
 await start(m.group_commands['PAR:APAGAR']);v=await frame();for(const fx of m.groups.PAR)assert.equal(v[m.addresses[fx]+8],0);ok('APAGAR PAR remove bordas');
 // Fumaça apenas no loopback; nunca acionar este teste sobre o projeto de operação.
 const smoke = (await(await fetch(`http://127.0.0.1:${port}/vc.json`)).json());
 function find(o,caption){if(!o||typeof o!=='object')return; if(o.caption===caption && o.type==='Slider')return o;for(const x of Object.values(o)){const f=find(x,caption);if(f)return f;}}
 const fan=find(smoke,'VENTOINHAS'),emission=find(smoke,'EJECAO DE FUMACA');assert(fan&&emission);
 for(const value of [0,1,128,255,0]){await slider(fan.id,value);await slider(emission.id,value);v=await frame();const percent=Math.round(value/255*100);for(const p of [280,342]){assert.equal(v[p],percent>0?Math.round(40+60*percent/100):0);assert.equal(v[p+1],percent>0?Math.round(180+75*percent/100):0);}}ok('Fumaça: CH1 emissão, CH2 ventoinha, zero e três níveis nas duas máquinas');
 await slider(fan.id,150);await slider(emission.id,128);await start(m.cues['APAGAR LUZES']);v=await frame();assert.equal(v[280],0);assert.equal(v[342],0);assert(v[281]>0 && v[343]>0);ok('APAGAR CULTO interrompe emissão e preserva ventoinhas');
 await slider(fan.id,0);ws.send('VC_PAGE|4');await sleep(200);await start(217,500);v=await frame();for(const p of moveAddresses)assert.equal(v[p+5],0);ok('APAGAR MOVEs zera CH6');
 report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}
finally{fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();udp.close();}};
ws.onerror=e=>{console.error(e.message);process.exitCode=1;ws.close();udp.close();};
