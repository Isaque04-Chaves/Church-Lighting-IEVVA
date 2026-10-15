/* node validar-percentuais-nativos.cjs COPIA_SEM_SAIDA PORTA RELATORIO */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const [workspace,port,output]=process.argv.slice(2);assert(workspace&&/^\d+$/.test(port)&&output);
execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]}
assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in r.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n))
for i in range(847,855):
 f=r.find('q:Engine/q:Function[@ID="%s"]'%i,n);assert f is not None and f.get('Type')=='Script';assert not any('setFixture' in (c.text or '') for c in f.findall('q:Command',n))`,workspace]);
const report={at:new Date().toISOString(),engine:'QLC+ 5.2.2',physicalOutput:false,testSHA256:createHash('sha256').update(fs.readFileSync(workspace)).digest('hex'),checks:[]};
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),sleep=ms=>new Promise(r=>setTimeout(r,ms));let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.prefix)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){assert(!pending);return new Promise((resolve,reject)=>{pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>{pending=null;reject(Error(q));},5000)};ws.send(q);});}
async function values(){const a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[Number(a[i])-1]=Number(a[i+1]);return v;}
function find(o,id){if(!o||typeof o!=='object')return;if(o.id===id)return o;for(const x of Object.values(o)){const f=find(x,id);if(f)return f;}}
async function read(){return(await fetch(`http://127.0.0.1:${port}/vc.json`)).json();}
const addr=[200,220,240,260],pads=[283,287,291,295];const ok=s=>{report.checks.push(s);console.log('PASS '+s);};
async function readings(){const v=await values(),data=await read();for(let i=0;i<4;i++)for(let axis=0;axis<2;axis++){const widget=find(data,701+i*3+axis);assert.equal(widget.valueDisplay,'Percentage');assert.equal(widget.sliderMode,'Adjust');const p=addr[i]+axis*2,expected=Math.min(100,(v[p]*256+v[p+1])*100/65280);assert(Math.round(widget.value*100/255)===Math.round(expected),`MOVE ${i+1} ${axis}: leitura ${widget.value}, esperado ${expected}%`);}return v;}
ws.onopen=async()=>{try{
 // Exercita o curso completo em cópia sem saída; os padrões são verificados no teste de limites.
 for(let i=0;i<16;i++) ws.send(`${600+i}|${i%2?100:0}`); await sleep(250);
 ws.send('VC_PAGE|3');ws.send('QLC+API|setFunctionStatus|389|1');await sleep(350);
 for(let i=0;i<4;i++){
  for(const [x,y]of [[255,255],[0,0],[63.75,191.25],[252.45,249.9]]){ws.send(`${pads[i]}|XYPAD|${x}|${y}`);await sleep(450);await readings();}
  ok(`MOVE ${i+1}: leituras nativas em 0%, 100%, 75%/25% e 1%/2%`);
  ws.send(`QLC+API|setFunctionStatus|${378+i}|1`);await sleep(600);await readings();const data=await read();for(const id of [701+i*3,702+i*3])assert.equal(Math.round(find(data,id).value*100/255),50);ok(`MOVE ${i+1}: centralização mostra 50%/50%`);
 }
 for(const [mode,members]of [[638,[0,3]],[639,[1,2]],[640,[0,1,2,3]]]){
  ws.send(`QLC+API|setFunctionStatus|${mode}|1`);await sleep(1600);
  for(const member of members){ws.send(`${pads[member]}|XYPAD|51|153`);await sleep(450);const v=await readings();const data=await read();for(const dest of members){assert.deepEqual(v.slice(addr[dest]+2,addr[dest]+4),v.slice(addr[member]+2,addr[member]+4));assert.equal(Math.round(find(data,702+dest*3).value*100/255),40);}ok(`Grupo ${mode}, pad ${member+1}: indicadores acompanham seguidores e Tilt igual`);}
 }
 ws.send('QLC+API|setFunctionStatus|389|1');await sleep(300);
 const before=await values();for(let i=0;i<4;i++)for(let axis=0;axis<2;axis++){
  const id=701+i*3+axis;
  for(const input of [1,255,0]){ws.send(`${id}|${input}`);await sleep(500);assert.deepEqual(await values(),before,'Indicador alterou saída física');await readings();}
 }
 ok('Mexer nos oito indicadores (mínimo, máximo e zero pela API) não altera nenhum canal físico e a leitura se recupera');
 for(let i=0;i<8;i++)ws.send(`QLC+API|setFunctionStatus|${847+i}|0`);await sleep(1200);assert.deepEqual(await values(),before);await readings();ok('Leituras retomam após parar seus marcadores, sem alterar equipamentos');
 report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}finally{for(let i=0;i<16;i++) ws.send(`${600+i}|${[40,60,20,50][i%4]}`); await sleep(250);fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();}};
ws.onerror=e=>{console.error(e.message);process.exitCode=1;ws.close();};
