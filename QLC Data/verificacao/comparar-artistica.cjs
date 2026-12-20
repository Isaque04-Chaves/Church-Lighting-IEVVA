// Uso na raiz de QLC Data, com o commit de referência disponível no Git.
// A saída JSON inclui os primeiros oito segundos para os gráficos.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const vm = require('node:vm');
const {script,inputs} = require('./ler-ressonancia.cjs');
const reference = execFileSync('git',['show','26a3f7a:QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw'],
    {cwd:__dirname,maxBuffer:5e6});
const baseline = execFileSync('python3',['-c',`
import sys, xml.etree.ElementTree as E
from urllib.parse import unquote
root=E.parse(sys.stdin.buffer)
print('\\n'.join(unquote(x.text or '') for x in root.findall('.//{*}Engine/{*}Function[@ID="960"]/{*}Command')))
`],{input:reference,encoding:'utf8'});
function measure(source) {
    const c = vm.createContext({Engine:{getChannelValue(u,ch){assert.equal(u,2);return inputs[ch];}}});
    vm.runInContext(source.split('Engine.stopOnExit(false);')[0],c);
    c.resonancePositions={};
    return c.resonanceStates.map((preset,id)=>{
        let dark=0,lo=255,hi=0,sum=0,white=0;
        const wave=[];
        for(let tick=0;tick<3000;tick++){
            const rows=c.resonanceRender(id,tick*.04*c.resonanceTempo,c.resonanceBlankFrame(),c.resonancePosition);
            if(rows.slice(24).every(row=>!row[5]))dark++;
            for(const row of rows.slice(0,16))white+=row[4];
            for(const [level] of rows.slice(16,20)){
                lo=Math.min(lo,level);
                hi=Math.max(hi,level);
                sum+=level;
            }
            if(tick<200)wave.push([rows[7][4],rows[16][0],rows[20][0],rows[24][5],rows[25][5]]);
        }
        return {name:preset.light.name,dark,lo,hi,range:hi-lo,avg:Math.round(sum/12000),w:Math.round(white/48000),wave};
    });
}
const before=measure(baseline), after=measure(script);
for(const [i,row] of after.slice(0,before.length).entries()){
    assert.equal(row.name,before[i].name);
    assert.equal(row.dark,0);
    assert(row.range>0 && row.range<before[i].range);
}
console.log(JSON.stringify([before,after]));
