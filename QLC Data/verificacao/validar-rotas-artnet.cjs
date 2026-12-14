// Apenas em cópia isolada preparada por wiki/preparar-teste-loopback.py.
const assert = require('node:assert/strict');
const [file,port] = process.argv.slice(2);
assert(file && /^\d+$/.test(port));
const {execFileSync}=require('node:child_process');
const {focos}=require('../calibracao/2026-11-04-bcb3326/mapa.json');
const positions=JSON.parse(execFileSync('python3',['-c',`
import sys,json,xml.etree.ElementTree as E
r=E.parse(sys.argv[1])
print(json.dumps([int(r.find('.//{*}Slider[@ID="%d"]/{*}Level'%i).get('Value')) for i in range(800,880)]))
`,file]));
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
      bases.forEach((a,i)=>{
        const saved=focos[scene].moves[i];
        const p=positions[scene*8+2*i],t=positions[scene*8+2*i+1];
        const x=p!==50 && p===saved.pan_percent ? saved.destino_dmx_16bit[0] : Math.round(53760-p*20480/100);
        const y=t===saved.tilt_percent ? saved.destino_dmx_16bit[1] : Math.round(4352+t*28160/100);
        for(const row of frames.slice(-5)){
          assert.equal(256*row[a]+row[a+1],x,'Pan da cena '+(scene+1));
          assert.equal(256*row[a+2]+row[a+3],y,'Tilt da cena '+(scene+1));
        }
      });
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
    // A pausa do par interno da Supernova prolonga o ciclo de óptica.
    await wait(72000);
    assert(frames.length>1200);
    for(const row of frames){
      assert(bases.some(a=>row[a+5]>0),'Quatro feixes apagados');
      for(const a of bases)assert.equal(row[a+6],0);
    }
    for(const a of bases)assert(frames.some(row=>!row[a+5]) && frames.some(row=>row[a+5]===255));
    for(const a of bases) {
      assert(frames.some(row=>row[a+9]===64 && row[a+5]>0),'Prisma fixo ausente');
      assert(frames.some(row=>row[a+8]===48 && row[a+9]===128 && row[a+5]>0),'Gobo do par ausente');
      for(let i=1;i<frames.length;i++) {
        const prev=frames[i-1], row=frames[i];
        if([7,8,9,10,11].some(ch=>prev[a+ch]!==row[a+ch]))
          assert.equal(prev[a+5]+row[a+5],0,'Óptica alterada com feixe aberto');
      }
    }
    console.log('PASS Supernova',frames.length,'quadros sem apagamento conjunto');
  } catch(e){console.error(e);process.exitCode=1;}
  finally {ws.send('QLC+API|setFunctionStatus|965|1');ws.close();socket.close();}
};
