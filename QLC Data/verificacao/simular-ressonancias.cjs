// Exercita o script embarcado com as memórias do próprio QXW, sem conexão ao QLC+.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {script,inputs}=require('./ler-ressonancia.cjs');
const ctx=vm.createContext({Engine:{getChannelValue(u,ch){assert.equal(u,2);assert(ch in inputs);return inputs[ch];}}});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],ctx);
ctx.resonancePositions={};
const allowed=new Set([4,5,6,7]);
const results=[],preview=[];
assert.equal(ctx.resonanceStates.length,20);
for(const [index,preset] of ctx.resonanceStates.entries()){
  const used=new Set();
  function position(scene,move){
    assert(allowed.has(scene),'Posição proibida '+scene);
    used.add(scene);
    return ctx.resonancePosition(scene,move);
  }
  let prev=null,dark=0,peak=0,changes=0;
  const samples=[];
  for(let tick=0;tick<3000;tick++){
    const frame=ctx.resonanceRender(index,tick*.04*ctx.resonanceTempo,ctx.resonanceBlankFrame(),position);
    if(process.argv[2] && tick<500)samples.push(frame);
    if(frame.slice(24).every(row=>!row[5]))dark++;
    for(const [i,row] of frame.entries()){
      for(const [ch,value] of row.entries()){
        assert(Number.isInteger(value)&&value>=0&&value<=255);
        if(prev && prev[i][ch]!==value)changes++;
      }
      if(i<24){
        assert.equal(row[5],0);
        if(i>=20){
          assert(row[0]>0);
          peak=Math.max(peak,row[4]);
          if(row[4])assert(row.slice(1,4).every(n=>n===255));
        }
      }else{
        const pan=row[0]*256+row[1],tilt=row[2]*256+row[3];
        assert(pan>=33280&&pan<=53760&&tilt>=4352&&tilt<=32512);
        // Fora da vizinhança do foco principal, o feixe só pode acender
        // depois de chegar exatamente à segunda memória programada.
        const move=i-24;
        const main=position((move===0||move===3) ? preset.outerAnchor ?? preset.anchor : preset.anchor,move);
        const atMain=Math.abs(pan-main.pan)<=preset.pan*20480+1 && Math.abs(tilt-main.tilt)<=preset.tilt*28160+1;
        if(row[5] && !atMain){
          const destination=position(preset.alternate,move);
          assert.equal(pan,destination.pan);
          assert.equal(tilt,destination.tilt);
        }
        assert.equal(row[6],0);
        assert(!row[12]&&!row[13]);
        if(row[8]||row[9])assert.equal(row[10],127);
        if(prev && [7,8,9,11].some(ch=>row[ch]!==prev[i][ch])){
          assert.equal(prev[i][5],0);
          assert.equal(row[5],0);
        }
      }
    }
    prev=frame;
  }
  assert(peak>0);
  assert.equal(dark,0,preset.light.name);
  results.push({name:preset.light.name,positions:[...used],darkFrames:dark,whitePeak:peak,changesPerFrame:Math.round(changes/2999)});
  preview.push(samples);
}
console.log(JSON.stringify(results,null,2));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(preview));

// Supernova tem uma volta em conjunto e outra com os internos sustentando
// a frente. Amostrar inclusive o início e o fim da pausa de dois percursos.
const nova=ctx.resonanceStates[0];
const beams=(t)=>Array.from({length:4},(_,i)=>{
  const row=ctx.resonanceBlankFrame()[24+i];
  ctx.resonanceRenderMove(row,0,t*nova.route,i,ctx.resonancePosition);
  return row;
});
const axis=(row,i)=>row[i]*256+row[i+1];
for(let k=0;k<=8000;k++){
  const t=k/1000, rows=beams(t);
  assert(rows.some(row=>row[5]>0),'Pares apagados em '+t);
  for(const [a,b] of [[0,3],[1,2]]){
    assert.equal(rows[a][5],rows[b][5]);
    const main=ctx.resonancePosition(nova.anchor,a);
    const offset=axis(rows[a],0)-main.pan;
    if(rows[a][5] && Math.abs(offset)<=nova.pan*20480+1){
      const other=ctx.resonancePosition(nova.anchor,b);
      assert(Math.abs(offset+axis(rows[b],0)-other.pan)<=1);
    }
  }
  if(t>=2.55 && t<=4.55)for(const i of [1,2]){
    const focus=ctx.resonancePosition(nova.anchor,i);
    assert.equal(rows[i][5],255);
    assert(Math.abs(axis(rows[i],0)-focus.pan)<=nova.pan*20480+1);
    assert(Math.abs(axis(rows[i],2)-focus.tilt)<=nova.tilt*28160+1);
  }
}
for(const i of [0,3]){
  const dest=ctx.resonancePosition(nova.alternate,i);
  const row=beams(3.1)[i];
  assert.equal(row[5],255);
  assert.equal(axis(row,0),dest.pan);
  assert.equal(axis(row,2),dest.tilt);
}
console.log('PASS Supernova em 8.001 amostras, revezamento e sustentação da Frente do Altar');

// Interrompe cada troca em três pontos, inclusive no meio da troca de óptica.
function render(index,seconds){
  return ctx.resonanceRender(index,seconds*ctx.resonanceTempo,ctx.resonanceBlankFrame(),ctx.resonancePosition);
}
let interruptions=0;
for(let a=0;a<20;a++)for(let b=0;b<20;b++){
  if(a===b)continue;
  for(const fraction of [0.13,0.5,0.91]){
    const live=ctx.resonanceMorph(render(a,6.4),render(b,6.4+3*fraction),fraction,false,true);
    const next=render((b+1)%20,6.4+3*fraction);
    assert.deepEqual(ctx.resonanceMorph(live,next,0,false,true),live,'Retomada precisa partir da mistura atual');
    assert.deepEqual(ctx.resonanceMorph(live,next,1,false,true),next);
    for(const amount of [0.26,0.49,0.51,0.75]){
      const mixed=ctx.resonanceMorph(live,next,amount,false,true);
      assert(mixed.slice(24).every(row=>row[5]===0));
      assert(mixed.slice(0,24).every(row=>row[0]>0));
      assert(mixed.slice(20,24).every(row=>!row[4]||row.slice(1,4).every(v=>v===255)));
    }
    interruptions++;
  }
}
assert.equal(interruptions,1140);
console.error('PASS 1140 interrupções simuladas');

// O VCSlider do QLC+ trunca a conversão de 0–255 para o limite do monitor.
// As duas fases do sinal precisam identificar exatamente a mesma cena.
ctx.resonanceFeedbackLast=[];
ctx.resonanceIndicator=0;
ctx.resonanceIndicatorValue=0;
ctx.Engine.setFixture=(id,ch,value)=>{
  if(id===46 && ch===3)ctx.feedbackByte=value;
};
for(let code=0;code<=41;code++){
  for(const ms of [0,400]){
    ctx.resonanceFeedback(code,0,false,ms);
    assert.equal(Math.floor(ctx.feedbackByte*41/255),code,'Código de estado alternou no monitor');
  }
}
console.error('PASS 42 códigos nas duas fases do indicador');

// Reproduz o relógio do script embarcado a 25 Hz com os canais internos simulados.
const levels = [100, 0, 40, 70, 100, 130];
const commands = [0, 1, 2, 3, 4, 5, 1, 4];
let tick = 0;
const step = 40;
const clock = vm.createContext({
  Date: {now: () => tick * step},
  Engine: {
    getChannelValue(u,ch) {
      if (u !== 2) return 0;
      return inputs[ch] || 0;
    },
    isFunctionRunning: () => false,
    getFunctionAttribute(id, attribute) {
      if (id === 992) return 0;
      if (id !== 982) return 255;
      if (attribute === 3) return tick ? 5 : 0;
      return attribute === 5 ? commands[Math.floor(tick / 50)] : 0;
    },
    setFunctionAttribute(id, attribute, value) {
      assert.equal(id, 982);
      assert([2,3,5].includes(attribute));
      assert.equal(value, 0);
    },
    setFixture() {}, stopOnExit() {},
    waitTime(ms) {
      assert.equal(ms, step);
      const percent = levels[commands[Math.floor(tick / 50)]];
      const target = percent / 100;
      if (tick % 50 >= 18) {
        assert.equal(clock.resonanceSpeed, target);
        assert.equal(Math.floor(clock.speedFeedback * 132 / 255), percent);
        const delta = step / 1000 * clock.resonanceTempo;
        assert(Math.abs(clock.resonanceTime - this.lastTime - delta * target) < 1e-9);
        assert(Math.abs(clock.resonanceMoveTime - this.lastMove - delta * Math.min(1,target)) < 1e-9);
      }
      this.lastTime = clock.resonanceTime;
      this.lastMove = clock.resonanceMoveTime;
      return ++tick < commands.length * 50;
    }
  }
});
vm.runInContext(script,clock,{timeout:5000});
console.error('PASS abertura Normal, cinco velocidades, pausa, retomada e limite mecânico');
