const fs=require('fs'),assert=require('assert/strict');const m=JSON.parse(fs.readFileSync('/workspace/Ilumina-o-Igreja---IEVVA/QLC Data/wiki/console-nativa-audit.json'));const checks=[],ws=new WebSocket('ws://127.0.0.1:18768/qlcplusWS');let pending;const sleep=ms=>new Promise(r=>setTimeout(r,ms));ws.onmessage=e=>{if(pending&&String(e.data).startsWith(pending.p)){let x=pending;pending=null;clearTimeout(x.t);x.r(String(e.data));}};function query(q){return new Promise((r,j)=>{pending={p:q.split('|').slice(0,2).join('|')+'|',r,t:setTimeout(()=>j(Error(q)),5000)};ws.send(q)});};async function values(){const a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[+a[i]-1]=+a[i+1];return v;}async function click(fn){ws.send(`${m.buttons[fn][0]}|255`);await sleep(1300)}
ws.onopen=async()=>{try{
assert(!fs.readFileSync('/workspace/.cloud-setup/test/workspace.qxw','utf8').includes('<Output '));
await click(m.cues.LOUVOR);const before=await values();
for(const name of ['MOVES:CAUDA','TODOS:CAUDA','MOVES:PULSO SUAVE']){
ws.send(`QLC+API|setFunctionStatus|${m.effects[name]}|1`);const seen=[];
for(let k=0;k<12;k++){await sleep(120);const v=await values();seen.push(v[205]);for(const fx of m.groups.MOVES){const p=m.addresses[fx];for(let ch=0;ch<16;ch++)if(ch!==5)assert.equal(v[p+ch],before[p+ch],name+' canal '+ch);if(name.endsWith('CAUDA'))assert(v[p+5]>0,name+' apagou MOVE');}}
assert(new Set(seen).size>1,name+' intensidade nao varia');ws.send(`QLC+API|setFunctionStatus|${m.effects[name]}|0`);await click(m.stop_effects);checks.push(name+': dimmer varia; Pan/Tilt e ajustes preservados');
}
fs.writeFileSync('/workspace/Ilumina-o-Igreja---IEVVA/QLC Data/wiki/evidencias/2026-10-13-moves-reativados/ritmos.json',JSON.stringify({success:true,physicalOutput:false,engine:'QLC+ 5.2.2',measurement:'API interna; amostras dos canais MOVE, sem saída física',checks},null,2)+'\n');console.log(checks);
}catch(e){console.error(e.stack);process.exitCode=1;}finally{ws.close();}};
