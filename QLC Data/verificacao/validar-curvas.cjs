// Exercita as curvas efetivamente gravadas no projeto, sem rede.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {script,inputs} = require('./ler-ressonancia.cjs');
const c=vm.createContext({Engine:{getChannelValue(u,ch){assert.equal(u,2);return inputs[ch];}}});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],c);
c.resonancePositions={};
for(const fn of [c.lightEaseIn,c.lightEaseOut,c.lightTravel,c.lightColor,c.lightBeam,c.resonanceSmooth]){
  assert.equal(fn(-1),0);
  assert.equal(fn(2),1);
  let last=0;
  for(let k=1;k<=1000;k++){
    const v=fn(k/1000);
    assert(v>=last && v<=1);
    if(fn===c.lightTravel)assert(v-last<=0.001500001);
    last=v;
  }
}
for(const [family,gamma] of Object.entries(c.lightGamma)){
  for(const a of [0,1,12,64,128,200,255]){
    for(const b of [0,1,12,64,128,200,255]){
      let prev=a;
      for(let k=0;k<=100;k++){
        const t=c.resonanceSmooth(k/100);
        const v=c.lightLevel(a,b,t,gamma);
        assert(Number.isInteger(v) && (v-prev)*(b-a)>=0);
        assert(v>=Math.min(a,b) && v<=Math.max(a,b));
        assert(Math.abs(v-c.lightLevel(b,a,1-t,gamma))<=1);
        if (!k) assert.equal(v,a);
        prev=v;
      }
      assert.equal(prev,b);
    }
  }
  console.log(family,[0,.1,.25,.5,.75,.9,1].map(t=>c.lightLevel(0,255,c.resonanceSmooth(t),gamma)));
}
const render=(mode,t)=>c.resonanceRender(mode,t,c.resonanceBlankFrame(),c.resonancePosition);
let pairs=0;
for(let a=0;a<10;a++)for(let b=0;b<10;b++)if(a!==b){
  const from=render(a,2.7), to=render(b,6.1);
  for(let i=0;i<=100;i++){
    const t=i/100, frame=c.resonanceMorph(from,to,t,false,true);
    if (!i) assert.deepEqual(frame,from);
    if(i===100)assert.deepEqual(frame,to);
    for(const [n,row] of frame.entries()){
      assert(row.every(v=>Number.isInteger(v)&&v>=0&&v<=255));
      if(n<24) {
        assert(row[0]>0 && row[5]===0);
        if(n>=16 && n<20) {
          assert.equal(row[1],row[2]);assert.equal(row[3],row[4]);
          assert(Math.abs(row[1]+row[3]-200)<=1);
        }
        if(n>=20 && row[4])assert(row.slice(1,4).every(v=>v===255));
      } else {
        if(t>=.22 && t<=.82)assert.equal(row[5],0);
        for(const axis of [0,2]){
          const read=r=>256*r[axis]+r[axis+1];
          const x=read(from[n]), y=read(to[n]);
          assert(read(row)>=Math.min(x,y) && read(row)<=Math.max(x,y));
        }
        assert.deepEqual(row.slice(6),(t<.5?from:to)[n].slice(6));
      }
    }
  }
  pairs++;
}
console.log('PASS',pairs,'pares de estados em 101 pontos por transição');
// Mesmo conjunto óptico e foco compatível, sem apagar o feixe.
const origin=render(0,1);
const next=render(0,2);
for(let i=24;i<28;i++){
  next[i]=next[i].slice(0,4).concat(origin[i].slice(4));
  next[i][5]=origin[i][5]=255;
}
for(let k=0;k<=100;k++){
  const frame=c.resonanceMorph(origin,next,k/100,true,false);
  for(let i=24;i<28;i++){
    assert.equal(frame[i][5],255);
    for(const axis of [0,2]){
      const read=row=>row[axis]*256+row[axis+1];
      const a=read(origin[i]), b=read(next[i]);
      assert.equal(read(frame[i]),Math.round(a+(b-a)*c.lightTravel(k/100)));
    }
  }
}
console.log('PASS trajetória contínua em 16 bits com o feixe aceso');
