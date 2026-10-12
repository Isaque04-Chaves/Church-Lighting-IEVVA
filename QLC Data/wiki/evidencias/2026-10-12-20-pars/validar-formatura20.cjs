// Executar somente na instância cloud iniciada com start.sh --artnet.
require('child_process').execFileSync('python3',['-c',"from lxml import etree as E; t=E.parse('/workspace/.cloud-setup/test/loopback.qxw'); ns={'q':t.getroot().nsmap[None]}; o=t.xpath('//q:InputOutputMap//q:Output',namespaces=ns); assert len(o)==1 and o[0].get('Plugin')=='ArtNet' and o[0].get('UID')=='127.0.0.1'; p=o[0].find('q:PluginParameters',ns); assert p.get('outputIP')=='127.0.0.2'; assert not t.xpath('//q:InputOutputMap//q:Input',namespaces=ns)"]);
const fs=require('fs'),assert=require('assert/strict'),dgram=require('dgram');
const m=JSON.parse(fs.readFileSync('/workspace/Ilumina-o-Igreja---IEVVA/QLC Data/wiki/console-nativa-audit.json'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let latest,frames=0;const udp=dgram.createSocket({type:'udp4',reuseAddr:true});udp.on('message',b=>{if(b.toString('ascii',0,8)==='Art-Net\0'&&b.readUInt16LE(8)===0x5000){latest=Array.from(b.subarray(18));frames++}});udp.bind(6454,'127.0.0.2');
const ws=new WebSocket('ws://127.0.0.1:18765/qlcplusWS');const report={at:new Date().toISOString(),engine:'QLC+ 5.2.2',physicalOutput:false,measurement:'complete ArtDMX frames on loopback',checks:[]};
const start=async id=>{ws.send(`QLC+API|setFunctionStatus|${id}|1`);await sleep(650)};
const read=async()=>{const n=frames;for(let i=0;frames===n&&i<300;i++)await sleep(10);assert(frames>n);return latest};
const ok=s=>{report.checks.push(s);console.log('PASS '+s)};
ws.onopen=async()=>{try{
 for(const [key,id] of Object.entries(m.sliders)){if(key==='GERAL'||Object.keys(m.groups).includes(key)||Object.values(m.groups).flat().map(String).includes(key)){ws.send(`${id}|${key==='GERAL'||Object.keys(m.groups).includes(key)?255:137}`)}}await sleep(500);
 await start(m.cues.LOUVOR);let base=await read();
 for(const [id,col] of [[402,[0,0,255,0]],[403,[255,0,0,0]],[402,[0,0,255,0]],[403,[255,0,0,0]]]){
  await start(id);let v=await read();for(const fx of [...m.groups.PAR,...m.groups.COB,...m.groups.ESTROBOS]){const p=m.addresses[fx];assert.deepEqual(v.slice(p+1,p+5),col,`cor ${fx}`);assert.equal(v[p],base[p],`dimmer ${fx}`)}
  for(const fx of m.groups.MOVES){const p=m.addresses[fx];assert.equal(v[p+1],0);assert.equal(v[p+2],base[p+2]);assert.deepEqual(v.slice(p+8,p+12),base.slice(p+8,p+12))}
  ok(`Cena ${id}: 28 RGB corretos; níveis/direções preservados; moves fechados`)
 }
 await start(m.effects['TODOS:PISCA RAPIDO']);await start(402);let a=await read();await sleep(1200);assert.deepEqual((await read()).slice(0,376),a.slice(0,376));ok('Formatura interrompe ritmo e mantém luz estática');
 await start(403);await start(m.cues.PREGACAO);a=await read();for(const fx of m.groups.COB){const p=m.addresses[fx];assert.deepEqual(a.slice(p+1,p+5),[255,255,0,0])}for(const fx of m.groups.ESTROBOS){const p=m.addresses[fx];assert.deepEqual(a.slice(p+1,p+5),[0,0,0,0])}ok('Cena de culto remove novas cores sem resíduos');
 await start(403);await start(m.cues['APAGAR LUZES']);a=await read();for(const fx of [...m.groups.PAR,...m.groups.COB,...m.groups.ESTROBOS]){const p=m.addresses[fx];assert.deepEqual(a.slice(p+1,p+5),[0,0,0,0])}ok('APAGAR LUZES remove ambas as cenas');
 await start(402);ws.send(`${m.buttons[m.palette['33:VERMELHO']][0]}|255`);await sleep(650);a=await read();assert.deepEqual(a.slice(191,195),[255,0,0,0]);assert.deepEqual(a.slice(181,185),[0,0,255,0]);ok('PAR 20 muda para vermelho sem alterar PAR 19 azul');
 ws.send(`${m.buttons[m.palette['24:APAGAR']][0]}|255`);await sleep(650);a=await read();assert.deepEqual(a.slice(101,105),[0,0,0,0]);assert.deepEqual(a.slice(111,115),[0,0,255,0]);ok('PAR 11 apaga sem alterar PAR 12');
 report.success=true;
 }catch(e){report.success=false;report.error=e.stack;console.error(e);process.exitCode=1}finally{report.frames=frames;fs.writeFileSync('/tmp/validacao20-formatura.json',JSON.stringify(report,null,2));ws.close();udp.close()}};
