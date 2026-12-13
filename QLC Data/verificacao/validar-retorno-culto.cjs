/* QLC+ real, cópia de teste sem saída física; Node 22+. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const [workspace,port='9999',mode]=process.argv.slice(2);
assert(workspace && /^\d+$/.test(port) && (!mode || mode === '--artnet'));
const dimmers=[1,11,21,31,41,51,61,71,81,91,101,111,121,131,141,151,283,298,313,328,345,353,361,369,206,226,246,266];
let stable=false, frames=0, firstFrame, badFrame;
const udp = mode && require('./artnet-local.cjs')(workspace, row => {
 if (!stable) return;
 frames++;
 const sample = dimmers.map(k => row[k-1]);
 if (!firstFrame) firstFrame = sample;
 if (sample.some((value, i) => value !== firstFrame[i])) badFrame ||= {frame:frames,sample};
});
if (!udp) execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]}
assert all(x.get('Plugin')=='Loopback' for x in r.xpath('//q:InputOutputMap//q:Output',namespaces=n))`,workspace]);
const metadata=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../wiki/console-nativa-audit.json')));
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),wait=ms=>new Promise(r=>setTimeout(r,ms));let pending;
ws.onmessage=e=>{if(pending&&String(e.data).startsWith(pending.prefix)){clearTimeout(pending.timer);const p=pending;pending=null;p.resolve(String(e.data));}};
function query(q){return new Promise((resolve,reject)=>{assert(!pending);pending={resolve,prefix:q.split('|').slice(0,2).join('|')+'|',timer:setTimeout(()=>{pending=null;reject(Error(q));},4000)};ws.send(q);});}
const call=id=>ws.send(`QLC+API|setFunctionStatus|${id}|1`);
async function stopped(id){const s=await query(`QLC+API|getFunctionStatus|${id}`);assert(!s.endsWith('|Running'),s);}
async function levels(){const a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),r=[];for(let i=0;i<a.length;i+=4)r[+a[i]]=+a[i+1];return r;}
ws.onopen=async()=>{try{
 for(const [name,id] of Object.entries(metadata.effects)){
  call(377);call(193);await wait(100);call(id);await wait(250);call(961);await wait(350);
  await stopped(id);await stopped(metadata.chasers[name]);
  console.log('PASS supervisor e sequenciador encerrados: '+name);
 }
 // Aleatório dos MOVEs também deve ceder o controle à Ressonância.
 call(965);await wait(350);call(890);await wait(250);call(962);await wait(400);await stopped(890);
 call(193);await wait(3700);
 // Com uma saída local, confira todos os quadros completos, inclusive entre
 // duas consultas ao monitor. Mantenha o teste original em uma cópia sem rede.
 stable = true;
 const first=await levels();
 let changed=0;
 for(let i=0;i<50;i++){
  const now=await levels();
  if(udp) {
   if(firstFrame && dimmers.some((k,j)=>now[k]!==firstFrame[j])) changed++;
  } else assert.deepEqual(dimmers.map(k=>now[k]),dimmers.map(k=>first[k]),'Oscilação residual após o retorno ao Culto');
  await wait(50);
 }
 stable = false;
 if(udp) {
  assert(frames>=100, 'Quantidade de quadros insuficiente');
  assert.deepEqual(firstFrame, dimmers.map(()=>255), 'Esperado Louvor com GERAL a 100%');
  assert.equal(badFrame, undefined, JSON.stringify(badFrame));
  console.log('PASS',frames,'quadros ArtDMX estáveis. Leituras intermediárias divergentes no monitor',changed,'de 50');
 }
 console.log('PASS 28 intensidades estáveis após retorno ao Culto; aleatório dos MOVEs encerrado');
}catch(e){console.error(e);process.exitCode=1;}finally{call(377);ws.close();if(udp)udp.close();}};
ws.onerror=e=>{console.error(e.message);if(udp)udp.close();process.exitCode=1;};
