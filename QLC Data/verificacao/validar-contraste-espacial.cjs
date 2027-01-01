// Dispersão de RGB normalizado nos 120 pares de PARs. Não representa lux.
// O arquivo opcional é a função 960 decodificada de uma versão anterior.
const assert = require('node:assert/strict');
const {script,inputs} = require('./ler-ressonancia.cjs');
const source = process.argv[2] ? require('node:fs').readFileSync(process.argv[2],'utf8') : script;
const model = Function('Engine',source.split('Engine.stopOnExit(false);')[0]+`
  resonancePositions={};
  return {states:resonanceStates,palettes:resonancePalettes,clock:paletteClock,
    render(s,ms) {
      const time=ms*.001*resonanceTempo;
      const frame=resonanceRender(s,time,resonanceBlankFrame(),resonancePosition);
      return clock=>paletteApply(clock,resonanceCopy(frame),ms,time,s);
    }};
`)({getChannelValue:(u,ch)=>inputs[ch]});

function spread(frame) {
  const colors=frame.slice(0,16).map(([,r,g,b])=>{
    const sum=r+g+b || 1;
    return [r/sum,g/sum,b/sum];
  });
  let distance=0;
  for(let i=1;i<16;i++) for(let j=0;j<i;j++)
    for(let k=0;k<3;k++) distance+=Math.abs(colors[i][k]-colors[j][k]);
  return distance*50/120;
}

console.log('Original',model.palettes.map(p=>p.nome).join(' '));
let native=0, recolored=0;
for(let s=10;s<20;s++) {
  const clocks=Array.from({length:9},(_,id)=>Object.assign(model.clock(),{id}));
  const sums=clocks.map(()=>0);
  for(let ms=5000;ms<65000;ms+=250) {
    const render=model.render(s,ms);
    clocks.forEach((clock,i)=>{ sums[i]+=spread(render(clock))/240; });
  }
  const name=model.states[s].light.name;
  console.log(name,sums.map(v=>v.toFixed(2)).join(' '));
  native+=sums[0]/10;
  for(const [i,value] of sums.slice(1).entries()) {
    recolored+=value/80;
    // Impedir que uma combinação volte a perder metade do desenho da onda.
    if(!process.argv[2]) assert(value>=.60*sums[0],name+' / '+model.palettes[i].nome);
  }
}
console.log('Médias · Original',native.toFixed(2),'· alternativas',recolored.toFixed(2));
