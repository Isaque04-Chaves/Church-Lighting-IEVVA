/* node validar-supervisao-ritmos.cjs COPIA_SEM_SAIDA PORTA RELATORIO */
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const [workspace,port,output]=process.argv.slice(2);assert(workspace&&port&&output);
execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]}
for x in r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n):
 if x.get('Plugin')=='Loopback':assert x.getparent().get('ID')=='2' and x.get('Line')=='0'
 else:
  assert x.get('Plugin')=='ArtNet' and x.getparent().get('ID')=='0' and x.get('Line')=='0'
  assert x.get('UID')=='127.0.0.1' or (x.get('UID','')=='' and x.get('Name')=='127.0.0.1')
  p=x.find('q:PluginParameters',n);assert p.get('outputIP')=='127.0.0.2' and p.get('transmitMode')=='Full'`,workspace]);
const report={physicalOutput:false,engine:null,checks:[]};const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),sleep=ms=>new Promise(r=>setTimeout(r,ms));let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.prefix)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){return new Promise((resolve,reject)=>{assert(!pending);pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>{pending=null;reject(Error(q));},5000)};ws.send(q);});}
async function channel(address){const a=(await query(`QLC+API|getChannelsValues|1|${address}|1`)).split('|');return Number(a[3]);}
const ok=s=>{report.checks.push(s);console.log('PASS '+s);};
ws.onopen=async()=>{try{
 report.engine=await require('./versao-qlc.cjs')(port);
 ws.send('QLC+API|setFunctionStatus|377|1');ws.send('QLC+API|setFunctionStatus|202|1');await sleep(1900);ws.send('VC_PAGE|1');ws.send('209|255');await sleep(250);const baseline=await channel(1);assert(baseline>0);
 ws.send('50|255');let low=false,returns=0,wasLow=false;const until=Date.now()+7000;
 while(Date.now()<until){const v=await channel(1);if(v<baseline*.15){low=true;wasLow=true;}if(v>baseline*.85&&wasLow){returns++;wasLow=false;}await sleep(40);}
 assert(low&&returns>=2,{low,returns});ok('Botão PISCA LENTO nativo/web: dois retornos completos de apagado para aceso');
 // Interrupção deliberada somente do sequenciador; o botão permanece acionado.
 ws.send('QLC+API|setFunctionStatus|218|0');await sleep(650);
 const status=await query('QLC+API|getFunctionStatus|218');assert.equal(status.split('|').at(-1),'Running',status);
 let recovered=false;for(let i=0;i<40;i++){if(await channel(1)>baseline*.85){recovered=true;break;}await sleep(40);}assert(recovered);ok('Supervisor reinicia o sequenciador interrompido e recupera o brilho');
 ws.send('QLC+API|setFunctionStatus|377|1');await sleep(350);assert.equal(await channel(1),baseline);await sleep(500);assert.equal(await channel(1),baseline);ok('PARAR EFEITOS mantém o brilho recuperado e o supervisor não religa o ritmo');
 report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}finally{ws.send('QLC+API|setFunctionStatus|377|1');fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();}};
