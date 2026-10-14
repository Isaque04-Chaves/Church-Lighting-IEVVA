const fs=require('fs'),assert=require('assert/strict');
const root='/workspace/Ilumina-o-Igreja---IEVVA/QLC Data'; const m=JSON.parse(fs.readFileSync(root+'/wiki/console-nativa-audit.json'));
assert(!fs.readFileSync('/workspace/.cloud-setup/test/workspace.qxw','utf8').includes('<Output '));
const ws=new WebSocket('ws://127.0.0.1:18769/qlcplusWS');let pending;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
ws.onmessage=e=>{const s=String(e.data);if(pending&&s.startsWith(pending.p)){let p=pending;pending=null;clearTimeout(p.t);p.r(s);}};
function query(q){return new Promise((r,j)=>{pending={p:q.split('|').slice(0,2).join('|')+'|',r,t:setTimeout(()=>j(Error(q)),5000)};ws.send(q);});}
async function values(){const a=(await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2),v=[];for(let i=0;i<a.length;i+=4)v[+a[i]-1]=+a[i+1];return v;}
const fn=async(id,on=true)=>{ws.send(`QLC+API|setFunctionStatus|${id}|${on?1:0}`);await sleep(250);};const checks=[];
ws.onopen=async()=>{try{
await fn(389);
const boot=await values(); for(const p of [200,220,240,260]) assert.deepEqual(boot.slice(p,p+4),[85,85,230,50]); checks.push('CH1–4 iniciam em 85/85/230/50 nos quatro MOVEs');
let counter=0;
for(const [name,g] of Object.entries(m.sincronizacao_moves)){
 if(!g.fixtures)continue;
 const before=await values();await fn(g.function);const initialized=await values();
 for(const fx of g.fixtures){let lead=initialized.slice(m.addresses[g.fixtures[0]],m.addresses[g.fixtures[0]]+4);if((name==='1/4'||name==='2/3')&&fx!==g.fixtures[0])lead=[255-lead[0],255-lead[1],lead[2],lead[3]];assert.deepEqual(initialized.slice(m.addresses[fx],m.addresses[fx]+4),lead);}
 let k=0;
 for(const fx of g.fixtures){const pan=40+(counter++)*9,tilt=185-counter*6;ws.send(`${m.pads[fx]}|XYPAD|${pan}.5|${tilt}.25`);await sleep(450);const a=await values();for(const dest of g.fixtures)assert.deepEqual(a.slice(m.addresses[dest],m.addresses[dest]+4),((name==='1/4'||name==='2/3')&&dest!==fx?[255-pan,127,tilt,64]:[pan,128,tilt,64]),name+' pad '+fx+' destino '+dest);for(let i=0;i<376;i++){const allowed=g.fixtures.some(f=>i>=m.addresses[f]&&i<m.addresses[f]+4);if(!allowed)assert.equal(a[i],before[i],name+' altera canal '+(i+1));}checks.push(name+': pad '+fx+' sincroniza CH1–4 e preserva outros canais');}
 const stable=await values();await sleep(800);assert.deepEqual(await values(),stable,name+' deriva parado');checks.push(name+': sem deriva com pads parados');
}
await fn(389);const base=await values();ws.send(`${m.pads[10]}|XYPAD|95.5|160.25`);await sleep(350);const a=await values();assert.deepEqual(a.slice(200,204),[95,128,160,64]);for(const fx of [11,22,23])assert.deepEqual(a.slice(m.addresses[fx],m.addresses[fx]+4),base.slice(m.addresses[fx],m.addresses[fx]+4));checks.push('INDEPENDENTES libera controle individual');
await fn(638);await fn(642);const v=await values();for(const fx of [10,11,22,23])assert.deepEqual(v.slice(m.addresses[fx],m.addresses[fx]+4),v.slice(200,204));checks.push('Troca de grupo encerra sincronizacao anterior');await fn(389);
fs.writeFileSync(root+'/wiki/evidencias/2026-10-13-moves-espelhados/motor.json',JSON.stringify({success:true,physicalOutput:false,engine:'QLC+ 5.2.2',measurement:'API interna, sem saída física',checks},null,2)+'\n');console.log(checks.length+' verificacoes passaram');
}catch(e){console.error(e.stack);process.exitCode=1;}finally{ws.close();}};
