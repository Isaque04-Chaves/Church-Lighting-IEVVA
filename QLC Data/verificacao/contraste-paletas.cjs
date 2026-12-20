// Distância de comandos RGB dos PARs, sem assumir resposta fotométrica.
// Aceita também o JS decodificado de uma função 960 anterior para comparação.
const {script,inputs}=require('./ler-ressonancia.cjs');
const vm=require('node:vm');
const source=process.argv[2]?require('node:fs').readFileSync(process.argv[2],'utf8'):script;
const c=vm.createContext({Engine:{getChannelValue:(u,ch)=>inputs[ch]}});
vm.runInContext(source.split('Engine.stopOnExit(false);')[0],c);
c.resonancePositions={};
const palettes=c.resonancePalettes;
const pairs=[];
for(let i=0;i<palettes.length;i++) for(let j=0;j<i;j++) pairs.push({i,j,sum:0});
let samples=0;
for(let state=0;state<c.resonanceStates.length;state++){
  for(let k=0;k<64;k++){
    const time=k*0.32*c.resonanceTempo;
    const frame=c.resonanceRender(state,time,c.resonanceBlankFrame(),c.resonancePosition);
    for(let index=0;index<16;index++){
      const colors=palettes.map(p=>c.paletteTone(p,index,frame[index],time,state));
      for(const pair of pairs){
        const a=colors[pair.i],b=colors[pair.j];
        for(let ch=0;ch<3;ch++)pair.sum+=Math.abs(a[ch]-b[ch]);
      }
      samples++;
    }
  }
}
pairs.sort((a,b)=>a.sum-b.sum);
for(const {i,j,sum} of pairs)console.log(palettes[i].nome,palettes[j].nome,(sum/(3*samples)).toFixed(2));
console.log('Média absoluta por canal',pairs.reduce((s,p)=>s+p.sum,0)/(3*samples*pairs.length));
