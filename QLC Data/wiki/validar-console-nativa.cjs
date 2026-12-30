/* Integration checks against a QLC+ 5.3.1 instance with no physical outputs (optional ArtDMX confined to loopback). */
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const dir=__dirname,m=JSON.parse(fs.readFileSync(path.join(dir,'console-nativa-audit.json')));
const session=JSON.parse(fs.readFileSync(path.join(dir,'native-test-session.json'),'utf8').replace(/^\uFEFF/,''));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const useFrames=process.argv.includes('--artnet');
const report={at:new Date().toISOString(),engine:null,physicalOutput:false,measurement:useFrames?'complete ArtDMX frames on 127.0.0.2':'live preGM API (may expose intermediate frames)',checks:[],frames:0,checkedFrames:0};
let udp,latestFrame,frameQueue=[];
if(useFrames){
 require('child_process').execFileSync('python3',['-c',"from lxml import etree as E; import sys; t=E.parse(sys.argv[1]); ns={'q':t.getroot().nsmap[None]}; o=t.xpath('//q:InputOutputMap//q:Output',namespaces=ns); assert len(o)==1 and o[0].get('Plugin')=='ArtNet' and o[0].get('UID')=='127.0.0.1'; p=o[0].find('q:PluginParameters',ns); assert p.get('outputIP')=='127.0.0.2' and p.get('transmitMode')=='Full'; assert not t.xpath('//q:InputOutputMap//q:Input',namespaces=ns)",path.join(dir,'loopback.qxw')]);
 udp=require('dgram').createSocket({type:'udp4',reuseAddr:true});
 udp.on('message',(b,a)=>{if(a.address!=='127.0.0.1'||b.toString('ascii',0,8)!=='Art-Net\0'||b.readUInt16LE(8)!==0x5000||b.readUInt16LE(14)!==0)return;const n=b.readUInt16BE(16);if(n<376||b.length!==18+n)return;latestFrame=Array.from(b.subarray(18));frameQueue.push(latestFrame);report.frames++;});
 udp.bind(6454,'127.0.0.2');
}
async function outputValues(){if(!useFrames)return values();const seen=report.frames;const until=Date.now()+3000;while(report.frames===seen){assert(Date.now()<until,'No complete ArtDMX frame');await sleep(10);}return latestFrame.slice(0,376);}

const ws=new WebSocket(`ws://127.0.0.1:${session.port}/qlcplusWS`);let pending;
ws.onmessage=e=>{let s=String(e.data);if(pending&&s.startsWith(pending.prefix)){let p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){return new Promise((resolve,reject)=>{pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>reject(Error('Timeout '+q)),5000)};ws.send(q);});}
async function values(){let a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[+a[i]-1]=+a[i+1];return v;}
const start=async i=>{ws.send(`QLC+API|setFunctionStatus|${i}|1`);await sleep(1250);};
const click=async i=>{ws.send(`${m.buttons[i][0]}|255`);await sleep(1250);};
const slider=async(k,v)=>{ws.send(`${m.sliders[k] ?? m.sliders.PAR}|${v}`);await sleep(80);};
const lights=Object.values(m.groups).flat();
const dim=fx=>m.addresses[fx]+(m.groups.MOVES.includes(+fx)?5:0);
const dimSet=new Set(lights.map(dim));
function sameOptics(a,b,label){for(let i=0;i<376;i++)if(!dimSet.has(i))assert.equal(a[i],b[i],`${label}: canal ${i+1}`);}
function ok(name){report.checks.push(name);console.log('PASS '+name);}
ws.onopen=async()=>{try{
 report.engine=await require('../verificacao/versao-qlc.cjs')(session.port);
 assert.match(await query('QLC+API|getFunctionsNumber'),new RegExp('\\|'+m.functions+'$'));
 await start(m.stop_effects);await slider('GERAL',255);for(const g of Object.keys(m.groups))await slider(g,255);
 await start(m.cues.LOUVOR);
 for(const fx of lights){await slider(fx,0);assert.equal((await outputValues())[dim(fx)],0);await slider(fx,157);assert.equal((await outputValues())[dim(fx)],157);}
 ok('Grupo PAR e 12 faders individuais: 0 -> 157, sem bloqueio');
 for(const [g,fxs] of Object.entries(m.groups)){let a=await outputValues();await slider(g,128);let b=await outputValues();for(const fx of fxs)assert(Math.abs(b[dim(fx)]-(g==='PAR'?128:78))<=1);for(const fx of lights.filter(x=>!fxs.includes(x)))assert.equal(a[dim(fx)],b[dim(fx)]);sameOptics(a,b,g);await slider(g,g==='PAR'?157:255);}
 ok('Nível PAR e 3 submasters: somente dimmers do proprio grupo');
 for(const [cue,id] of Object.entries(m.cues)){await click(id);for(const fx of lights)assert.equal((await outputValues())[dim(fx)],m.groups.MOVES.includes(fx)&&m.cue_values[cue]?.[fx]===m.palette[`${fx}:APAGAR`]?0:157);}
 ok('8 cenas preservam todos os faders');
 await start(m.cues.PREGACAO);await click(m.group_commands['PAR:VERMELHO']);let a=await outputValues();for(const fx of m.groups.PAR)assert.deepEqual(a.slice(m.addresses[fx]+1,m.addresses[fx]+5),[255,0,0,0]);await click(m.group_commands['PAR:APAGAR']);a=await outputValues();for(const fx of m.groups.PAR)assert.deepEqual(a.slice(m.addresses[fx]+1,m.addresses[fx]+5),[0,0,0,0]);
 ok('Grupo PAR troca cor/apaga os vinte sem resíduos');
 await start(m.cues.LOUVOR);
 for(const [key,id] of Object.entries(m.effects)){
   const g=key.split(':')[0],target=g==='TODOS'?lights:m.groups[g];
   await start(m.stop_effects);const base=await outputValues();await click(id);
   frameQueue=[];const observed=new Map(target.map(fx=>[fx,new Set()]));
   const deadline=Date.now()+(key.endsWith('VARREDURA')||key.endsWith('CAUDA')?target.length*400+500:1900);
   while(Date.now()<deadline){const last=await outputValues();const frames=useFrames?frameQueue.splice(0):[last];for(const v of frames){report.checkedFrames++;sameOptics(base,v,key);for(const fx of lights){if(target.includes(fx)){observed.get(fx).add(v[dim(fx)]);assert(v[dim(fx)]<=base[dim(fx)]);if(key.endsWith('CAUDA'))assert(v[dim(fx)]>0,key+' apagou '+fx);}else assert.equal(v[dim(fx)],base[dim(fx)],key+' fora grupo');}}await sleep(53);}
   for(const [fx,seen]of observed)assert(seen.size>=2,key+' nao modulou '+fx);
   await start(m.stop_effects);assert.deepEqual(await outputValues(),base,key+' nao restaurou');ok(key);
 }
 await start(m.effects['TODOS:PISCA LENTO']);await start(m.cues.PREGACAO);a=await outputValues();assert.deepEqual(a.slice(1,5),[45,10,0,0]);assert.equal((await query(`QLC+API|getFunctionStatus|${m.chasers['TODOS:PISCA LENTO']}`)).split('|').at(-1),'Running');await start(m.stop_effects);ok('Trocar cena durante ritmo conserva ritmo e aplica nova cor');
 await start(m.cues.LOUVOR);await start(m.effects['TODOS:PISCA RAPIDO']);await start(m.cues['APAGAR LUZES']);a=await outputValues();for(const fx of lights){let p=m.addresses[fx];if(m.groups.MOVES.includes(fx))assert.equal(a[p+5],0);else assert.deepEqual(a.slice(p+1,p+5),[0,0,0,0]);}ok('APAGAR LUZES encerra efeitos, zera emissores e CH6 dos MOVEs');
 await start(m.home_all);await sleep(1700);a=await outputValues();for(const fx of m.groups.MOVES)assert.deepEqual(a.slice(m.addresses[fx],m.addresses[fx]+4),[128,0,128,0]);ok('Centralizar os quatro: Pan/Tilt 16 bits corretos');
 report.success=true;
 }catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}finally{fs.writeFileSync(path.join(dir,'validacao-console-nativa.json'),JSON.stringify(report,null,2));ws.close();if(udp)udp.close();}};
