const fs=require('fs');
const steps=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const ws=new WebSocket('ws://127.0.0.1:18765/qlcplusWS');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pending;
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.prefix)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
ws.onopen=async()=>{try{for(const step of steps){if(step.wait){await sleep(step.wait);continue;}if(step.query){const result=await new Promise((resolve,reject)=>{pending={prefix:step.prefix||step.query.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>reject(new Error('Timeout '+step.query)),6000)};ws.send(step.query);});console.log(JSON.stringify({label:step.label||step.query,result}));}else ws.send(step.send);}ws.close();}catch(e){console.error(e);ws.close();process.exitCode=1;}};
ws.onerror=e=>{console.error('WebSocket error',e.message);process.exitCode=1;};
