// Amostra a saída retida entre ticks. Nenhuma conexão com o universo físico.
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {script, inputs} = require('./ler-ressonancia.cjs');
const engine = vm.createContext({Engine:{getChannelValue:(u,ch)=>inputs[ch]}});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],engine);
engine.resonancePositions = {};
const point = (row,i) => row[i]*256+row[i+1];
const trajectory = [];
const start = process.cpuUsage();
for(let state=0; state<20; state++){
  for(let move=0; move<4; move++){
    const samples=[];
    for(let tick=0; tick<=750; tick++){
      const row=[];
      engine.resonanceRenderMove(row,state,tick*.04*engine.resonanceTempo,move,engine.resonancePosition);
      samples.push([point(row,0),point(row,2)]);
    }
    trajectory.push(samples);
  }
}
const cpu = process.cpuUsage(start);
console.log('CPU 60080 posições (ms)',(cpu.user+cpu.system)/1000);
const router = require('node:child_process').execFileSync('python3',['-c',`
from urllib.parse import unquote
import xml.etree.ElementTree as E,sys
print('\\n'.join(unquote(x.text or '') for x in E.parse(sys.argv[1]).findall('.//{*}Function[@ID="643"]/{*}Command')))
`,require('path').join(__dirname,'../infraestrutura-iluminacao-igreja-univ1.qxw')],{encoding:'utf8'});
const cadence = router.includes('var current = inputPositions();if(positionFade||choreography)movementTick();') ? 40 : 80;
const code=router.slice(router.indexOf('function interpolatePosition'),router.indexOf('function positionTick'));
let value;
const interpolate=vm.runInNewContext(code+';interpolatePosition',{writePosition:(m,p)=>value=p,pair:Math.round});
const from=Array(4).fill([130,0,17,0]), to=Array(4).fill([210,0,127,0]);
for(const hz of [25,30,35,40]){
  function stats(paths){
    let peak=0, acceleration=0, repeated=0, count=0;
    for(const samples of paths){
      let velocity=0;
      for(let i=1;i<samples.length;i++){
        const next=(samples[i]-samples[i-1])*hz;
        peak=Math.max(peak,Math.abs(next));
        acceleration+=(next-velocity)**2;
        if(!next)repeated++;
        count++;
        velocity=next;
      }
    }
    return [Math.round(peak),Math.round(Math.sqrt(acceleration/count)*hz),+(100*repeated/count).toFixed(1)];
  }
  const focus=Array.from({length:hz+1},(_,i)=>{
    interpolate(from,to,Math.floor(i*1000/hz/cadence)*cadence/700,true);
    return value;
  });
  assert.equal(focus.at(-1),53760);
  const first = focus.findIndex(v=>v!==focus[0]);
  console.log('Primeiro deslocamento amostrado (ms)',1000*first/hz);
  const axes=trajectory.flatMap(samples=>[0,1].map(axis=>Array.from({length:30*hz+1},(_,i)=>samples[Math.floor(i*25/hz)][axis])));
  console.log(hz,'Hz | pico, aceleração RMS, % retidos | foco',stats([focus]),'ressonâncias',stats(axes));
}

// Mesmo destino móvel, inclusive quando a óptica troca no meio do fade.
for (let a=0;a<20;a++) for(let b=0;b<20;b++) {
  if(a===b) continue;
  const render=(mode,t)=>engine.resonanceRender(mode,t,engine.resonanceBlankFrame(),engine.resonancePosition);
  const from=render(a,12);
  const windows=engine.resonanceTravelWindows({from},render(b,12),b);
  for(const t of [0,.1,.22,.39,.5,.67,.8,1]){
    const target=render(b,12+t*15);
    const mixed=engine.resonanceMorph(from,target,t,false,true,windows);
    if(t===0) assert.deepEqual(mixed,from);
    if(t===1) assert.deepEqual(mixed,target);
    const next=render((b+1)%20,27);
    const redirected=engine.resonanceTravelWindows({from:mixed},next,(b+1)%20);
    assert.deepEqual(engine.resonanceMorph(mixed,next,0,false,true,redirected),mixed);
    for(let m=24;m<28;m++) for(const axis of [0,2]){
      const x=point(from[m],axis), y=point(target[m],axis);
      const v=point(mixed[m],axis);
      assert(v>=Math.min(x,y)&&v<=Math.max(x,y));
    }
  }
}
console.log('PASS 380 transições adaptativas, 3040 retomadas');
if(process.argv[2]){
  const baseline=require('node:fs').readFileSync(process.argv[2],'utf8');
  function replay(source){
    let now=0, tick=0;
    const frames=[], attrs={2:0,3:0,4:0,5:0,6:0};
    const ctx=vm.createContext({Date:{now:()=>now},Engine:{
      stopOnExit(){},setFixture(){},isFunctionRunning(){return false;},
      getChannelValue:(u,ch)=>u===2?inputs[ch]||0:0,
      getFunctionAttribute:(id,k)=>id===982?attrs[k]:id===992?0:255,
      setFunctionAttribute(id,k,value){if(id===982)attrs[k]=value;},
      waitTime(ms){
        if (source===script && tick===79) {
          assert(Math.abs(ctx.resonanceWaveTime-ctx.resonanceMoveTime-.14*ctx.resonanceTempo)<1e-8);
        }
        frames.push(ctx.resonanceComposed.map((r,i)=>i<24?r:r.slice(4)));
        tick++;
        now+=tick%79===0?240:tick%31===0?80:ms;
        if(tick%100===1) attrs[3]=1+Math.floor(tick/100)%10;
        if(tick===1015)attrs[3]=16;
        return tick<1100;
      }
    }});
    vm.runInContext(source,ctx);
    return JSON.stringify(frames);
  }
  assert(replay(script)===replay(baseline));
  console.log('PASS 1100 quadros com atrasos, dez estados e devolução. Demais canais idênticos.');
}
