// Executa o código realmente embarcado sem saída DMX ou servidor.
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {script} = require('./ler-ressonancia.cjs');
const writes = [];
let clock = 0;
const ctx = vm.createContext({
    Date:{now:()=>clock+2},
    Engine:{setFixture:(...args)=>writes.push(args)}
});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],ctx);
ctx.report = ctx.performanceWindow(0,0);
function tick(ms, unstable=false, blackout=false) {
    clock += ms;
    ctx.recordPerformance(clock,ms,unstable,blackout);
}
function check(values) {
    assert.deepEqual(writes.splice(0),values.map((value,index)=>[42,6+index,value]));
}
for(let n=1;n<=24;n++) tick(40);
check([]);
tick(40);
check([25,40,2,0,0,1]);
tick(1400,true,true);
check([1,255,2,1,1,130]);
clock -= 500;
tick(0);
for(let n=1;n<=25;n++) tick(40);
check([26,40,2,0,0,3]);
for(let n=4;n<=128;n++) {
    tick(1000);
    check([1,255,2,1,0,n===128?1:n]);
}
console.log('PASS telemetria interna, atraso, blackout, relógio e renovação da sequência');
