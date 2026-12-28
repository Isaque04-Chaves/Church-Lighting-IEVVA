// Somente VM local e cópias dos quadros. Sem rede e sem DMX.
const assert = require('node:assert/strict'), vm = require('node:vm');
const {script,inputs,commands} = require('./ler-ressonancia.cjs');
const bank = {2:100,3:0,5:0};
const c = vm.createContext({Engine:{
  getChannelValue:(u,ch)=>inputs[ch], isFunctionRunning:id=>id===960,
  getFunctionAttribute:(id,k)=>bank[k],
  setFunctionAttribute(id,k,value){assert.equal(id,1100);bank[k]=value;}
}});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],c);
c.resonancePositions={};
const run=id=>vm.runInContext(commands[id],c);
const sample=()=>c.resonanceRender(c.resonanceMode,8,c.resonanceBlankFrame(),c.resonancePosition);
for(let state=10;state<20;state++){
  c.resonanceMode=state;
  run(1121); c.liveUpdate(0,1,false);
  const original=sample();
  for(let i=0;i<=20;i++){
    run(1101+i); c.liveUpdate(0,1,false);
    assert.equal(c.stageExpression,i/20);
    const frame=sample();c.liveFrame(frame);
    assert(frame.flat().every(n=>Number.isInteger(n)&&n>=0&&n<=255));
    assert(c.resonanceApplyMaster(frame,0).every((r,j)=>!r[j<24?0:5]));
  }
  for(let k=1;k<=4;k++){
    run(1121+k);c.liveUpdate(0,.04,false);c.liveUpdate(k===1?80:300,.04,false);
    assert.equal(c.gesture.kind,k);
    if(k===1){
      for(const ms of [100,160,200,420,620]){
        c.liveUpdate(ms,.04,false);
        const hit=sample();c.liveFrame(hit);
        const half=c.resonanceApplyMaster(hit,.5);
        for(let i=0;i<28;i++){
          if(i>=16 && i<20 || i>=24) assert.deepEqual(hit[i],original[i]);
          else {
            if(ms<=200){
              assert(hit[i].slice(0,5).every(v=>v===255));
              assert.equal(half[i][0],128);
            }
            assert.equal(hit[i][5],0);
            if(i>=20 && hit[i][4]) assert(hit[i].slice(1,4).every(v=>v===255));
          }
        }
        if(ms===620) assert.deepEqual(hit,original);
      }
    } else {
      const frame=sample();c.liveFrame(frame);assert.notDeepEqual(frame,original);
      if(k===2 || k===4){
        if(k===2) assert(frame[7][0]>frame[0][0]+100 && frame[7][3]===255);
        else assert(frame[0][1]===255 && frame[0][3]<50);
        for(let ms=340;ms<=(k===2?2200:4200);ms+=40){
          c.liveUpdate(ms,.04,false);
          const rows=sample();c.liveFrame(rows);
          assert(rows.flat().every(n=>Number.isInteger(n)&&n>=0&&n<=255));
          assert(c.resonanceApplyMaster(rows,0).every((r,j)=>!r[j<24?0:5]));
          if(ms===1340 && k===2) assert(rows[0][0]>rows[7][0]+80);
          if(ms===3300 && k===4) assert(rows.slice(0,16).every(r=>r[0]===255 && r[4]>=215));
        }
      }
    }
    c.liveUpdate(5000,.04,false);assert.equal(c.gesture.kind,0);
    const returned=sample();c.liveFrame(returned);assert.deepEqual(returned,original);
    run(1121+k);c.liveUpdate(6000,.04,true);assert.equal(c.gesture.kind,0);
  }
}
console.log('PASS expressão, acentos, retorno e blackout nas dez composições');
for(let style=0;style<5;style++){
  run(1126+style); assert.equal(bank[5],style);
  for(let from=10;from<20;from++)for(let to=10;to<20;to++){
    c.resonanceMode=from; const a=sample();
    c.resonanceMode=to; const b=sample();
    for(const p of [0,.5,1]){
      const f=c.resonanceMorph(a,b,p,false,true,null,p,style);
      if(p===.5) assert(f.slice(24).every(r=>r[5]===0));
      else assert.deepEqual(f,p?b:a);
    }
  }
}
console.log('PASS cinco transições e proteção de viagem');
for(let state=10;state<20;state++){
  function wash(seconds){
    const rows=c.resonanceBlankFrame();
    for(let i=0;i<24;i++)c.scoreLight(rows[i],state,i,seconds/c.resonanceStates[state].period*c.resonanceTempo,.2,1);
    return rows;
  }
  assert.notDeepEqual(wash(0),wash(48));
  assert.deepEqual(wash(48),wash(48));
}
console.log('PASS variação lenta com fase TAP fixa');
run(1101);c.liveUpdate(0,1,false);
for(let state=10;state<20;state++)for(let id=0;id<=8;id++){
  function still(time){
    const frame=c.resonanceRender(state,time,c.resonanceBlankFrame(),c.resonancePosition);
    const clock=c.paletteClock();clock.id=id;
    c.paletteApply(clock,frame,1000,time,state);
    c.liveFrame(frame);
    return frame.slice(0,24);
  }
  assert.deepEqual(still(0),still(93));
}
console.log('PASS expressão zero nas 90 combinações de composição e paleta');
