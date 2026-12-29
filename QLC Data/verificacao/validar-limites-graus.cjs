/* node validar-cenas-moves.cjs COPIA_SEM_SAIDA PORTA RELATORIO
 * Somente uma instância isolada, sem USB; ArtNet restrito a loopback é permitido.
 * Deixa 64 valores de teste na memória da cópia para o teste de salvar/reabrir.
 */
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const [workspace,port,output]=process.argv.slice(2);assert(workspace&&port&&output);
execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]}
for x in r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n):
 assert x.get('Plugin')=='Loopback' or (x.get('Plugin')=='ArtNet' and x.get('UID')=='127.0.0.1' and x.find('q:PluginParameters',n).get('outputIP')=='127.0.0.2')`,workspace]);
const report={physicalOutput:false,engine:null,checks:[],positions:[]};
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),sleep=ms=>new Promise(r=>setTimeout(r,ms));let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.prefix)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){return new Promise((resolve,reject)=>{assert(!pending);pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>{pending=null;reject(Error(q));},5000)};ws.send(q);});}
async function values(){const a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[Number(a[i])-1]=Number(a[i+1]);return v;}
function find(o,id){if(!o||typeof o!=='object')return;if(o.id===id)return o;for(const v of Object.values(o)){const x=find(v,id);if(x)return x;}}
const read=async()=>(await fetch(`http://127.0.0.1:${port}/vc.json`)).json(),addr=[200,220,240,260],pads=[283,287,291,295];
const ok=s=>{console.log('PASS '+s);report.checks.push(s);};
ws.onopen=async()=>{try{
 report.engine=await require('./versao-qlc.cjs')(port);
 const pan=v=>(43520-v)*90/10240,tilt=v=>(v-32512)*100/28160;
 const positions=async()=>{const v=await values();return addr.map(a=>[pan(v[a]*256+v[a+1]),tilt(v[a+2]*256+v[a+3])]);};
 function near(a,b){assert(Math.abs(a-b)<.01,`${a} != ${b}`);}
 const initial=await values();for(const a of addr)assert.deepEqual(initial.slice(a,a+4),[170,0,127,0]);ok('Abertura dos quatro MOVEs em Pan 0° e Tilt 0°, CH1=170, CH3=127');
 ws.send('VC_PAGE|4');await sleep(300);ws.send('QLC+API|setFunctionStatus|389|1');await sleep(300);
 for(let i=0;i<4;i++){
  for(const [x,y,ep,et] of [[0,0,-90,-100],[255,255,90,0],[170,127,0,0]]){ws.send(`${pads[i]}|XYPAD|${x}|${y}`);await sleep(350);const p=await positions();near(p[i][0],ep);near(p[i][1],et);}
  ws.send(`${pads[i]}|XYPAD|140|50`);await sleep(350);const lower=(await positions())[i];ws.send(`${pads[i]}|XYPAD|180|100`);await sleep(350);const upper=(await positions())[i];assert(upper[0]>lower[0]&&upper[1]>lower[1],'Pan do controle manual reduz DMX quando X aumenta; Tilt permanece direto');
  ws.send(`QLC+API|setFunctionStatus|${378+i}|1`);await sleep(650);const p=await positions();near(p[i][0],0);near(p[i][1],0);ok(`MOVE ${i+1}: extremos -90/+90 e -100/0, centro 0°/0°`);
 }
 for(const [mode,members] of [[638,[0,3]],[639,[1,2]],[640,[0,1,2,3]]]){ws.send(`QLC+API|setFunctionStatus|${mode}|1`);await sleep(1600);for(const member of members){ws.send(`${pads[member]}|XYPAD|180|100`);await sleep(400);const p=await positions();for(const dest of members){const reflect=mode===640?Math.floor(dest/2)!==Math.floor(member/2):dest!==member;near(p[dest][0],p[member][0]*(reflect?-1:1));near(p[dest][1],p[member][1]);}ok(`Grupo ${mode}, fonte ${member+1}: Pan espelhado em graus; Tilt igual`);}}
 ws.send('QLC+API|setFunctionStatus|389|1');await sleep(300);
 async function limits(move,a){for(let i=0;i<4;i++){const value=a[i]+180;ws.send(`${2004+move*8+i*2}|${value%256}`);ws.send(`${2005+move*8+i*2}|${Math.floor(value/256)}`);}await sleep(100);ws.send('2036|255');await sleep(300);ws.send('2036|0');await sleep(200);}
 await limits(0,[-30,45,-60,-10]);ws.send('283|XYPAD|0|0');await sleep(400);let p=await positions();near(p[0][0],-30);near(p[0][1],-60);ws.send('283|XYPAD|255|255');await sleep(400);p=await positions();near(p[0][0],45);near(p[0][1],-10);ok('Campos de limites internos aplicam faixas individuais em graus');
 await limits(0,[45,-30,-60,-10]);ws.send('283|XYPAD|0|0');await sleep(400);p=await positions();near(p[0][0],-30);near(p[0][1],-60);ok('Mínimo maior que máximo é rejeitado pelo motor');
 await limits(0,[-90,90,-100,0]);
 const before=await values();ws.send('VC_PAGE|3');for(let scene=0;scene<8;scene++){for(let move=0;move<4;move++){ws.send(`${800+scene*8+move*2}|0`);ws.send(`${801+scene*8+move*2}|100`);}await sleep(120);ws.send(`${900+scene}|255`);await sleep(850);p=await positions();const v=await values();for(let m=0;m<4;m++){near(p[m][0],90);near(p[m][1],0);}for(let ch=0;ch<376;ch++)if(!addr.some(a=>ch>=a&&ch<a+4))assert.equal(v[ch],before[ch]);ok(`Foco ${scene+1}: respeita limites em graus e preserva demais canais`);}
 report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}finally{fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();}};
