/* QLC+ real, cópia de teste sem saída física; Node 22+. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const [workspace,port='9999']=process.argv.slice(2);
assert(workspace);
execFileSync('python3',['-c',`from lxml import etree as E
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
 const dimmers=[1,11,21,31,41,51,61,71,81,91,101,111,121,131,141,151,283,298,313,328,345,353,361,369,206,226,246,266];
 const first=await levels();
 for(let i=0;i<50;i++){const now=await levels();assert.deepEqual(dimmers.map(k=>now[k]),dimmers.map(k=>first[k]),'Oscilação residual após o retorno ao Culto');await wait(50);}
 console.log('PASS 28 intensidades estáveis após retorno ao Culto; aleatório dos MOVEs encerrado');
}catch(e){console.error(e);process.exitCode=1;}finally{call(377);ws.close();}};
