const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const m=JSON.parse(fs.readFileSync(path.join('/workspace/Ilumina-o-Igreja---IEVVA/QLC Data/wiki','console-nativa-audit.json'))),checks=[];
const ws=new WebSocket('ws://127.0.0.1:18768/qlcplusWS');let pending;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
ws.onmessage=e=>{let s=String(e.data);if(pending&&s.startsWith(pending.prefix)){let p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){return new Promise((resolve,reject)=>{pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>reject(Error(q)),5000)};ws.send(q);});}
async function values(){let a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[+a[i]-1]=+a[i+1];return v;}
const click=async i=>{ws.send(`${m.buttons[i][0]}|255`);await sleep(1250);};
ws.onopen=async()=>{try{
assert(!fs.readFileSync('/workspace/.cloud-setup/test/workspace.qxw','utf8').includes('<Output '));
 await click(m.home_all);await sleep(1600);await click(m.manual);
 for(let n=0;n<4;n++){let fx=m.groups.MOVES[n],p=m.addresses[fx],a=await values();ws.send(`${m.pads[fx]}|XYPAD|${61+n}|${191+n}`);await sleep(200);let b=await values();assert.deepEqual(b.slice(p,p+4),[61+n,0,191+n,0]);for(let i=0;i<376;i++)if(i<p||i>p+3)assert.equal(b[i],a[i]);}
 checks.push('4 pads Pan/Tilt independentes depois de liberar centralizacao');
 await click(m.group_commands['MOVES:BRANCO']);
 for(const fx of m.groups.MOVES){const p=m.addresses[fx],before=await values();for(const level of [0,77,255]){ws.send(`${m.sliders[fx]}|${level}`);await sleep(200);const after=await values();assert.equal(after[p+5],level);assert.deepEqual(after.slice(p,p+4),before.slice(p,p+4));assert([...after.slice(p+4,p+5),...after.slice(p+6,p+20)].every(v=>v===0));}}
 checks.push('Quatro barras comandam somente CH6 em 0/77/255, preservando posição e canais não confirmados');
 await click(m.group_commands['MOVES:APAGAR']);for(const fx of m.groups.MOVES)assert.equal((await values())[m.addresses[fx]+5],0);await click(m.group_commands['MOVES:BRANCO']);for(const fx of m.groups.MOVES)assert.equal((await values())[m.addresses[fx]+5],255);checks.push('APAGAR e liberar luz respeitam CH6 com as barras em 100%');
 await click(m.homes[10]);await sleep(1600);let a=await values();assert.deepEqual(a.slice(m.addresses[10],m.addresses[10]+4),[128,0,128,0]);assert.deepEqual(a.slice(m.addresses[11],m.addresses[11]+4),[62,0,192,0]);checks.push('Centralizar um move preserva a posicao dos outros');
 await click(m.manual);ws.send(`${m.pads[10]}|XYPAD|77.5|188.25`);await sleep(200);a=await values();assert.deepEqual(a.slice(m.addresses[10],m.addresses[10]+4),[77,128,188,64]);checks.push('Pad escreve bytes finos: Pan 77/128 e Tilt 188/64');
 await click(m.cues.LOUVOR);let before=await values();ws.send(`${m.sliders.GERAL}|0`);await sleep(200);let zero=await query(`QLC+API|getWidgetStatus|${m.sliders.GERAL}`);assert.equal(zero.split('|').at(-1),'0');ws.send(`${m.sliders.GERAL}|255`);await sleep(200);assert.equal((await query(`QLC+API|getWidgetStatus|${m.sliders.GERAL}`)).split('|').at(-1),'255');assert.deepEqual(await values(),before);checks.push('Grandmaster responde a zero e retorna a 100%');
 await click(m.cues['APAGAR LUZES']);
 fs.writeFileSync('/workspace/Ilumina-o-Igreja---IEVVA/QLC Data/wiki/evidencias/2026-10-13-moves-reativados/movimento.json',JSON.stringify({success:true,physicalOutput:false,engine:'QLC+ 5.2.2',checks},null,2));console.log(checks);
 }catch(e){console.error(e.stack);process.exitCode=1;}finally{ws.close();}};
