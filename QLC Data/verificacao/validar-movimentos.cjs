/* node validar-movimentos.cjs COPIA_SEM_SAIDA PORTA RELATORIO
 * Somente uma instância isolada, sem USB; ArtNet restrito a loopback é permitido.
 * Modifica apenas a memória da cópia isolada; não salva o arquivo.
 */
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const [workspace,port,output]=process.argv.slice(2);assert(workspace&&port&&output);
execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]}
for x in r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n):
 assert x.get('Plugin')=='Loopback' or (x.get('Plugin')=='ArtNet' and x.get('UID')=='127.0.0.1' and x.find('q:PluginParameters',n).get('outputIP')=='127.0.0.2')`,workspace]);
const report={physicalOutput:false,engine:'QLC+ 5.2.2',checks:[],positions:[]};
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),sleep=ms=>new Promise(r=>setTimeout(r,ms));let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.prefix)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){return new Promise((resolve,reject)=>{assert(!pending);pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>{pending=null;reject(Error(q));},5000)};ws.send(q);});}
async function values(){const a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[Number(a[i])-1]=Number(a[i+1]);return v;}
function find(o,id){if(!o||typeof o!=='object')return;if(o.id===id)return o;for(const v of Object.values(o)){const x=find(v,id);if(x)return x;}}
const read=async()=>(await fetch(`http://127.0.0.1:${port}/vc.json`)).json(),addr=[200,220,240,260],pads=[283,287,291,295];
function limited(scene,move,axis){const requested=Math.round(65280*report.positions[scene*8+move*2+axis]/100),raw=requested;return axis===0?Math.max(33280,Math.min(53760,raw)):Math.max(4352,Math.min(32512,raw));}
const ok=s=>{console.log('PASS '+s);report.checks.push(s);};
ws.onopen=async()=>{try{
 const beforeStart=await values();ws.send('VC_PAGE|3');await sleep(200);
 const mem=[25,35,40,45,55,25,75,30];for(let i=0;i<8;i++)ws.send(`${800+i}|${mem[i]}`);await sleep(250);ws.send('900|255');await sleep(900);let v=await values();for(let m=0;m<4;m++)for(let axis=0;axis<2;axis++){const raw=Math.round(65280*mem[m*2+axis]/100),expected=Math.max(axis?4352:33280,Math.min(axis?32512:53760,raw)),a=addr[m]+axis*2;assert.equal(v[a]*256+v[a+1],expected);}ok('Chamar cena na nova página antes de visitar Avançado aplica os quatro focos');
 ws.send('QLC+API|setFunctionStatus|216|1');await sleep(400);
 const presets=[[16,16,0,0],[40,0,64,0],[null,32,96,0],[null,48,180,0],[null,0,0,64],[null,64,200,96]],channels=[7,8,9,11,12];
 for(let i=0;i<6;i++){
  ws.send('VC_PAGE|4');ws.send('500|PAGE|0');await sleep(150);for(const [id,value]of [[505,201],[506,199],[507,77],[509,110]])ws.send(`${id}|${value}`);await sleep(250);ws.send('500|PAGE|1');ws.send('VC_PAGE|3');await sleep(100);const before=await values();ws.send(`${2120+i}|255`);await sleep(850);v=await values();const expected=[...presets[i],0];for(const a of addr)for(let j=0;j<5;j++)assert.equal(v[a+channels[j]],expected[j]===null?before[a+channels[j]]:expected[j],`Preset ${i} CH${channels[j]+1}`);
  for(let ch=0;ch<376;ch++)if(!addr.some(a=>channels.some((c,k)=>expected[k]!==null&&ch===a+c)))assert.equal(v[ch],before[ch],`Preset alterou canal ${ch+1}`);
  ws.send('VC_PAGE|4');ws.send('500|PAGE|0');await sleep(150);ws.send('505|173');const deadline=Date.now()+1200;let manual;do{await sleep(40);manual=await values();}while(!addr.every(a=>manual[a+7]===173)&&Date.now()<deadline);for(const a of addr)assert.equal(manual[a+7],173,'Ajuste manual precisa assumir em até 1,2 s após trocar de página');ws.send('VC_PAGE|3');ws.send(`${2120+i}|255`);await sleep(500);for(const a of addr)assert.equal((await values())[a+7],(expected[0]===null?173:expected[0]));ok(`Combinação ${i+1}: vence ajuste manual, preserva posição/brilho/foco/velocidade e CH13=0; cor preservada nas quatro combinações neutras; manual assume e preset pode ser repetido`);
 }
 for(let i=0;i<4;i++){const before=await values();ws.send(`${2130+i}|255`);await sleep(400);v=await values();for(const a of addr)assert.equal(v[a+6],[0,25,90,180][i]);for(let ch=0;ch<376;ch++)if(!addr.some(a=>ch===a+6))assert.equal(v[ch],before[ch]);ok(`Estrobo ${i}: só CH7, preserva todo o restante`);}
 const beforeStop=await values();ws.send('2103|255');await sleep(500);let stopped=await values();for(const a of addr)for(const ch of [6,7,8,9,11,12])assert.equal(stopped[a+ch],0);for(let ch=0;ch<376;ch++)if(!addr.some(a=>[6,7,8,9,11,12].some(c=>ch===a+c)))assert.equal(stopped[ch],beforeStop[ch]);ok('PADRÃO de Movimentos limpa só óptica e estrobo dos MOVEs');
 ws.send('VC_PAGE|4');await sleep(500);let padData=await read();for(let m=0;m<4;m++)for(const [axis,key]of [[0,'x'],[1,'y']])assert(Math.abs(find(padData,pads[m]).position[key]-(axis===0?340-Math.max(130,Math.min(210,mem[m*2]*2.55)):Math.max(17,Math.min(127,mem[m*2+1]*2.55))))<.01);ws.send('283|XYPAD|100|70');await sleep(400);let manualPosition=await values();assert.deepEqual(manualPosition.slice(200,204),[210,0,70,0]);ok('Voltar ao Avançado sincroniza os pads e libera movimento manual sem voltar ao foco');
 ws.send('QLC+API|setFunctionStatus|217|1');await sleep(300);report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}finally{fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();}};
