// Executar em uma cópia Art-Net de loopback, com o motor do QLC+ em operação.
const assert = require('node:assert/strict');
const [file,port] = process.argv.slice(2);
const frames = [];
const udp = require('./artnet-local.cjs')(file, row => frames.push(row));
const ws = new WebSocket('ws://127.0.0.1:'+port+'/qlcplusWS');
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
const moves = [200,220,240,260];
async function call(id,ms) {
  frames.length=0;
  ws.send('QLC+API|setFunctionStatus|'+id+'|1');
  await wait(ms);
  assert(frames.length>=12,'Sem quadros DMX em '+id);
}
function motion(active) {
  for(const m of moves){
    const positions=new Set(), pans=new Set();
    for(const f of frames.slice(active?-60:-18)){
      const pan=f[m]*256+f[m+1], tilt=f[m+2]*256+f[m+3];
      assert(pan>=33280&&pan<=53760 && tilt>=4352&&tilt<=32512, [m,pan,tilt].join(' '));
      pans.add(pan);
      positions.add(pan+','+tilt);
      for(const c of [6,12,13])assert.equal(f[m+c],0);
    }
    assert(active?positions.size>=5 && pans.size>=3:positions.size===1,'MOVE '+m+' posições '+positions.size);
  }
}
ws.onopen=async()=>{
 try{
  await call(193,2100);
  for(let i=0;i<4;i++){
    await call(1040+i,4700);
    motion(true);
    for(const m of moves)assert.equal(frames.at(-1)[m+5],255);
    console.log('PASS movimento',1040+i);
  }
  for(const id of [1044,1045,867]){
    await call(id,1850);
    motion(true);
    moves.forEach((m,i)=>{
      const f=frames.at(-1);
      const gobo=(i===0||i===3)===(id===1044);
      assert.equal(f[m+8],id===867?0:gobo?48:0);
      assert.equal(f[m+9],id===867?0:gobo?128:64);
      if(id!==867)assert.equal(f[m+10],127);
    });
    console.log('PASS óptica',id);
  }
  for(const id of [389,855,195]){
    if(id!==389)await call(1040,2300);
    await call(id,2100);
    motion(false);
    console.log('PASS interrupção',id);
  }
  await call(217,1400);
  await call(1041,4600);
  motion(true);
  for(const m of moves)assert.equal(frames.at(-1)[m+5],0);
  console.log('PASS movimento com feixe apagado');
  await call(389,1100);
 }catch(e){console.error(e);process.exitCode=1;}
 finally{ws.close();udp.close();}
};
ws.onerror=e=>{console.error(e.message);udp.close();process.exitCode=1;};
