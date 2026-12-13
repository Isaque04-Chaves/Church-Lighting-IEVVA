// Apenas em cópia isolada preparada por wiki/preparar-teste-loopback.py.
const assert = require('node:assert/strict');
const [file,port] = process.argv.slice(2);
assert(file && /^\d+$/.test(port));
const bases = [200,220,240,260];
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
let frames=[];
const socket = require('./artnet-local.cjs')(file, row=>frames.push(row));
const ws = new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`);
ws.onerror=()=>{console.error("Falha na conexão com o QLC+ de teste");socket.close();process.exitCode=1;};
ws.onopen=async()=>{
  try {
    ws.send('VC_PAGE|4');
    await wait(2000);
    assert(frames.length>20);
    const before=frames.at(-1);
    let last=before;
    for(let scene=0;scene<10;scene++){
      frames=[];
      ws.send(`${900+scene}|255`);
      await wait(2200);
      assert(frames.length>60);
      const current=frames.at(-1);
      assert(bases.some(a=>current.slice(a,a+4).some((v,i)=>v!==last[a+i])), "Posição não mudou");
      last=current;
      for(const row of frames)for(let c=0;c<376;c++){
        if (!bases.some(a=>c>=a && c<a+4))
          assert.equal(row[c],before[c],`Cena ${scene+1}, canal ${c+1}`);
      }
      console.log('PASS cena',scene+1,frames.length,'quadros sem mudança fora dos eixos');
    }
    ws.send('QLC+API|setFunctionStatus|961|1');
    await wait(4500);
    frames=[];
    await wait(35000);
    assert(frames.length>1200);
    for(const row of frames){
      assert(bases.some(a=>row[a+5]>0),'Quatro feixes apagados');
      for(const a of bases)assert.equal(row[a+6],0);
    }
    for(const a of bases)assert(frames.some(row=>!row[a+5]) && frames.some(row=>row[a+5]===255));
    console.log('PASS Supernova',frames.length,'quadros sem apagamento conjunto');
  } catch(e){console.error(e);process.exitCode=1;}
  finally {ws.send('QLC+API|setFunctionStatus|965|1');ws.close();socket.close();}
};
