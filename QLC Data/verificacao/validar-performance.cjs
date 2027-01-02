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
        if(k===2) assert(frame[7][0]>frame[0][0]+100 && frame[6][4]>=190);
        assert.deepEqual(frame[0].slice(1,4),original[0].slice(1,4));
        for(let ms=340;ms<=(k===2?2200:4200);ms+=40){
          c.liveUpdate(ms,.04,false);
          const rows=sample();c.liveFrame(rows);
          assert(rows.flat().every(n=>Number.isInteger(n)&&n>=0&&n<=255));
          assert(c.resonanceApplyMaster(rows,0).every((r,j)=>!r[j<24?0:5]));
          if(ms===1340 && k===2) assert(rows[0][0]>rows[7][0]+80);
          if(ms===3300 && k===4) assert(rows.slice(0,16).every(r=>r[0]===255 && r[4]>=200));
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
// Mesmos eixos, proteção e quadros extremos em todas as passagens da grade.
for(let a=10;a<20;a++)for(let b=10;b<20;b++)if(a!==b){
  c.resonanceMode=a; const first=sample();
  c.resonanceMode=b; const last=sample();
  for(let style=0;style<5;style++){
    const fade=c.stageTransition(a,b,first,100,style,false);
    const at=t=>c.stageBlend(fade,last,b,100+t*fade.length,t);
    assert.deepEqual(at(0),first);
    assert.deepEqual(at(1),last);
    for(const t of [.12,.37,.56,.87]){
      const live=at(t);
      const old=c.resonanceMorph(first,last,t,fade.continuousMoves,fade.protectMoves,fade.windows,t,style);
      assert.deepEqual(live.slice(24),old.slice(24));
      const redirected=c.stageTransition(b,a,live,0,style,true);
      assert(!redirected.continuousMoves);
      assert.deepEqual(c.stageBlend(redirected,first,a,0,0),live);
    }
  }
}
const rise=c.stagePassage(19,10,0), fall=c.stagePassage(10,19,0);
assert(rise[7]>rise[0] && rise[20]>rise[16]);
assert(fall[7]<fall[0] && fall[20]<fall[16]);
assert.equal(c.stagePassage(-1,10,0),null);
assert.equal(c.stagePassage(10,10,0),null);
assert.notDeepEqual(c.stagePassage(18,14,0),c.stagePassage(11,14,0));
console.log('PASS 450 passagens, 1.800 interrupções e independência dos quatro MOVEs');

// O relógio do feixe é independente da direção ou da pausa da luz.
const from=c.resonanceBlankFrame(), to=c.resonanceBlankFrame();
for (let i=0;i<24;i++) { from[i][0]=80;to[i][0]=240; }
for (let i=24;i<28;i++) {
  from[i][5]=to[i][5]=255;
  to[i][0]=146;to[i][2]=40;to[i][7]=55;
}
const mix=(style,t)=>c.resonanceMorph(from,to,t,false,true,null,t,style);
const levels=Array.from({length:5},(_,i)=>mix(i,.42).slice(0,24).map(r=>r[0]));
assert.equal(new Set(levels.map(String)).size,5);
assert(levels[1][0]>levels[0][0] && levels[2][20]>levels[2][0] && levels[2][0]>levels[2][7]);
assert(levels[4][7]>levels[4][0]);
assert.deepEqual(mix(3,.43).slice(0,24),mix(3,.55).slice(0,24));
for (let step=0;step<=100;step++) {
  const base=mix(0,step/100);
  for (let style=1;style<5;style++) {
    const next=mix(style,step/100);
    assert.deepEqual(next.slice(24),base.slice(24));
    assert.deepEqual(c.resonanceMorph(next,from,0,false,true,null,0,style),next);
  }
}
console.log('PASS cinco desenhos distintos, interrupção e mesma janela dos MOVEs');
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

for(const k of [2,4]) for(const percent of [0,50,100]){
  run(1101+percent/5);c.liveUpdate(0,1,false);
  run(1121+k);c.liveUpdate(0,.04,false);
  for(const ms of [300,1300,k===2?1600:3300]){
    c.liveUpdate(ms,.04,false);
    assert.equal(c.stageExpression,percent/100);
    for(let state=10;state<20;state++)for(let id=0;id<=8;id++){
      c.resonanceMode=state;
      const rows=sample(), palette=c.paletteClock();palette.id=id;
      c.paletteApply(palette,rows,1000,8,state);
      const before=rows.map(r=>r.slice());
      c.liveFrame(rows);
      for(let i=0;i<16;i++)assert.deepEqual(rows[i].slice(1,4),before[i].slice(1,4));
      for(let i=20;i<24;i++){
        const r=rows[i];
        if(r[4])assert(r.slice(1,4).every(v=>v===255));
        for(let j=1;j<=3;j++)assert(r[j]>=before[i][j]);
      }
    }
  }
  c.liveUpdate(5000,.04,false);
}
console.log('PASS RGB original e oito paletas com branco nos dois acentos');

// As renovações preservam o instante inicial. A soltura congela a frente e dissolve o ganho.
run(1121);c.liveUpdate(0,1,false);
for(let state=10;state<20;state++)for(let k=1;k<=4;k++){
  c.resonanceMode=state;
  // Toque de 100 ms completa o pulso a partir do contato inicial.
  const duration=[0,620,2200,2600,4200][k];
  run(1130+k);c.liveUpdate(0,.04,false);
  run(1121+k);c.liveUpdate(100,.04,false);
  assert.equal(c.gesture.held,false);
  assert.equal(c.gesture.start,0);
  c.liveUpdate(duration-40,.04,false);assert.equal(c.gesture.kind,k);
  c.liveUpdate(duration,.04,false);assert.equal(c.gesture.kind,0);
  const pan=new Set(),white=new Set();
  run(1130+k);c.liveUpdate(0,.04,false);
  for(let ms=300;ms<=30000;ms+=300){
    run(1136);c.liveUpdate(ms,.04,false);
    assert.equal(c.gesture.kind,k);
    if(ms>500)assert.equal(c.gesture.strength,1);
    if(ms>=24000 && (k===2 || k===4)){
      const rows=sample();c.liveFrame(rows);
      pan.add(rows[24][0]*256+rows[24][1]);
      white.add(rows[0][4]);
    }
  }
  if(k===2 || k===4)assert(pan.size>4 && white.size>4, state+" / "+k);
  const end=[0,850,1450,1650,1800][k];
  run(1135);c.liveUpdate(30040,.04,false);
  const phase=c.gesture.phase;
  c.liveUpdate(30040+end/2,.04,false);
  assert.equal(c.gesture.phase,phase);
  assert.equal(c.gesture.strength,.5);
  c.liveUpdate(30040+end,.04,false);
  assert.equal(c.gesture.kind,0);
  run(1130+k);c.liveUpdate(33000,.04,false);
  c.liveUpdate(34100,.04,false);
  c.liveUpdate(36000,.04,false);
  assert.equal(c.gesture.kind,0);
  run(1136);c.liveUpdate(36200,.04,false);
  assert.equal(c.gesture.kind,0);
  run(1130+k);c.liveUpdate(37000,.04,false);
  c.liveUpdate(37400,.04,true);
  run(1136);c.liveUpdate(37500,.04,false);
  assert.equal(c.gesture.kind,0);
}
console.log('PASS 30 s de pressão, soltura, perda de conexão e blackout nos quatro acentos');

// O Impacto sobreposto não pode reiniciar a fase nem soltar o primeiro dedo.
for (const k of [2,3,4]) {
  c.resonanceMode=10;
  run(1130+k);c.liveUpdate(100,.04,false);
  run(1137);c.liveUpdate(400,.04,false);
  run(1138);c.liveUpdate(520,.04,false);
  assert.equal(c.impact.strength,1);
  const frame=sample();c.liveFrame(frame);
  assert(frame.slice(0,16).every(row=>row.slice(0,5).every(v=>v===255)));
  run(1136);c.liveUpdate(1050,.04,false);
  assert.equal(c.impact.kind,0);
  assert.equal(c.gesture.start,100);
  assert.equal(c.gesture.kind,k);
  assert.equal(c.gesture.strength,1);
  run(1137);c.liveUpdate(1100,.04,false);
  run(1135);run(1140);c.liveUpdate(1450,.04,false);
  assert.equal(c.gesture.release,1450);
  assert.equal(c.impact.strength,1);
  run(1139);c.liveUpdate(1500,.04,false);
  c.liveUpdate(2350,.04,false);
  assert.equal(c.impact.kind,0);
  run(1137);c.liveUpdate(2400,.04,false);
  c.liveUpdate(2600,.04,true);
  run(1140);c.liveUpdate(2700,.04,false);
  assert.equal(c.impact.kind,0);
}
console.log('PASS Impacto simultâneo com Expansão, Suspensão e Crescendo');
// O quadro do Impacto não pode contaminar o início de uma troca de paleta.
run(1137);c.liveUpdate(3000,.04,false);c.liveUpdate(3200,.04,false);
const clock=c.paletteClock(), hit=sample(), base=sample();
c.paletteApply(clock,hit,3200,8,10);
c.liveFrame(hit,clock);
assert(hit[7][4]===255 && base[7][4]!==255);
c.paletteSelect(clock,1,3210,true);
const start=c.paletteApply(clock,sample(),3210,8,10);
assert.deepEqual(start.slice(0,24),base.slice(0,24));
console.log('PASS troca de paleta durante Impacto sem branco residual');

// A memória pertence ao motor. O navegador pede um destino sem escrever em U3.
const attrs={982:{2:0,5:4},1100:{1:100,2:0,5:4}};
const monitor=[];
const ctx=vm.createContext({Engine:{
  getFunctionAttribute:(id,at)=>attrs[id][at],
  setFunctionAttribute:(id,at,value)=>{attrs[id][at]=value;},
  setFixture:(id,at,value)=>{assert.equal(id,45);monitor.push([at,value]);}
}});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],ctx);
ctx.memory=ctx.stageMemory(100);
ctx.palette=ctx.paletteClock();
ctx.tap=ctx.tapClock();
for (let mode=10;mode<20;mode++) {
  ctx.resonanceMode=mode;
  ctx.palette.id=mode%9;
  attrs[1100][2]=0;
  attrs[1100][5]=4;
  ctx.tap.manual=70;
  ctx.rememberStage();
  ctx.resonanceMode=mode===19 ? 10 : mode+1;
  monitor.length=0;
  ctx.memory.settings=ctx.memory.feedback=-1;
  ctx.stageMemoryFeedback(0);ctx.stageMemoryFeedback(0);
  assert.deepEqual(monitor,[[10,85],[11,1+(mode-10)*9+mode%9]]);
  // Uma tela com destino antigo nunca deve chamar outro efeito.
  const press=()=>vm.runInContext(commands[1141+mode-10],ctx);
  vm.runInContext(commands[1141+ctx.resonanceMode-10],ctx);
  assert.equal(ctx.takeStageMemory(false),null);
  press();
  assert.equal(ctx.takeStageMemory(true),null);
  assert.equal(ctx.takeStageMemory(false),null);
  attrs[1100][2]=100;
  attrs[1100][5]=1;
  attrs[982][5]=4;
  ctx.tap.times=mode%2 ? [100] : [];
  press();
  assert.equal(ctx.takeStageMemory(false).mode,mode);
  assert.equal(attrs[1100][2],0);
  assert.equal(attrs[1100][5],4);
  assert.equal(attrs[982][2],mode%9);
  assert.equal(attrs[982][5],mode%2 ? 4 : 3);
  assert.equal(ctx.memory.previous.mode,ctx.resonanceMode);
  assert.equal(ctx.memory.previous.expression,100);
  assert.equal(ctx.takeStageMemory(false),null);
}
console.log('PASS dez retornos, destino obsoleto, bloqueio, primeiro toque e feedback diferencial');

// A mesma base neutra isola a assinatura de cada acento da animação normal.
c.liveUpdate(6000,.04,true); // Encerrar o Impacto paralelo do ensaio anterior.
for (const [kind,ms] of [[1,420],[2,780],[3,900],[4,1300]]) {
  const signatures=new Set();
  for(let mode=10;mode<20;mode++){
    c.resonanceMode=mode;
    run(1121+kind);
    c.liveUpdate(0,1,false);
    c.liveUpdate(ms,.04,false);
    const f=c.resonanceBlankFrame();
    c.liveFrame(f);
    signatures.add(f.slice(0,16).map(r=>r[0]).join(','));
    c.liveUpdate(5000,.04,false);
  }
  assert.equal(signatures.size,10,'desenhos distintos no acento '+kind);
}
console.log('PASS 40 assinaturas de acentos sobre fundo neutro');

// Cena, acento e referência sem alias. Reversão a meio caminho e parada.
for (let mode=10;mode<20;mode++) {
  c.resonanceMode=mode;
  const scene=c.resonanceBlankFrame(), look=sample();
  c.resonanceComposed=c.resonanceBlankFrame();
  for (let i=16;i<20;i++) scene[i]=[140+i,120,120,40,40,255,255,255];
  c.front.enabled=true;
  c.prepareFront(scene,look,0);
  const moving=c.protectFront(look,1100);
  assert.equal(moving[25][5],0);
  assert.equal(moving[26][5],0);
  const frozen=c.protectFront(look,2400);
  for(let i=0;i<28;i++) {
    if(i===25 || i===26) {
      const focus=c.resonancePosition(0,i-24);
      assert.deepEqual(frozen[i].slice(0,4),c.resonancePack(focus.pan,focus.tilt));
      assert.deepEqual(frozen[i].slice(4),look[i].slice(4));
    } else if(i<16 || i>=20) assert.deepEqual(frozen[i],look[i]);
    else {
      assert.deepEqual(Array.from(frozen[i]),[140+i,120,120,40,40,0,0,0]);
      assert.equal(c.resonanceApplyMaster(frozen,0)[i][0],0);
      assert.equal(c.resonanceApplyMaster(frozen,.5)[i][0],Math.round((140+i)/2));
    }
  }
  c.resonanceComposed=frozen;
  c.front.enabled=false;
  c.prepareFront(scene,look,2500);
  const mid=c.protectFront(look,2875);
  assert.equal(mid[16][0],Math.round((156+look[16][0])/2));
  c.resonanceComposed=mid;
  c.front.enabled=true;
  c.prepareFront(c.resonanceBlankFrame(),look,2875);
  assert.deepEqual(c.protectFront(look,2875),mid);
  const flash=c.resonanceCopy(look);
  flash[16][0]=255;
  assert.deepEqual(c.protectFront(flash,3700)[16],look[16]);
  c.resonanceComposed=c.protectFront(look,5300);
  c.front.enabled=false;
  c.prepareFront(scene,look,5400);
  assert.equal(c.protectFront(look,6500)[25][5],0);
  assert.deepEqual(c.protectFront(look,7800),look);
  c.resonanceMode=-1;
  c.protectFront(scene,7900);
  assert.equal(c.front.held,null);
}
console.log('PASS proteção frontal nas dez ressonâncias, geral, reversão, fallback e parada');
