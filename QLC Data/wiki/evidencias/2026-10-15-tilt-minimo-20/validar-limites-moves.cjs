/* node validar-limites-moves.cjs COPIA_SEM_SAIDA PORTA RELATORIO
 * Execute antes dos demais testes, logo após abrir uma cópia nova no QLC+.
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const [workspace,port,output]=process.argv.slice(2);assert(workspace&&/^\d+$/.test(port)&&output);
execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]}
assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in r.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n))`,workspace]);
const report={at:new Date().toISOString(),engine:'QLC+ 5.2.2',physicalOutput:false,testSHA256:createHash('sha256').update(fs.readFileSync(workspace)).digest('hex'),checks:[]};
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),sleep=ms=>new Promise(r=>setTimeout(r,ms));let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.prefix)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){assert(!pending);return new Promise((resolve,reject)=>{pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>{pending=null;reject(Error(q));},5000)};ws.send(q);});}
async function values(){const a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[Number(a[i])-1]=Number(a[i+1]);return v;}
function find(o,id){if(!o||typeof o!=='object')return;if(o.id===id)return o;for(const x of Object.values(o)){const f=find(x,id);if(f)return f;}}
async function read(){return(await fetch(`http://127.0.0.1:${port}/vc.json`)).json();}
const addr=[200,220,240,260],pads=[283,287,291,295],defaults=[40,60,20,50];
const ok=s=>{report.checks.push(s);console.log('PASS '+s);};
function position(v,i){return [v[addr[i]]*256+v[addr[i]+1],v[addr[i]+2]*256+v[addr[i]+3]];}
function bounded(v,i){const [p,t]=position(v,i);assert(p>=26112&&p<=39168,`Pan MOVE ${i+1}: ${p}`);assert(t>=32640&&t<=52224,`Tilt MOVE ${i+1}: ${t}`);}
ws.onopen=async()=>{try{
 let data=await read(),v=await values();
 for(let i=0;i<4;i++){
  assert.deepEqual(find(data,pads[i]).position,{x:127.5,y:102});
  assert.deepEqual(v.slice(addr[i],addr[i]+4),[127,128,153,0]);
  assert.deepEqual(v.slice(addr[i]+4,addr[i]+14),Array(10).fill(0));
  for(let j=0;j<4;j++){const w=find(data,600+i*4+j);assert.equal(w.value,defaults[j]);assert.equal(w.rangeLow,0);assert.equal(w.rangeHigh,100);assert(w.visible);}
 }
 ok('Abertura: quatro pads em 50%/40%, limites 40–60/20–50, feixes e demais canais apagados');
 ws.send('VC_PAGE|3');ws.send('500|PAGE|1');await sleep(200);data=await read();
 assert.equal(find(data,500).currentPage,1);for(let i=0;i<4;i++)assert(find(data,720+i*2).visible);
 ok('Página LIMITES nativa torna visíveis os quatro conjuntos de controles percentuais');
 const before=await values();
 for(let i=0;i<4;i++){
  ws.send(`${pads[i]}|XYPAD|0|0`);await sleep(300);v=await values();assert.deepEqual(position(v,i),[39168,52224]);
  ws.send(`${pads[i]}|XYPAD|255|255`);await sleep(300);v=await values();assert.deepEqual(position(v,i),[26112,32640]);
  for(let a=0;a<376;a++)if(!addr.some(p=>a>=p&&a<p+4))assert.equal(v[a],before[a],`Canal externo alterado ${a+1}`);
  ok(`MOVE ${i+1}: mínimos/máximos aplicados aos dois eixos, sem alterar outros canais`);
 }
 // Faixas independentes por aparelho; par inválido conserva a última faixa aceita.
 ws.send('600|45');await sleep(200);ws.send('283|XYPAD|0|0');await sleep(300);assert.equal(position(await values(),0)[0],35904);
 ws.send('600|80');await sleep(200);ws.send('283|XYPAD|0|0');await sleep(300);assert.equal(position(await values(),0)[0],35904);
 ws.send('283|XYPAD|255|255');await sleep(300);assert.equal(position(await values(),0)[0],26112);
 ws.send('600|40');await sleep(200);ok('Limite nativo altera imediatamente a faixa; mínimo maior que máximo conserva a última faixa válida');
 for(const [mode,members]of [[638,[0,3]],[639,[1,2]],[640,[0,1,2,3]]]){
  ws.send(`QLC+API|setFunctionStatus|${mode}|1`);await sleep(1600);
  for(const source of members){for(const [x,y]of [[0,0],[255,255]]){
   ws.send(`${pads[source]}|XYPAD|${x}|${y}`);await sleep(300);v=await values();
   for(const dest of members){bounded(v,dest);const p=position(v,dest),s=position(v,source);assert.equal(p[1],s[1]);
    const reflected=mode===640?Math.floor(dest/2)!==Math.floor(source/2):dest!==source;assert.equal(reflected?p[0]+s[0]:p[0]-s[0],reflected?65280:0);
   }
  }}ok(`Grupo ${mode}: qualquer pad respeita limites dos seguidores, Pan espelhado e Tilt igual`);
 }
 ws.send('QLC+API|setFunctionStatus|389|1');await sleep(300);
 ws.send('QLC+API|setFunctionStatus|382|1');await sleep(700);v=await values();for(let i=0;i<4;i++)assert.deepEqual(position(v,i),[32640,32640]);
 ok('Centralizar mantém o joystick em 50%/50% dentro das faixas');report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}finally{
 for(let i=0;i<16;i++)ws.send(`${600+i}|${defaults[i%4]}`);ws.send('500|PAGE|0');await sleep(250);
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();
}};
ws.onerror=e=>{console.error(e.message);process.exitCode=1;ws.close();};
