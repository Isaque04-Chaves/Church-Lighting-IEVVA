// Não abre portas nem envia comandos à mesa. Exercita o JavaScript do QXW.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {script, inputs, commands} = require('./ler-ressonancia.cjs');
const data = require('../ressonancia/paletas/biblioteca.json');
let requested;
const Engine = {
  getChannelValue(u,c) { assert.equal(u,2); return inputs[c]; },
  isFunctionRunning(id) { return id === 960; },
  stopOnExit() {}, waitTime() {return true;},
  setFunctionAttribute(id, key, value) {
    assert.equal(id,982);
    assert.equal(key,2);
    requested=value;
  }
};
const c=vm.createContext({Engine});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0], c);
c.resonancePositions={};
assert.equal(JSON.stringify(c.resonancePalettes),JSON.stringify(data.paletas));
function select(clock,id,now) {
  requested=null;
  new Function('Engine',commands[983+id])(Engine);
  assert.equal(requested,id);
  c.paletteSelect(clock,requested,now,true);
  assert.equal(clock.id,id);
}
function check(frame, raw, prior) {
  for (let i=0;i<28;i++) {
    const row=frame[i];
    assert(row.every(n=>Number.isInteger(n)&&n>=0&&n<=255));
    if(i<24) {
      assert.equal(row[0],raw[i][0]);
      for(let k=5;k<row.length;k++) assert.equal(row[k],raw[i][k]);
      if (i>=20 && row[4]) assert(row[1]===255&&row[2]===255&&row[3]===255);
      if (i>=16 && i<20) {
        assert.equal(row[1],row[2]);
        assert.equal(row[3],row[4]);
        assert(Math.abs(row[1]+row[3]-200)<=1);
      }
    } else {
      for(let k=0;k<row.length;k++) if(k!==5 && k!==7) assert.equal(row[k],raw[i][k]);
      assert([0,20,55,110].includes(row[7]));
      if(prior && prior[i][7]!==row[7]) assert.equal(row[5],0,'Roda em movimento com feixe aberto');
    }
  }
}
// Os nove primeiros estados da segunda coleção reduzem o branco em 24%.
const reducedWhite = new Set([
  'rupture', 'ignition', 'echo', 'kaleido', 'pendulum',
  'gravity', 'rain', 'horizon', 'ember'
]);
assert.equal(c.resonanceStates.length, 20);
assert.equal(c.paletteAccents.length, c.resonanceStates.length);
assert.deepEqual(Array.from(c.resonanceStates.slice(10), state => state.light.name),
                 [...reducedWhite, 'sanctum']);

let pairs=0, combinations=0, interruptions=0;
for(let mode=0;mode<20;mode++) {
  const render=t=>c.resonanceRender(mode,t,c.resonanceBlankFrame(),c.resonancePosition);
  const frames=Array.from({length:50},(_,i)=>render(i*0.04*c.resonanceTempo));
  const variants=new Set();
  for(let a=0;a<9;a++) {
    const clock=c.paletteClock();
    select(clock,a,0);
    let last;
    for(let i=0;i<50;i++) {
      const f=c.paletteApply(clock,c.resonanceCopy(frames[i]),i*40,i*.04*c.resonanceTempo,mode);
      check(f,frames[i],last);
      if (!a) assert.deepEqual(f,frames[i]);
      last=f;
    }
    variants.add(JSON.stringify(last.slice(0,16)));
    combinations++;
    for(let b=0;b<9;b++) {
      if(a===b) continue;
      const state=JSON.parse(JSON.stringify(clock));
      select(state,b,2000);
      let prior=last;
      for(let i=0;i<50;i++) {
        const raw=frames[i];
        const f=c.paletteApply(state,c.resonanceCopy(raw),2000+i*40,i*.04*c.resonanceTempo,mode);
        check(f,raw,prior);
        if(i===0) for(let j=0;j<24;j++) assert.equal(String(f[j].slice(1,5)),String(last[j].slice(1,5)));
        prior=f;
      }
      assert.equal(state.from,null);
      if (!b) assert.deepEqual(prior,frames[49]);
      pairs++;
    }
  }
  assert.equal(variants.size,9);
  const interrupted=c.paletteClock();
  for(let i=0;i<50;i++){
    if(i%4===0)select(interrupted,(i/4)%9,i*40);
    const prev=interrupted.last;
    const f=c.paletteApply(interrupted,c.resonanceCopy(frames[i]),i*40,i*.04*c.resonanceTempo,mode);
    check(f,frames[i],prev);
    if (prev && i % 4 === 0) {
      for (let j = 0; j < 24; j++) assert.deepEqual(f[j].slice(1,5), prev[j].slice(1,5));
      interruptions++;
    }
  }
}
let speeds=0;
for (const rate of [0,0.4,0.7,1,1.3]) {
  for(let mode=0;mode<20;mode++) {
    for(let id=0;id<9;id++) {
      const clock=c.paletteClock();
      select(clock,id,0);
      let last;
      for(let tick=0;tick<12;tick++){
        const t=tick*0.04*c.resonanceTempo;
        const raw=c.resonanceRender(mode,t*rate,c.resonanceBlankFrame(),c.resonancePosition,t*Math.min(rate,1));
        const output=c.paletteApply(clock,c.resonanceCopy(raw),tick*40,t*rate,mode);
        check(output,raw,last);
        const half=c.resonanceApplyMaster(output,0.5);
        for(let i=0;i<28;i++){
          const channel=i<24?0:5;
          assert.equal(half[i][channel],Math.round(output[i][channel]/2));
        }
        last=output;
      }
      speeds++;
    }
  }
}
console.log('PASS',speeds,'combinações de estado, paleta e velocidade com master a 50%');
assert.equal(interruptions, 240);
console.log('PASS',combinations,'combinações,',pairs,'trocas,',interruptions,'interrupções');
// Branco em repouso, crista e diversidade de tons sobre uma mesma base.
for(const p of c.resonancePalettes) {
  for(const [mode,[floor,peak,gain]] of c.paletteAccents.entries()){
    const levels=Array.from({length:256},(_,w)=>c.paletteTone(p,0,[153,30,20,15,w],0,mode)[3]);
    assert.equal(levels[floor],0);
    const stateName = c.resonanceStates[mode].light.name;
    const whiteScale = reducedWhite.has(stateName) ? 0.76 : 1;
    const expectedPeak = Math.round(p.par[4][3] * (gain * whiteScale));
    assert.equal(levels[peak], expectedPeak, `Pico do branco em ${p.nome} / ${stateName}`);
    assert(levels.every((v,i)=>!i || v>=levels[i-1]));
    if(mode===9)assert(levels[230]>levels[220]);
    const tones=Array.from({length:16},(_,i)=>c.paletteTone(p,i,[140,140,20,140,0],0,mode));
    assert(new Set(tones.map(String)).size>=6,p.nome);
    assert(tones.every(r=>r[3]===0));
    const panel=c.paletteTone(p,20,[29,255,255,255,100],0,mode);
    assert.equal(panel[3],0);
    assert(Math.min(...panel.slice(0,3))<150);
  }
}
console.log('PASS tons distribuídos, branco restrito às cristas e painéis coloridos em repouso');
