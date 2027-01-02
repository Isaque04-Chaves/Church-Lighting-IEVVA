// Dispersão espacial em RGB DMX. Não mede a cromaticidade das luminárias.
const {script,inputs}=require('./ler-ressonancia.cjs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=process.argv[2]?require('fs').readFileSync(process.argv[2],'utf8'):script;
const c=vm.createContext({Engine:{getChannelValue:(u,i)=>inputs[i]}});
vm.runInContext(source.split('Engine.stopOnExit(false);')[0],c);
c.resonancePositions={};
const render=(mode,time)=>c.resonanceRender(mode,time,c.resonanceBlankFrame(),c.resonancePosition);
for(let mode=0;mode<c.resonanceStates.length;mode++){
  let native=0, palettes=0;
  for(let k=0;k<90;k++){
    const time=k*.71;
    const frame=render(mode,time);
    for(let id=0;id<=8;id++){
      const rows=c.paletteApply({id,wheels:[]},c.resonanceCopy(frame),0,time,mode);
      let variance=0;
      for(let ch=1;ch<=3;ch++){
        let sum=0,squares=0;
        for(let i=0;i<16;i++){
          const value=rows[i][ch];
          sum+=value;
          squares+=value*value;
        }
        variance+=squares/16-(sum/16)**2;
      }
      if(id) palettes+=Math.sqrt(variance)/720;
      else native+=Math.sqrt(variance)/90;
    }
  }
  console.log(c.resonanceStates[mode].light.name,native.toFixed(1),palettes.toFixed(1));
}
if(!process.argv[2]){
  let min=Infinity;
  for(let a=0;a<20;a++)for(let b=0;b<20;b++){
    if(a===b)continue;
    const from=render(a,17), length=c.stageTravelMs(false,b);
    const fade=c.stageTransition(a,b,from,0,0,true);
    assert.equal(fade.length,length);
    assert.equal(fade.passage.length,24);
    assert(fade.passage.every(v=>Math.abs(v)<1));
    for(let ms=0;ms<length;ms+=40){
      const target=render(b,17+ms*.001*c.resonanceTempo);
      const mixed=c.stageBlend(fade,target,b,ms,ms/length);
      if(ms===0)assert.deepEqual(mixed,from);
      if(ms===40)min=Math.min(min,...[mixed.slice(0,24).reduce((v,r,i)=>Math.max(v,...r.map((x,j)=>Math.abs(x-from[i][j]))),0)]);
      if(ms>=c.stageFadeMs[b])assert.deepEqual(mixed.slice(0,24),target.slice(0,24));
      if(ms/length>=.22 && ms/length<=.82)assert(mixed.slice(24).every(r=>!r[5]));
      assert(mixed.slice(0,24).every(r=>r[0]>0));
    }
  }
  assert(min>0);
  console.log('380 trocas com resposta no primeiro tick de 40 ms. Menor variação máxima DMX',min);
}
