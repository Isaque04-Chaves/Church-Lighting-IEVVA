// Compara a frase com sua base no próprio script embarcado, sem ligar saídas.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {script} = require('./ler-ressonancia.cjs');
const c = vm.createContext({});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],c);
function compare(state,t,x,synced=true,drift=0.5){
  const phase = t+c.tapPhrases[state].offset;
  const base = c.resonanceStates[state].light(phase,x,drift,synced);
  const mix = c.musicalLight(state,phase,x,drift,synced);
  return {base,mix,delta:mix[0]-base[0],white:mix[2]-base[2]};
}
const prep = compare(0,-.125,7/15);
assert(prep.delta<0 && prep.white<0);
assert.equal(compare(0,0,7/15).white,0);
assert(compare(0,.5,0).white>40);
assert(compare(1,.25,1).white>compare(1,.25,0).white);
assert(compare(1,.75,0).white>compare(1,.75,1).white);
assert(compare(1,.75,0).white>compare(1,1.75,0).white);
assert(compare(2,.25,1/15).delta>compare(2,.25,0).delta);
assert(compare(3,.25,0).delta>compare(3,.25,7/15).delta);
assert(compare(3,.75,0).delta<compare(3,.75,7/15).delta);
assert(compare(4,.25,0).white>compare(4,.25,.5).white);
assert(compare(5,0,.5,true,0).white>compare(5,0,.5,true,1).white);
assert(compare(9,.25,0).white>compare(9,0,0).white);
let count=0;
for(const [state,preset] of c.resonanceStates.entries()){
  if(preset.colors){
    for(let i=0;i<16;i++){
      const sample = t => preset.light(t,i/15,i,Math.abs(2*i/15-1));
      const levels=new Set();
      for(let tick=0;tick<1024;tick++){
        const value=sample(tick/128);
        assert(value.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
        levels.add(Math.round(255*value[0]));
        if(tick%128===0){
          const prior=sample(tick/128-1e-7);
          assert(value.every((v,k)=>Math.abs(v-prior[k])<.01));
        }
      }
      assert(levels.size>10,preset.light.name);
    }
    continue;
  }
  for(const synced of [true,false]){
    let whiteMax=0, active=0;
    for(let i=0;i<16;i++){
      for(let tick=-1;tick<=512;tick++){
        const t=tick/128;
        const {base,mix,white,delta}=compare(state,t,i/15,synced,c.resonanceBreath(t/4));
        assert.deepEqual(mix[1],base[1]);
        assert.equal(mix[3],base[3]);
        assert(mix[0]>0 && mix[0]<=255 && mix[2]>=0 && mix[2]<=255);
        assert(mix[4]>=0 && mix[4]<=1 && mix[5]>=0 && mix[5]<=1);
        if(Math.abs(delta)>1)active++;
        whiteMax=Math.max(whiteMax,white);
        count++;
      }
      for(let n=0;n<=4;n++){
        const a=compare(state,n-1e-7,i/15,synced).mix;
        const b=compare(state,n+1e-7,i/15,synced).mix;
        for(const k of [0,2,3,4,5])assert(Math.abs(a[k]-b[k])<.01,preset.light.name);
      }
    }
    assert(active>0 && whiteMax>1,preset.light.name);
  }
}
console.log('PASS', count,'amostras com e sem Tap, acentos, continuidade, limites e dimmer frontal');
