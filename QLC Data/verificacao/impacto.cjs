// Variação RMS por quadro do dimmer e branco efetivo (DMX), na ordem de palco.
const vm=require('node:vm');
const {script}=require('./ler-ressonancia.cjs');
const c=vm.createContext({});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],c);
for(const bpm of [0,75,100,120,150,180]){
 const metrics=[];
 for(let s=10;s<20;s++){
  let prev=[],sum=0;
  for(let k=0;k<=1000;k++){
   for(let i=0;i<24;i++){
    const row=[], q=k*.04*c.resonanceTempo/c.resonanceStates[s].period;
    c.scoreLight(row,s,i,q,k*.04*bpm/60/c.tapPhrases[s].beats+c.tapPhrases[s].offset,bpm?1:0);
    const w=i<16||i>=20?row[0]*row[4]/255:0;
    if(k)sum+=(prev[i][0]-row[0])**2+(prev[i][1]-w)**2;
    prev[i]=[row[0],w];
   }
  }
  metrics.push(+Math.sqrt(sum/24000).toFixed(2));
 }
 console.log(bpm||'Normal',metrics.join(' '));
 for(let i=1;i<metrics.length;i++) require('node:assert/strict')(metrics[i-1]>metrics[i], 'Curva invertida em '+c.resonanceStates[10+i].light.name+' a '+bpm);
}
