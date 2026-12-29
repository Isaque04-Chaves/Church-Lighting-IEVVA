/* node validar-moves-fades.cjs COPIA_SEM_SAIDA PORTA RELATORIO */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const [workspace,port,output]=process.argv.slice(2);assert(workspace&&/^\d+$/.test(port)&&output);
execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]}
assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in r.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n))`,workspace]);
const report={at:new Date().toISOString(),physicalOutput:false,engine:null,testSHA256:createHash('sha256').update(fs.readFileSync(workspace)).digest('hex'),checks:[],fades:[]};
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
 report.engine=await require('./versao-qlc.cjs')(port);
 await sleep(1200);ws.send('VC_PAGE|3');await sleep(300);const base=await values();const dim=addr.map(a=>a+5);
 for(const culto of [844,845,846]){
  await fn(culto,300);
  for(const [id,target] of [[216,255],[217,0]]){
   const start=performance.now();ws.send(`QLC+API|setFunctionStatus|${id}|1`);const samples=[];
   while(performance.now()-start<1250){const v=await values();samples.push({ms:Math.round(performance.now()-start),levels:dim.map(a=>v[a])});for(let c=0;c<v.length;c++)if(!dim.includes(c))assert.equal(v[c],base[c],`Canal${c+1}`);await sleep(30);}
   const levels=samples.map(s=>s.levels[0]);assert(samples.every(s=>s.levels.every(v=>v===s.levels[0])),'Quatro dimmers sincronizados');assert(levels.some(v=>v>30&&v<220),'Fade deve ter valores intermediários');assert.equal(levels.at(-1),target);
   for(let i=1;i<levels.length;i++)assert(target===255?levels[i]>=levels[i-1]:levels[i]<=levels[i-1],'Rampa monotônica');
   const first=samples.find(s=>target===255?s.levels[0]>0:s.levels[0]<255),last=samples.find(s=>s.levels[0]===target);const duration=last.ms-first.ms;assert(duration>=650&&duration<=950,`Fade esperado800ms, medido${duration}`);
   report.fades.push({culto,function:id,target,durationMs:duration,samples});
  }
 }
 ok('Seis rampas de0,8s, quatro MOVEs, independentes dos três fades do CULTO; demais canais preservados');
 // Reverter durante a rampa deve partir do nível atual sem salto.
 await fn(216,350);const before=await values();await fn(217,1200);assert(dim.every(a=>before[a]>0&&before[a]<255));const after=await values();assert(dim.every(a=>after[a]===0));ok('APAGAR durante ACENDER interrompe a rampa e termina apagado');
 report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e);process.exitCode=1;}finally{fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();}};
