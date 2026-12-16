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
async function awaitPosition(expected) {
 const deadline=Date.now()+1200;
 let actual;
 do {
  actual=coords(await values());
  if(JSON.stringify(actual)===JSON.stringify(expected))return;
  await wait(40);
 }while(Date.now()<deadline);
 assert.deepEqual(actual,expected);
}
const stage=async()=>Math.round(((await values(3,199,1))[198]||0)*7/255);
async function awaitStage(wanted,timeout=12000){const end=Date.now()+timeout;while(Date.now()<end){if(await stage()===wanted)return;await wait(40)}throw Error('Etapa não alcançada: '+wanted)}
ws.onopen=async()=>{
 let saved;
 try{
  const data=await(await fetch(`http://127.0.0.1:${port}/vc.json`)).json();const find=(x,id)=>{if(!x||typeof x!=='object')return;if(x.id===id)return x;for(const v of Object.values(x)){const a=find(v,id);if(a)return a}};
  saved=Array.from({length:20},(_,i)=>find(data,2360+i).value);
  ws.send('VC_PAGE|4');await wait(600);await call(889);const baseline=await values();
  set(2376,3);set(2377,3);await wait(150);await call(888);await wait(450);assert.equal(await stage(),7);assert.deepEqual(await values(),baseline);report.checks.push('Tempos inválidos bloqueados: nenhuma posição, luz ou óptica alterada');
  const a=[30,20,40,30,60,40,70,50],b=[60,60,55,55,45,50,40,45];[...a,...b,1,3,6,2].forEach((v,i)=>set(2360+i,v));await wait(400);assert.deepEqual(await values(),baseline);report.checks.push('Editar16 posições individuais e tempos não movimenta os aparelhos');
  await call(888);await awaitStage(2);await awaitPosition(target(a));
  await awaitStage(3);await wait(100);let v=await values();for(const ad of addresses){assert.equal(v[ad+5],0);assert.equal(v[ad+6],0)}
  await awaitStage(4);await wait(100);v=await values();for(const ad of addresses)assert.equal(v[ad+5],255);
  await awaitStage(5);const first=coords(await values());await wait(500);const second=coords(await values());assert.notDeepEqual(first,second);
  await awaitStage(6);await awaitPosition(target(b));v=await values();for(const ad of addresses)assert.equal(v[ad+5],255);await wait(350);assert.deepEqual(await values(),v);
  const owned=new Set(addresses.flatMap(ad=>[0,1,2,3,5,6].map(ch=>ad+ch)));for(let ch=0;ch<376;ch++)if(!owned.has(ch))assert.equal(v[ch],baseline[ch],'Canal alheio alterado '+ch);
  report.checks.push('A exata, espera, um corte de dimmer, espera, percurso progressivo, B exata e retenção; óptica e demais aparelhos preservados');
  await call(888);await awaitStage(5);await wait(400);await call(888);await awaitStage(1,2500);await awaitStage(2);await awaitPosition(target(a));report.checks.push('Novo clique durante o percurso reinicia pela posição atual e retorna a A');
  await awaitStage(5);await wait(300);await call(889);await awaitStage(0,2500);await wait(160);const held=coords(await values());await wait(700);assert.deepEqual(coords(await values()),held);assert.equal(await stage(),0);report.checks.push('Parar acompanhamento conserva a posição atual');
  await call(888);await awaitStage(3);await call(217);await wait(1300);v=await values();for(const ad of addresses)assert.equal(v[ad+5],0);assert.equal(await stage(),0);await wait(700);for(const ad of addresses)assert.equal((await values())[ad+5],0);report.checks.push('Apagar durante o sinal cancela a sequência sem reacendimento posterior');
  await call(888);await awaitStage(5);await call(855);await awaitStage(0,2500);await wait(1800);const scene=coords(await values());await wait(450);assert.deepEqual(coords(await values()),scene);report.checks.push('Chamar cena existente cancela acompanhamento sem disputa de posições');
  ws.send('VC_PAGE|5');await wait(1500);await call(888);await awaitStage(5);const beforePad=await values(4,1,4);ws.send(`283|XYPAD|${(beforePad[0]+37)%255}|${(beforePad[2]+53)%255}`);await awaitStage(0,2500);report.checks.push('Pad manual cancela a marcação');
  await call(888);await awaitStage(2);await call(389);await awaitStage(0,2500);report.checks.push('CONTROLE MANUAL / INDEPENDENTES também cancela sem precisar arrastar pad');
  report.success=true;
 }catch(e){report.error=e.stack;process.exitCode=1;console.error(e.stack)}
 finally{await call(889);if(saved){saved.forEach((v,i)=>set(2360+i,v));await wait(250)}fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));finish();ws.close()}
};
