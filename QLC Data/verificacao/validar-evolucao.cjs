// QXW embarcado, relógio determinístico, sem conexão ou saída.
const assert = require('node:assert/strict');
const {script, inputs} = require('./ler-ressonancia.cjs');
const source = script.split('Engine.stopOnExit(false);')[0];
const model = Function('Engine', source + `
  resonancePositions={};
  return {states:resonanceStates, flow:organicFlow, color:organicColor, motion:stageMotion,
    express: x => {stageExpression=motionExpression=x;},
    render(state,sec,palette) {
      const time=sec*resonanceTempo;
      const frame=resonanceRender(state,time,resonanceBlankFrame(),resonancePosition,time,{beat:2*sec,blend:1});
      const clock=paletteClock();
      clock.id=palette;
      paletteApply(clock,frame,1000,time,state);
      liveFrame(frame);
      return frame;
    }, tempo:resonanceTempo};
`)({getChannelValue:(u,c)=>inputs[c]});
const started=performance.now();
for(let s=10;s<20;s++){
  const p=model.states[s], label=p.light.name;
  let last, excursion=0, hueRange=0, maxStep=0;
  for(let k=0;k<6000;k++){
    const sec=k/25, t=sec*model.tempo;
    const f=model.flow(s,t);
    // Fixar a fase da composição para medir apenas a evolução lenta.
    const fixed=model.motion(p,.28,0,true,-1,f);
    const original=model.motion(p,.28,0,true,-1,null);
    excursion=Math.max(excursion,Math.abs(fixed[0]-original[0]));
    for(let i=0;i<16;i++){
      const x=i/15;
      const hue=model.color(p.light,f,x,i,Math.abs(2*x-1),.5);
      assert(hue>=0 && hue<=1,label);
      hueRange=Math.max(hueRange,Math.abs(hue-.5));
    }
    const frame=model.render(s,sec,0);
    for(let i=0;i<4;i++){
      const axes=model.motion(p,t/p.wave,i,i===0||i===3,i<2?-1:1,f);
      assert(axes.every(v=>Math.abs(v)<=1),label);
      const row=frame[24+i];
      assert.equal(row[6],0);
      if(last) {
        for(const a of [0,2]){
          const prev=last[24+i];
          maxStep=Math.max(maxStep,Math.abs(256*(row[a]-prev[a])+row[a+1]-prev[a+1]));
        }
      }
    }
    assert(frame.every(row=>row.every(v=>Number.isInteger(v)&&v>=0&&v<=255)),label);
    if(k%100===0){
      assert.deepEqual(frame,model.render(s,sec,0),'Pausa '+label);
      const colored=model.render(s,sec,1+(k/100)%8);
      for(let i=0;i<16;i++)assert.equal(colored[i][0],frame[i][0]);
      for(let i=24;i<28;i++)assert.deepEqual(colored[i].slice(0,4),frame[i].slice(0,4));
    }
    last=frame;
  }
  // Limite de regressão em Normal, dois bytes grossos por passo de 40 ms.
  assert(maxStep>0 && maxStep<512,label+' salto em Pan/Tilt '+maxStep);
  assert(excursion>.02 && hueRange>.04,label);
  model.express(0);
  const idle=model.flow(s,71*model.tempo);
  assert.equal(idle.hue+idle.motion+idle.panel,0);
  model.express(1);
  console.log(label,'cor',hueRange.toFixed(3),'pan relativo',excursion.toFixed(3),'passo máximo em 16 bits',maxStep);
}
console.log('PASS 60.000 quadros das 10 composições em',Math.round(performance.now()-started),'ms de ensaio Node');
