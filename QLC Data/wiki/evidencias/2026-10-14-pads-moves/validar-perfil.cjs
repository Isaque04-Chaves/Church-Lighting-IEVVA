const fs=require('fs'),assert=require('assert/strict');
assert(!fs.readFileSync('/workspace/.cloud-setup/test/workspace.qxw','utf8').includes('<Output '));
const ws=new WebSocket('ws://127.0.0.1:18765/qlcplusWS');let pending;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.p)){const p=pending;pending=null;clearTimeout(p.t);p.r(s);}};
function query(q){return new Promise((r,j)=>{pending={p:q.split('|').slice(0,2).join('|')+'|',r,t:setTimeout(()=>j(Error(q)),5000)};ws.send(q);});}
async function values(){let a=(await query('QLC+API|getChannelsValues|1|201|4')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v.push(+a[i+1]);return v;}
ws.onopen=async()=>{try{
ws.send('QLC+API|setFunctionStatus|378|1');await sleep(1800);const button=await values();
ws.send('QLC+API|setFunctionStatus|389|1');await sleep(250);ws.send('283|XYPAD|77.5|188.25');await sleep(250);const pad=await values();
assert.deepEqual(button,[128,0,128,0]);
if(process.argv[2]==='corrigido')assert.deepEqual(pad,[77,128,188,64]);else assert.notDeepEqual(pad,[77,128,188,64]);
console.log(JSON.stringify({profile:process.argv[2]||'antigo-suspenso',physicalOutput:false,button,pad,success:true}));
}catch(e){console.error(e.stack);process.exitCode=1;}finally{ws.close();}};
