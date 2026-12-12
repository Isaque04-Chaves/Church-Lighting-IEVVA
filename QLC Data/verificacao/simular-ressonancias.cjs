// Exercita o script embarcado com as memórias do próprio QXW, sem conexão ao QLC+.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const project = path.join(__dirname,'../infraestrutura-iluminacao-igreja-univ1.qxw');
const {script,inputs} = JSON.parse(execFileSync('python3',['-c',`
import sys,json,xml.etree.ElementTree as E
from urllib.parse import unquote
r=E.parse(sys.argv[1])
motor=r.find('.//{*}Engine/{*}Function[@ID="960"]')
levels={}
for i in [*range(800,864),*range(2004,2036)]:
 level=r.find('.//{*}Slider[@ID="%s"]/{*}Level'%i)
 levels[level.findtext('{*}Channel')]=int(level.get('Value'))
print(json.dumps(dict(inputs=levels,script='\\n'.join(unquote(x.text or '') for x in motor.findall('{*}Command')))))
`,project]));
const ctx=vm.createContext({Engine:{getChannelValue(u,ch){assert.equal(u,2);assert(ch in inputs);return inputs[ch];}}});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],ctx);
ctx.resonancePositions={};
const allowed=new Set([4,5,6,7]);
const results=[],preview=[];
assert.equal(ctx.resonanceStates.length,10);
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
  if(index!==0)assert.equal(dark,0);
  results.push({name:preset.light.name,positions:[...used],darkFrames:dark,whitePeak:peak,changesPerFrame:Math.round(changes/2999)});
  preview.push(samples);
}
console.log(JSON.stringify(results,null,2));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(preview));

// Interrompe cada troca em três pontos, inclusive no meio da troca de óptica.
function render(index,seconds){
  return ctx.resonanceRender(index,seconds*ctx.resonanceTempo,ctx.resonanceBlankFrame(),ctx.resonancePosition);
}
let interruptions=0;
for(let a=0;a<10;a++)for(let b=0;b<10;b++){
  if(a===b)continue;
  for(const fraction of [0.13,0.5,0.91]){
    const live=ctx.resonanceMorph(render(a,6.4),render(b,6.4+3*fraction),fraction,false,true);
    const next=render((b+1)%10,6.4+3*fraction);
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
assert.equal(interruptions,270);
console.error('PASS 270 interrupções simuladas');

// O VCSlider do QLC+ trunca a conversão de 0–255 para o limite do monitor.
// As duas fases do sinal precisam identificar exatamente a mesma cena.
ctx.resonanceFeedbackLast=[];
ctx.resonanceIndicator=0;
ctx.resonanceIndicatorValue=0;
ctx.Engine.setFixture=(id,ch,value)=>{
  if(id===46 && ch===3)ctx.feedbackByte=value;
};
for(let code=0;code<=21;code++){
  for(const ms of [0,400]){
    ctx.resonanceFeedback(code,0,false,ms);
    assert.equal(Math.floor(ctx.feedbackByte*21/255),code,'Código de estado alternou no monitor');
  }
}
console.error('PASS 22 códigos nas duas fases do indicador');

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
      if (ch === 176) return 5;
      if (ch === 178) return commands[Math.floor(tick / 50)];
      return inputs[ch] || 0;
    },
    isFunctionRunning: () => false,
    getFunctionAttribute: () => 255,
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
