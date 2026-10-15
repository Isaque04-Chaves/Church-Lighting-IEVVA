const fs=require('fs'),assert=require('assert/strict');
const b='/workspace/Ilumina-o-Igreja---IEVVA/QLC Data';
const m=JSON.parse(fs.readFileSync(b+'/wiki/console-nativa-audit.json'));
assert(!fs.readFileSync('/workspace/.cloud-setup/test/workspace.qxw','utf8').includes('<Output '));
const ws=new WebSocket('ws://127.0.0.1:18768/qlcplusWS'); let pending;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.prefix)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){return new Promise((resolve,reject)=>{pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>reject(Error(q)),5000)};ws.send(q);});}
async function values(){const a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[+a[i]-1]=+a[i+1];return v;}
let checks=[];
async function verify(label){const v=await values();for(const p of [200,220,240,260])assert(v.slice(p,p+16).length===16&&v.slice(p,p+16).every(x=>x===0),label+': MOVE recebeu valor');checks.push(label);return v;}
ws.onopen=async()=>{try{
await verify('Abertura: 64 canais reservados em zero');
for(const [fx,id] of Object.entries(m.pads))ws.send(`${id}|XYPAD|77.5|188.25`);
for(const id of [262,263,264,265,502,503,504,505,506,507,508,509,510])ws.send(`${id}|255`);
await sleep(200);await verify('Comandos antigos de pads e sliders não alteram MOVEs');
for(const fid of [192,193,194,195,196,197,198,216,217,378,379,380,381,382]){ws.send(`QLC+API|setFunctionStatus|${fid}|1`);await sleep(180);await verify('Função '+fid+' preserva MOVEs em zero');}
await sleep(1400); const v=await verify('Fade concluído preserva MOVEs');assert(v[0]===255&&v.slice(1,5).some(x=>x>0));checks.push('Cena continua acionando PAR 01');
for(const fid of [617,583]){ws.send(`QLC+API|setFunctionStatus|${fid}|1`);await sleep(500);await verify('Ritmo '+fid+' não atua nos MOVEs');ws.send(`QLC+API|setFunctionStatus|${fid}|0`);}
ws.send('QLC+API|setFunctionStatus|199|1');await sleep(300);await verify('Apagar geral não escreve mapa revogado');
fs.writeFileSync(b+'/wiki/evidencias/2026-10-13-moves-suspensos/motor.json',JSON.stringify({success:true,engine:'QLC+ 5.2.2',physicalOutput:false,measurement:'API interna de canais; sem saída física',checks},null,2)+'\n');console.log(checks.length+' verificações no motor passaram');
}catch(e){console.error(e.stack);process.exitCode=1;}finally{ws.close();}};
