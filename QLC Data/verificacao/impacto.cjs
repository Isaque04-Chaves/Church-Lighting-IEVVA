// Variação RMS por quadro do dimmer e branco efetivo dos 24 aparelhos fixos.
// Usa o motor embarcado sem saída. Não estima brilho percebido nem lux.
const assert = require('node:assert/strict');
const {script,inputs} = require('./ler-ressonancia.cjs');
const model = Function('Engine',script.split('Engine.stopOnExit(false);')[0]+`
  resonancePositions={};
  return {states:resonanceStates, palettes:resonancePalettes, clock:paletteClock,
    frame(state,k,bpm) {
      const time=k*.04*resonanceTempo;
      const tap={beat:k*.04*bpm/60,blend:bpm?1:0};
      const rows=resonanceRender(state,time,resonanceBlankFrame(),resonancePosition,time,tap);
      return clock=>clock.id ? paletteApply(clock,resonanceCopy(rows),k*40,time,state) : rows;
    }};
`)({getChannelValue:(u,c)=>inputs[c]});

const names=['Original',...model.palettes.map(p=>p.nome)];
const steps=1000; // 40 segundos por composição, incluindo a entrada da evolução orgânica
for(const bpm of [0,45,75,100,110,120,141,150,180,200]){
  const curves=names.map(()=>[]);
  for(let s=10;s<20;s++){
    const clocks=names.map((_,id)=>Object.assign(model.clock(),{id}));
    const prev=[], sums=names.map(()=>0);
    for(let k=0;k<=steps;k++){
      const render=model.frame(s,k,bpm);
      for(const clock of clocks){
        const id=clock.id, rows=render(clock);
        if(k)for(let i=0;i<24;i++){
          const a=rows[i], b=prev[id][i];
          const white=i>=16 && i<20 ? 0 : (a[0]*a[4]-b[0]*b[4])/255;
          sums[id]+=(a[0]-b[0])**2+white**2;
        }
        prev[id]=rows;
      }
    }
    sums.forEach((sum,id)=>curves[id].push(+Math.sqrt(sum/(steps*24)).toFixed(2)));
  }
  console.log(bpm||'Normal',curves[0].join(' '));
  curves.forEach((curve,id)=>{
    for(let i=1;i<curve.length;i++){
      const state=model.states[10+i].light.name;
      assert(curve[i-1]>curve[i],
        `Curva invertida em ${state}, ${names[id]}, ${bpm||'Normal'}: ${curve[i-1]} → ${curve[i]}`);
    }
  });
}
console.log('PASS escala decrescente nas nove paletas, em Normal e nove andamentos do TAP');
