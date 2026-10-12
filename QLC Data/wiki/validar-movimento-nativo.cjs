const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const m=JSON.parse(fs.readFileSync(path.join(__dirname,'console-nativa-audit.json'))),checks=[];
const ws=new WebSocket('ws://127.0.0.1:18765/qlcplusWS');let pending;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
ws.onmessage=e=>{let s=String(e.data);if(pending&&s.startsWith(pending.prefix)){let p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};
function query(q){return new Promise((resolve,reject)=>{pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>reject(Error(q)),5000)};ws.send(q);});}
async function values(){let a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[+a[i]-1]=+a[i+1];return v;}
const click=async i=>{ws.send(`${m.buttons[i][0]}|255`);await sleep(500);};
ws.onopen=async()=>{try{
 await click(m.home_all);await sleep(1600);await click(m.manual);
 for(let n=0;n<4;n++){let fx=m.groups.MOVES[n],p=m.addresses[fx],a=await values();ws.send(`${m.pads[fx]}|XYPAD|${61+n}|${191+n}`);await sleep(200);let b=await values();assert.deepEqual(b.slice(p+8,p+12),[61+n,0,191+n,0]);for(let i=0;i<376;i++)if(i<p+8||i>p+11)assert.equal(b[i],a[i]);}
 checks.push('4 pads Pan/Tilt independentes depois de liberar centralizacao');
 await click(m.homes[10]);await sleep(1600);let a=await values();assert.deepEqual(a.slice(m.addresses[10]+8,m.addresses[10]+12),[128,0,128,0]);assert.deepEqual(a.slice(m.addresses[11]+8,m.addresses[11]+12),[62,0,192,0]);checks.push('Centralizar um move preserva a posicao dos outros');
 await click(m.manual);ws.send(`${m.pads[10]}|XYPAD|77.5|188.25`);await sleep(200);a=await values();assert.deepEqual(a.slice(m.addresses[10]+8,m.addresses[10]+12),[77,128,188,64]);checks.push('Pad escreve bytes finos: Pan 77/128 e Tilt 188/64');
 await click(m.cues.LOUVOR);let before=await values();ws.send(`${m.sliders.GERAL}|0`);await sleep(200);let zero=await query(`QLC+API|getWidgetStatus|${m.sliders.GERAL}`);assert.equal(zero.split('|').at(-1),'0');ws.send(`${m.sliders.GERAL}|255`);await sleep(200);assert.equal((await query(`QLC+API|getWidgetStatus|${m.sliders.GERAL}`)).split('|').at(-1),'255');assert.deepEqual(await values(),before);checks.push('Grandmaster responde a zero e retorna a 100%');
 await click(m.cues['APAGAR LUZES']);
 fs.writeFileSync(path.join(__dirname,'validacao-movimento-nativo.json'),JSON.stringify({success:true,physicalOutput:false,engine:'QLC+ 5.2.2',checks},null,2));console.log(checks);
 }catch(e){console.error(e.stack);process.exitCode=1;}finally{ws.close();}};
