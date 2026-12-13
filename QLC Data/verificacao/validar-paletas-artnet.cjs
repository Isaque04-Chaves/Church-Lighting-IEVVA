// Cópia exclusiva do projeto com Art-Net restrito à máquina de teste.
const assert = require('node:assert/strict');
const [file,port] = process.argv.slice(2);
assert(file && /^\d+$/.test(port));
let frames=[];
const socket = require('./artnet-local.cjs')(file, row => frames.push(row));
const ws = new WebSocket('ws://127.0.0.1:'+port+'/qlcplusWS');
const delay = ms=>new Promise(resolve=>setTimeout(resolve,ms));
const call = id=>ws.send('QLC+API|setFunctionStatus|'+id+'|1');
const rgb = row=>Array.from({length:16},(_,i)=>row.slice(10*i+1,10*i+5)).flat();
ws.onopen=async()=>{
  try {
    call(961);
    await delay(4100);
    call(976); // Congela os relógios de Supernova para comparar as cores.
    await delay(1600);
    const original=frames.at(-1);
    assert(original && original[0]>0);
    const colors=new Set([String(rgb(original))]);
    let samples=0;
    for (const id of [1,2,3,4,5,6,7,8,0]) {
      frames=[];
      call(983+id);
      await delay(2050);
      assert(frames.length>50);
      for(const row of frames) {
        for(let i=0;i<16;i++) assert.equal(row[i*10],original[i*10]);
        for(const i of [200,220,240,260]) {
          assert.deepEqual(row.slice(i,i+4),original.slice(i,i+4));
          assert([0,20,55,110].includes(row[i+7]));
        }
        for(const i of [282,297,312,327]) {
          if(row[i+4])assert.deepEqual(row.slice(i+1,i+4),[255,255,255]);
        }
      }
      samples+=frames.length;
      colors.add(String(rgb(frames.at(-1))));
    }
    assert.equal(colors.size,9);
    assert.deepEqual(frames.at(-1),original);
    console.log('PASS nove paletas em Supernova estática, retorno exato a Original,',samples,'quadros ArtDMX');
  } catch(e) {console.error(e);process.exitCode=1;}
  finally {call(965);await delay(200);call(979);ws.close();socket.close();}
};
ws.onerror=e=>{console.error(e.message);socket.close();process.exitCode=1;};
