/* Execute somente contra a cópia indicada, aberta sem conexões físicas. */
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),cp=require('node:child_process');
const [workspace,port='18780',output='/tmp/dez-focos.json']=process.argv.slice(2);
assert(workspace,'Informe COPIA_SEM_SAIDA.qxw PORTA RELATORIO.json');
cp.execFileSync('python',['-c',`from lxml import etree as E
import sys
t=E.parse(sys.argv[1]);n={'q':t.getroot().nsmap[None]}
c=t.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n)
assert c and all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in c),'Cópia deve conter somente Loopback interno'
`,workspace]);
const current=JSON.parse(fs.readFileSync(path.join(__dirname,'../calibracao/2026-11-04-bcb3326/mapa.json')));
const snapshot={...current,focos:current.focos.map(s=>({...s,widget_chamada:900+s.indice,foco:s.nome,moves:s.moves.map(m=>({...m,dmx_ch1_a_ch4:m.ch1_a_ch4}))}))};
const addr=[200,220,240,260],positions=new Set(addr.flatMap(a=>[a,a+1,a+2,a+3]));
const report={physicalOutput:false,checks:[],success:false},wait=ms=>new Promise(r=>setTimeout(r,ms));
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`);const finishSocket=require('./guardar-sessao-ws.cjs')(ws,output);let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith('QLC+API|getChannelsValues|')){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s)}};
const values=()=>new Promise((resolve,reject)=>{pending={resolve,timer:setTimeout(()=>reject(Error('Timeout motor')),4000)};ws.send('QLC+API|getChannelsValues|1|1|376')}).then(s=>{const a=s.split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[+a[i]-1]=+a[i+1];return v});
const find=(x,id)=>{if(!x||typeof x!=='object')return;if(x.id===id)return x;for(const v of Object.values(x)){const r=find(v,id);if(r)return r}};
const data=async()=>await(await fetch(`http://127.0.0.1:${port}/vc.json`)).json();
const call=async i=>{ws.send(`QLC+API|setFunctionStatus|${i<8?855+i:874+i-8}|1`);await wait(1000)};
ws.onopen=async()=>{let saved;
 try{
  ws.send('VC_PAGE|3');await wait(1400);const base=await values();let d=await data();
  saved=Array.from({length:16},(_,i)=>find(d,864+i).value);
  for(const scene of snapshot.focos){const i=scene.widget_chamada-900;await call(i);const v=await values();for(let m=0;m<4;m++)assert.deepEqual(v.slice(addr[m],addr[m]+4),scene.moves[m].dmx_ch1_a_ch4,scene.foco);for(let ch=0;ch<376;ch++)if(!positions.has(ch))assert.equal(v[ch],base[ch]);report.checks.push(scene.foco+': quatro posições exatas do checkpoint; demais canais preservados');}
  for(let i=8;i<10;i++){
   const memory=Array.from({length:8},(_,k)=>[20+i+k*2,70-k*3][k%2]);
   const before=await values();memory.forEach((v,k)=>ws.send(`${800+i*8+k}|${v}`));await wait(450);assert.deepEqual(await values(),before,'Editar memória não pode mover aparelhos');
   await call(i);const v=await values();for(let m=0;m<4;m++){const x=Math.round(53760-memory[m*2]*20480/100),y=Math.round(4352+memory[m*2+1]*28160/100);assert.deepEqual(v.slice(addr[m],addr[m]+4),[x>>8,x%256,y>>8,y%256]);}for(let ch=0;ch<376;ch++)if(!positions.has(ch))assert.equal(v[ch],base[ch]);report.checks.push(`${i===8?'CENTRALIZAR OS QUATRO':'FUNDO DA IGREJA'}: edição independente sem movimento e chamada nas quatro posições configuradas`);
  }
  await call(0);await call(9);await call(0);const v=await values();for(let m=0;m<4;m++)assert.deepEqual(v.slice(addr[m],addr[m]+4),snapshot.focos[0].moves[m].dmx_ch1_a_ch4);report.checks.push('Alternância entre cenas novas/antigas e repetição preservadas');
  d=await data();for(let i=0;i<64;i++)assert.equal(find(d,800+i).value,Number(snapshot.protegido.memorias[800+i].Value));
  report.success=true;
 }catch(e){report.error=e.stack;process.exitCode=1;console.error(e.stack)}
 finally{if(saved){saved.forEach((v,i)=>ws.send(`${864+i}|${v}`));await wait(400);}fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));finishSocket();ws.close()}
};
