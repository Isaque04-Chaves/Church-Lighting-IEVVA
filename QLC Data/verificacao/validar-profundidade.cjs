// Ensaio A/B do motor 960 embarcado, sem conexão. A referência conserva
// a mesma partitura, o mesmo instante e a evolução orgânica anterior.
const assert=require('node:assert/strict');
const {script,inputs}=require('./ler-ressonancia.cjs');
const model=Function('Engine',script.split('Engine.stopOnExit(false);')[0]+`
  resonancePositions={};
  const flow=organicFlow;
  const neutral=(s,t)=>{
      const f=flow(s,t);
      f.rest=f.depth=0;
      return f;
  };
  return {states:resonanceStates, tempo:resonanceTempo, profiles:depthProfiles,
    start(t) { depthStart=t; },
    frame(s,t,enabled=true,expression=1) {
      organicFlow=enabled ? flow : neutral;
      stageExpression=motionExpression=expression;
      return resonanceRender(s,t,resonanceBlankFrame(),resonancePosition);
    }, flow};
`)({getChannelValue:(u,c)=>inputs[c]});

// Variação das saídas artísticas em DMX, sem contar movimento mecânico.
function change(a,b){
  let delta=0;
  for(let i=0;i<28;i++){
    if(i>=16 && i<20)continue;
    for(let c=i<16?1:i<24?0:5;c<=(i<24?4:5);c++)delta+=Math.abs(a[i][c]-b[i][c]);
  }
  return delta;
}
for(let s=10;s<20;s++){
  const {light,period}=model.states[s],name=light.name;
  const [rounds,strength]=model.profiles[s-10];
  const span=rounds*period,mid=span-.4*period;
  assert.deepEqual(model.frame(s,mid,true,0),model.frame(s,mid,false,0),name+' Expressão 0');
  const held=model.frame(s,mid);
  assert.deepEqual(held,model.frame(s,mid),name+' Estático');
  model.start(mid);
  assert.equal(model.flow(s,mid).rest,0,name+' troca durante o repouso');
  assert.equal(model.flow(s,mid*2).rest,strength,name+' primeiro repouso após a troca');
  model.start(0);
  assert.deepEqual(model.frame(s,0),model.frame(s,0,false),name+' entrada');
  let prior,reference,last=0,total=0,base=0,panelFirst=false,beamFirst=false;
  const step=model.tempo/25;
  for(let k=0;k*step<=span+period;k++){
    const t=k*step,actual=model.frame(s,t),ref=model.frame(s,t,false);
    const {rest}=model.flow(s,t);
    assert(Math.abs(rest-last)<.12,name+' descontinuidade');
    assert(actual.every(row=>row.every(v=>Number.isInteger(v)&&v>=0&&v<=255)),name);
    for(let i=0;i<16;i++)assert.equal(actual[i][0],ref[i][0],name+' dimmer PAR');
    for(let i=16;i<20;i++)assert.deepEqual(actual[i],ref[i],name+' frente');
    let panels=0,beams=0;
    for(let i=20;i<24;i++){
      assert(actual[i][0]>0 && actual[i][0]<=ref[i][0],name+' painel');
      if(!rest)assert.deepEqual(actual[i].slice(1),ref[i].slice(1),name+' cor e branco do painel');
      panels+=ref[i][0]-actual[i][0];
      const m=i+4;
      assert(actual[m][5]>0 && actual[m][5]<=ref[m][5],name+' feixe');
      beams+=ref[m][5]-actual[m][5];
      for(let c=0;c<ref[m].length;c++)if(c!==5)assert.equal(actual[m][c],ref[m][c],name+' MOVE');
    }
    if(rest===0){
      panelFirst ||= beams>60 && panels<=2;
      beamFirst ||= panels>=4 && beams<=6;
    }
    if(rest===strength && last===strength){
      total+=change(actual,prior);
      base+=change(ref,reference);
    }
    prior=actual;reference=ref;last=rest;
  }
  assert(panelFirst && beamFirst,name+' troca de planos');
  assert(base>0 && total<.7*base,name+' repouso');
  console.log(name,(span/model.tempo).toFixed(1)+' s',Math.round(100*(1-total/base))+'% menos variação no repouso');
}
console.log('PASS 10 arcos, repouso, contraponto, dimmers PAR, COBs, eixos e óptica');
