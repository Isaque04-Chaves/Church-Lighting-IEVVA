/* node validar-culto-estavel.cjs COPIA_ARTNET_LOCAL PORTA RELATORIO */
const fs = require('node:fs'), assert = require('node:assert/strict');
const [workspace, port, output, mode] = process.argv.slice(2);
assert(mode === undefined || mode === '--apagamento' || mode === '--tap');
assert(workspace && /^\d+$/.test(port) && output, 'Informe COPIA PORTA RELATORIO');
const tap = mode === '--tap';
const moveDimmers = [205,225,245,265];
const wash = [...Array.from({length:16}, (_, i) => 10 * i), 282,297,312,327,344,352,360,368];
const report={physicalOutput:false,measurement:'quadros ArtDMX completos em 127.0.0.2:6454',checks:[]};
let baseline=null,active=null,frames=0,failure=null;
let returning = false, transitionFrames = 0;
const udp = require('./artnet-local.cjs')(workspace, row => {
 if (returning) {
   transitionFrames++;
   // Testa cada quadro da passagem para Louvor, antes de medir a cena parada.
   const zero = wash.slice(0,16).find(index => row[index] === 0);
   if (zero !== undefined) failure ||= {transitionFrame: transitionFrames, address: zero+1, actual:0};
 }
 if (!active) return;
 frames++;
 if (!baseline) baseline = row;
 for (let i=0; i<376; i++) {
   if ((i<160 || i>=282 || (tap && moveDimmers.includes(i))) && row[i] !== baseline[i]) {
     failure ||= {scene:active,address:i+1,expected:baseline[i],actual:row[i]};
   }
 }
});
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),wait=ms=>new Promise(r=>setTimeout(r,ms));
const call=id=>ws.send(`QLC+API|setFunctionStatus|${id}|1`);
async function status() {
 const response = await fetch(`http://127.0.0.1:${port}/vc.json`, {signal:AbortSignal.timeout(4000)});
 const vc = await response.json();
 const controls = new Map(vc.pages[3].children.map(w => [w.id, w.value]));
 return {code:controls.get(2610), bpm:controls.get(2701), count:controls.get(2705)};
}
async function startTap({preset, code, bpm}) {
 call(979);
 await wait(250);
 call(preset);
 await wait(300);
 const start = performance.now();
 for (let j=0; j<8; j++) {
   if (j) await wait(Math.max(0, start + 60000 * j / bpm - performance.now()));
   call(981);
 }
 await wait(550);
 const current = await status();
 assert.equal(current.code, code, 'Ressonância ativa antes de Louvor');
 assert.equal(current.count, 4);
 assert(Math.abs(current.bpm - bpm) <= 2, JSON.stringify(current));
 return current.bpm;
}
const tests = tap ? [
 {id:193, preset:961, code:1, bpm:120},
 {id:193, preset:962, code:2, bpm:150},
 {id:193, preset:973, code:10, bpm:80}
] : (mode === '--apagamento' ? [199] : [193,194,198,199]).map(id => ({id}));
ws.onopen=async()=>{try{
 if (tap) {
   ws.send('VC_PAGE|3');
   await wait(1000);
   ws.send('2609|255');
   call(632); // Borda 5 na base manual
   await wait(500);
 }
 for (const test of tests) {
  const {id} = test;
  const bpm = tap ? await startTap(test) : 0;
  failure = null;
  transitionFrames = 0;
  returning = tap;
  call(id);
  await wait(4200);
  returning = false;
  baseline = null;
  frames = 0;
  active = id;
  if (tap) {
    assert(transitionFrames >= 140, 'Faltam quadros da transição');
    assert.deepEqual(await status(), {code:0, bpm, count:4});
  }
  await wait(tap ? 10000 : 20000);
  active = null;
  assert(frames >= 100, 'Sem quadros suficientes');
  assert.equal(failure, null, JSON.stringify(failure));
  if (tap) {
    for (const i of wash.concat(moveDimmers)) assert.equal(baseline[i], 255, 'Intensidade em CH'+(i+1));
    for (const i of wash.slice(0,16)) assert.equal(baseline[i+8], 225, 'Borda em CH'+(i+9));
  }
  if(id===199){
   for (const i of wash.slice(0,16)) assert.equal(baseline[i+8], 0, 'APAGAR CULTO deve desligar a borda em CH'+(i+9));
   for(const address of wash){
    assert(baseline[address]===0 || baseline.slice(address+1,address+5).every(v=>v===0),'APAGAR CULTO deve apagar a luz em CH'+(address+1));
    assert.equal(baseline[address+6],0,'Programa automático deve ficar desligado');
   }
   for(const address of moveDimmers)assert.equal(baseline[address],0,'APAGAR CULTO deve zerar dimmer dos MOVEs');
  }
  const result = {scene:id, frames, stable:true};
  if (tap) Object.assign(result, {preset:test.preset, bpm, transitionFrames});
  report.checks.push(result);
  console.log('PASS', result);
 }
 if (tap) call(979);
 report.success=true;
}catch(e){report.success=false;report.error=e.stack;console.error(e.stack);process.exitCode=1;}
finally{active=null;fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');ws.close();udp.close();}};
ws.onerror=e=>{console.error(e.message);ws.close();udp.close();process.exitCode=1;};
