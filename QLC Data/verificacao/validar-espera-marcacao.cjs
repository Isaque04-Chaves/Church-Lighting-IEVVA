/* Integração no motor QLC+ 5.2.2: somente cópia com Loopback, sem saída física. */
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const [workspace,port='9999',output='/tmp/marcacao-motor.json']=process.argv.slice(2);
assert(workspace,'Informe cópia sem saída física');
cp.execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]};a=r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n)
assert a and all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in a)
`,workspace]);
const report={physicalOutput:false,success:false,checks:[]},wait=ms=>new Promise(r=>setTimeout(r,ms));
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`);const finish=require('./guardar-sessao-ws.cjs')(ws,output);let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith('QLC+API|getChannelsValues|')){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s)}};
const values=(universe=1,start=1,count=376)=>new Promise((resolve,reject)=>{assert(!pending);pending={resolve,timer:setTimeout(()=>reject(Error('Timeout Monitor DMX')),4000)};ws.send(`QLC+API|getChannelsValues|${universe}|${start}|${count}`)}).then(s=>{const a=s.split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[+a[i]-1]=+a[i+1];return v});
const call=async id=>{ws.send(`QLC+API|setFunctionStatus|${id}|1`);await wait(220)};
const set=(id,v)=>ws.send(`${id}|${v}`);
const addresses=[200,220,240,260],coords=v=>addresses.map(a=>v.slice(a,a+4));
const target=p=>Array.from({length:4},(_,m)=>{let x=Math.round(53760-p[m*2]*20480/100),y=Math.round(4352+p[m*2+1]*28160/100);return[x>>8,x%256,y>>8,y%256]});
const stage=async()=>Math.round(((await values(3,199,1))[198]||0)*7/255);
async function awaitStage(wanted,timeout=12000){const end=Date.now()+timeout;while(Date.now()<end){if(await stage()===wanted)return;await wait(40)}throw Error('Etapa não alcançada: '+wanted)}
ws.onopen=async()=>{
 let saved;
 try{
  const find=(x,id)=>{if(!x||typeof x!=='object')return;if(x.id===id)return x;for(const v of Object.values(x)){const r=find(v,id);if(r)return r}};
  const data=await(await fetch(`http://127.0.0.1:${port}/vc.json`)).json();
  saved=Array.from({length:4},(_,i)=>find(data,2376+i).value);
  assert.equal(find(data,2379).rangeLow,0);assert.equal(find(data,2379).rangeHigh,120);
  const a=Array.from({length:8},(_,i)=>find(data,2360+i).value);
  ws.send('VC_PAGE|4');await wait(800);await call(889);
  for(const [id,value]of [[2376,1],[2377,3],[2378,6]])set(id,value);
  for(const seconds of [0,1,3]){
   set(2379,seconds);
   const changeDeadline=Date.now()+2500;
   while(((await values(3,196,1))[195]||0)!==seconds && Date.now()<changeDeadline)await wait(100);
   assert.equal((await values(3,196,1))[195]||0,seconds,'Mesa confirmou a espera programada');
   await call(888);await awaitStage(2);assert.deepEqual(coords(await values()),target(a));await awaitStage(3);
   const deadline=Date.now()+8500;let firstWait=null,startedMoving=null,seen=[];
   while(Date.now()<deadline){const value=await stage();if(seen.at(-1)!==value)seen.push(value);if(value===4){if(firstWait===null)firstWait=Date.now();assert.deepEqual(coords(await values()),target(a),'Posição A deve ficar parada após o sinal');}if(value===5){startedMoving=Date.now();break;}await wait(35);}
   assert(startedMoving!==null,'Percurso não iniciou');
   if(seconds===0)assert(!seen.includes(4),'Espera zero não deve introduzir pausa');
   else{assert(firstWait!==null,'Etapa de espera ausente');const duration=startedMoving-firstWait;assert(duration>=seconds*1000-180&&duration<=seconds*1000+900,`Espera ${seconds}s observada: ${duration}ms`);}
   report.checks.push({waitSeconds:seconds,observedWaitMs:firstWait===null?0:startedMoving-firstWait,stages:seen,positionHeld:true});await call(889);await wait(500);
  }
  report.success=true;
 }catch(e){report.error=e.stack;process.exitCode=1;console.error(e.stack)}
 finally{await call(889);if(saved){saved.forEach((v,i)=>set(2376+i,v));await wait(300)}fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));finish();ws.close()}
};
