// Exercita a função 960 embarcada e as memórias do projeto, sem saída DMX.
const assert = require('node:assert/strict');
const {script,inputs} = require('./ler-ressonancia.cjs');
const model = Function('Engine',script.split('Engine.stopOnExit(false);')[0]+`
  resonancePositions={};
  let move=0, tap;
  return {states:resonanceStates,clock:paletteClock,reset(bpm) {
      tap=tapClock();tap.blend=bpm?1:0;tap.speed=bpm/60;move=0;
    },
    frame(s,ms,bpm) {
      const t=ms*.001*resonanceTempo;
      tap.beat=ms*bpm/60000;
      if (ms>0 && bpm) move+=.04*resonanceTempo*tapMoveRate(tap,s,move,.04);
      return resonanceRender(s,t,resonanceBlankFrame(),resonancePosition,bpm?move:t,tap);
    },
    apply(s,frame,ms,clock) {
      const rows=paletteApply(clock,resonanceCopy(frame),ms,ms*.001*resonanceTempo,s);
      liveFrame(rows,clock);
      return rows;
    }};
`)({getChannelValue:(u,c)=>inputs[c]});

// Uma volta completa da deriva espacial, com o quadro na cadência do motor.
// Mede códigos RGB e deslocamento comandado. Não estima lux nem ângulos físicos.
for (const bpm of [0,110,141]) {
  let lastTravel=Infinity;
  const colors=[];
  for (let s=10;s<20;s++) {
    const name=model.states[s].light.name;
    const variants=Array.from({length:9},(_,id)=>({
      clock:Object.assign(model.clock(),{id}),rgb:0,peak:0,lit:0
    }));
    let travel=0;
    model.reset(bpm);
    for(let ms=0;ms<4000;ms+=40) model.frame(s,ms,bpm);
    for (let ms=4000;ms<=100000;ms+=40) {
      const native=model.frame(s,ms,bpm);
      for (const item of variants) {
        const rows=model.apply(s,native,ms,item.clock);
        for (let j=0;j<16;j++) {
          const row=rows[j], prev=item.last?.[j];
          if (native[j][0]!==row[0]) assert.fail(name+' dimmer alterado pela paleta');
          if (row[4]>0) item.lit++;
          item.peak=Math.max(item.peak,row[4]);
          if (prev) for (let c=1;c<=3;c++) item.rgb+=Math.abs(row[c]-prev[c]);
        }
        for (let j=24;j<28;j++) for (const c of [0,2]) {
          const row=rows[j], prev=item.last?.[j];
          if (row[c]!==native[j][c] || row[c+1]!==native[j][c+1]) assert.fail(name+' eixo alterado');
          if (prev && !item.clock.id) travel+=Math.abs((row[c]-prev[c])*256+row[c+1]-prev[c+1]);
        }
        item.last=rows;
      }
    }
    assert(travel>0 && travel<lastTravel,name+' fora da ordem de movimento');
    lastTravel=travel;
    for (const v of variants.slice(1)) {
      const label=name+' / paleta '+v.clock.id;
      const ratio=v.rgb/variants[0].rgb;
      // Receitas próximas têm percurso menor. Uma segunda onda independente
      // multiplicava o percurso por até quatro na velocidade Normal.
      assert(ratio>.50 && ratio<1.35,label+' RGB '+ratio);
      assert(v.lit>0 && v.peak<=variants[0].peak*1.1,label+' W '+v.peak);
      if (name==='kaleido') assert(v.peak>=28 && v.peak<=48 && v.lit<16*2400/4,label);
      if (name==='ember') assert(v.peak>=5 && v.peak<=10,label);
    }
    colors.push(variants.map(v=>v.rgb));
  }
  for (let id=0;id<=8;id++) assert(colors[0][id]>colors[1][id] && colors[1][id]>colors[2][id]);
  console.log('PASS 90 combinações, branco, dimmers e movimento ·',bpm?bpm+' BPM':'Normal');
}
