/* Verifica a corrida entre reset HTP e leitura do motor sem aparelhos. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../ressonancia/motor.js'),'utf8').split('Engine.stopOnExit(false);')[0];
let samples=[],reads=0;
const context={resonanceFixtures:[[0,0,10]],Engine:{getChannelValue:()=>{const row=samples[Math.min(Math.floor(reads/10),samples.length-1)];return row[reads++%10];}}};
vm.createContext(context);vm.runInContext(code,context);
const stable=[255,140,0,80,0,0,0,0,0,0],zero=stable.map(()=>0),changed=[180,30,120,40,0,0,0,0,0,0];
function read(frames){samples=frames;reads=0;return JSON.parse(JSON.stringify(context.resonanceReadBase()));}
assert.deepEqual(read([stable,stable]),[stable]);
assert.deepEqual(read([zero,stable,stable]),[stable],'Zero transitório não deve chegar à saída');
assert.deepEqual(read([zero,changed,zero,changed]),[stable],'Leitura instável deve preservar quadro anterior');
assert.deepEqual(read([changed,changed]),[changed],'Mudança estável deve passar sem filtro de intensidade');
assert.deepEqual(read([zero,zero]),[changed],'Zero de um único tick não pode apagar');
assert.deepEqual(read([changed,changed]),[changed],'Recuperação deve cancelar o zero pendente');
assert.deepEqual(read([zero,zero]),[changed]);
assert.deepEqual(read([zero,zero]),[zero],'Apagamento confirmado no segundo tick não pode ficar retido');
console.log('PASS leitura estável, zero transitório, instabilidade, mudança e apagamento');
