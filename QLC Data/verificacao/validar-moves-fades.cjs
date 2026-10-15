/* node validar-moves-fades.cjs COPIA_SEM_SAIDA PORTA RELATORIO */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const [workspace,port,output]=process.argv.slice(2);assert(workspace&&/^\d+$/.test(port)&&output);
execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]}
assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in r.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n))`,workspace]);
const report={at:new Date().toISOString(),physicalOutput:false,engine:'QLC+ 5.2.2',testSHA256:createHash('sha256').update(fs.readFileSync(workspace)).digest('hex'),checks:[],fades:[]};
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),sleep=ms=>new Promise(r=>setTimeout(r,ms));let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.prefix)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){assert(!pending);return new Promise((resolve,reject)=>{pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>{pending=null;reject(Error(q));},5000)};ws.send(q);});}
async function values(){const a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[Number(a[i])-1]=Number(a[i+1]);return v;}
async function fn(id,time=400){ws.send(`QLC+API|setFunctionStatus|${id}|1`);await sleep(time);}
function find(o,id){if(!o||typeof o!=='object')return;if(o.id===id)return o;for(const x of Object.values(o)){const r=find(x,id);if(r)return r;}}
const vc=async()=> (await fetch(`http://127.0.0.1:${port}/vc.json`)).json();
const addr=[200,220,240,260],pads=[283,287,291,295];
const ok=label=>{report.checks.push(label);console.log('PASS '+label);};
ws.onopen=async()=>{try{
 // Exercita o curso completo em cópia sem saída; os padrões são verificados no teste de limites.
 for(let i=0;i<16;i++) ws.send(`${600+i}|${i%2?100:0}`); await sleep(250);
 ws.send('VC_PAGE|3');await sleep(200);await fn(389);
 for(let i=0;i<4;i++){
  ws.send(`${pads[i]}|XYPAD|61.5|191.25`);await sleep(300);const v=await values();assert.deepEqual(v.slice(addr[i],addr[i]+4),[193,128,63,192]);
  await fn(378+i,500);const data=await vc();assert.deepEqual(find(data,pads[i]).position,{x:127.5,y:127.5});
  ok(`MOVE ${i+1}: pad invertido de 16 bits e centro no próprio joystick`);
 }
 for(const [mode,members]of [[638,[0,3]],[639,[1,2]],[640,[0,1,2,3]]]){
  await fn(mode,1500);
  for(const member of members){for(const tilt of [40.25,210.5]){
   ws.send(`${pads[member]}|XYPAD|60.5|${tilt}`);await sleep(350);const v=await values();
   for(const dest of members){assert.deepEqual(v.slice(addr[dest]+2,addr[dest]+4),v.slice(addr[member]+2,addr[member]+4));
    const pan=v[addr[dest]]*256+v[addr[dest]+1],source=v[addr[member]]*256+v[addr[member]+1];
    const mirrored=mode===640?Math.floor(dest/2)!==Math.floor(member/2):dest!==member;
    assert.equal(mirrored?pan+source:pan-source,mirrored?65280:0);
   }
  }ok(`Sincronismo ${mode}: pad ${member+1} comanda; somente Pan espelhado em dois Tilts`);}
 }
 await fn(389);ws.send('600|20');ws.send('601|80');await sleep(200);ws.send('283|XYPAD|0|120');await sleep(400);let v=await values();assert.deepEqual(v.slice(200,202),[204,0]);ws.send('600|0');ws.send('601|100');await sleep(200);ok('Limite interno de Pan aplicado pelo roteador e restaurado');
 for(let id=502;id<=510;id++){
  const channel=id-498; // 502→CH5 (índice 4), até 510→CH13.
  for(const value of [77,255,0]){ws.send(`${id}|${value}`);await sleep(250);v=await values();for(const p of addr)assert.equal(v[p+channel],value,`Ajuste ${id}`);}
  ok(`Ajuste manual CH${channel+1}: 77, 255 e zero nos quatro MOVEs`);
 }
 for(const id of [216,217,216,217]){await fn(id,500);const expected=id===216?255:0;v=await values();const data=await vc();for(const p of addr)assert.equal(v[p+5],expected);for(const widget of [262,263,264,265,503])assert.equal(find(data,widget).value,expected);}
 ok('ACENDER/APAGAR repetidos sincronizam CH6 e as cinco barras');
 ws.send('VC_PAGE|0');await sleep(200);
 for(const [button,time]of [[617,800],[618,1600],[619,3200],[618,1600]]){
  ws.send(`${button}|255`);await sleep(300);assert.equal(find(await vc(),616).currentTime,time);
  await fn(200,time+300);assert.equal((await values())[3],0);
  const started=performance.now();ws.send('QLC+API|setFunctionStatus|202|1');let sample,elapsed;
  do{await sleep(40);sample=(await values())[3];elapsed=performance.now()-started;}while(sample<250&&elapsed<time+800);
  assert(sample>=250&&Math.abs(elapsed-time)<300,`${time}: ${elapsed}`);report.fades.push({expected_ms:time,observed_ms:Math.round(elapsed),threshold:250});
 }
 ok('Rápido, padrão, lento e retorno ao padrão medidos no canal de cor');report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}finally{for(let i=0;i<16;i++) ws.send(`${600+i}|${[40,60,20,50][i%4]}`); await sleep(250);fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();}};
ws.onerror=e=>{console.error(e.message);process.exitCode=1;ws.close();};
