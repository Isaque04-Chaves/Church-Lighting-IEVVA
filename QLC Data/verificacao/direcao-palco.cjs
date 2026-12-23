// Comparação relativa de quadros DMX, sem estimar lux ou risco ocular.
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {script, inputs} = require('./ler-ressonancia.cjs');
const c = {Engine:{getChannelValue(u,i){assert.equal(u,2);return inputs[i]}}};
vm.runInNewContext(script.split('Engine.stopOnExit(false);')[0], c);
c.resonancePositions = {};
const avg = a => a.reduce((s,x)=>s+x,0)/a.length;
const range = a => Math.max(...a)-Math.min(...a);
const axis = (r,j) => r[j]*256+r[j+1];
const weights = [.25,.25,.15,.15,.10,.10];
const results = [];
for(let s=10;s<20;s++){
  const clocks = Array.from({length:9},(_,id)=>({...c.paletteClock(),id}));
  const scores = clocks.map(()=>weights.map(()=>0));
  const previous = [];
  for(let k=0;k<=200;k++){
    const time = k*.08*c.resonanceTempo;
    const frame = c.resonanceRender(s,time,c.resonanceBlankFrame(),c.resonancePosition);
    clocks.forEach((clock,id)=>{
      const rows = c.paletteApply(clock,frame.map(r=>r.slice()),80*k,time,s);
      for(const [i,r] of rows.entries()){
        assert(r.every(x=>Number.isInteger(x)&&x>=0&&x<=255));
        if(i<24) assert.equal(r[5],0);
        if(i>=20&&i<24&&r[4]) assert(r.slice(1,4).every(v=>v===255));
        if(i>=24){
          assert(!r[6]&&!r[12]);
          assert.deepEqual(r.slice(0,4),frame[i].slice(0,4));
        }
      }
      const par=rows.slice(0,16), moves=rows.slice(24);
      const light=rows.slice(0,24).map((r,i)=>r[0]*(i>=16&&i<20?1:(avg(r.slice(1,4))+r[4])/255));
      if(k){
        const prev=previous[id];
        const delta=light.map((x,j)=>x-prev.light[j]);
        const motion=avg(moves.map((r,j)=>Math.hypot(
          (axis(r,0)-axis(prev.moves[j],0))/20480,
          (axis(r,2)-axis(prev.moves[j],2))/28160)));
        // Contraste, deslocamento, acentos, contraste RGB, setores e ataques conjuntos.
        const values=[range(light),motion,avg(delta.map(Math.abs)),
          avg([1,2,3].map(ch=>range(par.map(r=>r[ch])))),
          range([0,4,8,12].map(j=>avg(light.slice(j,j+4)))),
          Math.max(0,avg(delta))];
        values.forEach((v,j)=>scores[id][j]+=v/200);
      }
      previous[id]={moves,light};
    });
  }
  scores.forEach((v,id)=>results.push([c.resonanceStates[s].light.name,id,v]));
}
const maxima=weights.map((_,j)=>Math.max(...results.map(r=>r[2][j])));
console.log('estado,paleta,contraste,movimento,acentos,cor,setores,ataques,indice');
for(const [name,id,values] of results){
  const relative=values.map((v,j)=>100*v/maxima[j]);
  assert(relative.every(Number.isFinite));
  const total=relative.reduce((a,x,j)=>a+x*weights[j],0);
  console.log([name,id,...relative.map(x=>x.toFixed(2)),total.toFixed(2)].join(','));
}
