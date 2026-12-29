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
function limited(scene,move,axis){const requested=Math.round(65280*report.positions[scene*8+move*2+axis]/100),raw=requested;return axis===0?Math.max(33280,Math.min(53760,raw)):Math.max(4352,Math.min(32512,raw));}
const ok=s=>{console.log('PASS '+s);report.checks.push(s);};
ws.onopen=async()=>{try{
 report.engine=await require('./versao-qlc.cjs')(port);
 ws.send('VC_PAGE|4');ws.send('QLC+API|setFunctionStatus|389|1');await sleep(250);
 // Percurso sem os limites antigos.
 for(const pos of [0,255]){for(const id of pads)ws.send(`${id}|XYPAD|${pos}|${pos}`);await sleep(350);const v=await values();for(const a of addr)assert.deepEqual(v.slice(a,a+4),pos===0?[210,0,17,0]:[130,0,127,0]);}
 ok('Quatro pads respeitam os padrões Pan -90/+90 e Tilt -100/0');
 const before=await values();
 for(let scene=0;scene<8;scene++)for(let move=0;move<4;move++)for(let axis=0;axis<2;axis++){
  const i=scene*8+move*2+axis,value=i===0?0:i===1?100:(scene*11+move*7+axis*19)%101;
  report.positions[i]=value;ws.send(`${800+i}|${value}`);
 }
 await sleep(350);assert.deepEqual(await values(),before);const data=await read();for(let i=0;i<64;i++)assert.equal(find(data,800+i).value,report.positions[i]);
 ok('64 valores individuais editados e lidos; editar memória não move nem acende aparelhos');
 ws.send('QLC+API|setFunctionStatus|640|1');await sleep(1600);ws.send('VC_PAGE|3');
 for(let scene=0;scene<8;scene++){
  ws.send('VC_PAGE|3');ws.send(`${900+scene}|255`);await sleep(800);const v=await values();ws.send('VC_PAGE|4');const syncDeadline=Date.now()+1600;let d;do{await sleep(50);d=await read();}while(!pads.every((id,m)=>['x','y'].every((key,axis)=>Math.abs(find(d,id).position[key]-(axis===0?340-limited(scene,m,0)/256:limited(scene,m,1)/256))<.01))&&Date.now()<syncDeadline);
  for(let move=0;move<4;move++)for(let axis=0;axis<2;axis++){
   const expected=limited(scene,move,axis),p=addr[move]+axis*2;
   assert.equal(v[p]*256+v[p+1],expected,`Foco ${scene}, MOVE ${move+1}, eixo ${axis}`);
   const indicator=find(d,701+move*3+axis);assert.equal(Math.round(indicator.value*100/255),Math.round(100*limited(scene,move,axis)/65280),`Foco ${scene}: indicador superior deve coincidir com editor`);
   const actual=find(d,pads[move]).position[axis===0?'x':'y'];assert(Math.abs(actual-report.positions[scene*8+move*2+axis]*2.55)<.01);
  }
  for(let channel=0;channel<376;channel++)if(!addr.some(a=>channel>=a&&channel<a+4))assert.equal(v[channel],before[channel]);
  ws.send('283|XYPAD|76.5|178.5');await sleep(250);ws.send('VC_PAGE|3');ws.send(`${900+scene}|255`);await sleep(850);const recalled=await values();
  for(let move=0;move<4;move++)for(let axis=0;axis<2;axis++){const p=addr[move]+axis*2;assert.equal(recalled[p]*256+recalled[p+1],limited(scene,move,axis),'Repetir foco depois do manual');}
  ws.send('QLC+API|setFunctionStatus|382|1');await sleep(800);const centered=await values();for(const a of addr)assert.deepEqual(centered.slice(a,a+4),[170,0,127,0]);
  ok(`Foco ${scene+1}: quatro posições independentes; centro depois da chamada e óptica preservados`);
 }
 ws.send('QLC+API|setFunctionStatus|389|1');await sleep(200);ws.send('283|XYPAD|170|127');await sleep(300);const v=await values();assert.deepEqual(v.slice(200,204),[170,0,127,0]);ok('Retorno ao manual depois dos focos');report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}finally{fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();}};
