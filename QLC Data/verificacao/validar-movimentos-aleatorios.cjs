/* Simulação determinística do roteador real embarcado. Sem rede e sem saída física. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),cp=require('child_process'),path=require('path');
const base=path.resolve(__dirname,'..'),project=path.join(base,'infraestrutura-iluminacao-igreja-univ1.qxw');
const data=JSON.parse(cp.execFileSync('python3',['-c',`from lxml import etree as E
from urllib.parse import unquote
import json,sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]};f=r.find('.//q:Function[@ID="643"]',n);levels=[]
for s in r.findall('.//q:VirtualConsole//q:Slider',n):
 for c in s.findall('q:Level/q:Channel',n):levels.append([int(c.get('Fixture')),int(c.text),int(s.find('q:Level',n).get('Value'))])
fixtures={int(x.findtext('q:ID',namespaces=n)):[int(x.findtext('q:Universe',namespaces=n)),int(x.findtext('q:Address',namespaces=n))]for x in r.findall('q:Engine/q:Fixture',n)}
print(json.dumps({'code':'\\n'.join(unquote(c.text or '')for c in f.findall('q:Command',n)),'levels':levels,'fixtures':fixtures}))`,project],{encoding:'utf8'}));
let now=0,random=0,starts=0;const channels=new Map(),running=new Set(),writes=[];
const key=(u,c)=>`${u}:${c}`,set=(f,c,v)=>{const [u,a]=data.fixtures[f];channels.set(key(u,a+c),v);writes.push([f,c,v]);};
for(const [f,c,v]of data.levels)set(f,c,v);
const math=Object.create(Math);math.random=()=>random;
const attributes = new Map();
const context=vm.createContext({Math:math,Date:{now:()=>now},Engine:{stopOnExit(){},waitTime:()=>true,startFunction:id=>{running.add(id);starts++;},stopFunction:id=>running.delete(id),isFunctionRunning:id=>running.has(id),getChannelValue:(u,c)=>channels.get(key(u,c))||0,setFixture:(f,c,v)=>set(f,c,v),
 getFunctionAttribute:(id,attr)=>attributes.get(key(id,attr))||0,
 setFunctionAttribute:(id,attr,value)=>attributes.set(key(id,attr),value)
}});
assert.equal((data.code.match(/while \(true\) \{/g)||[]).length,1);vm.runInContext(data.code.replace('while (true) {','function unusedMainLoop() {').replace(/if \(!Engine.waitTime\((\d+)\)\) return;/g, 'if (!Engine.waitTime($1)) throw new Error("bootstrap");'),context);
const run=s=>vm.runInContext(s,context),checks=[];
const moveFixtures=run('fixtures.slice()');
const value=(fixture,channel)=>{const [universe,address]=data.fixtures[fixture];return channels.get(key(universe,address+channel));};
const coords=()=>moveFixtures.map(f=>[0,1,2,3].map(c=>value(f,c)||0));
for(const f of moveFixtures){assert.equal(value(f,5),0);assert.equal(value(f,11),64);}checks.push('Abertura apagada com Uniforme64 nos quatro MOVEs');
const endpoint=[];
for(let scene=0;scene<11;scene++){
 run(`selectPosition(${scene});`);assert.equal(run('positionFade.duration'),700);const from=coords();now+=350;run('movementTick()');const middle=coords();now+=350;run('movementTick()');endpoint.push(coords());assert.equal(run('positionFade'),null);assert.equal(run('positionMode'),scene===10?12:scene+1);if(JSON.stringify(from)!==JSON.stringify(endpoint.at(-1)))assert.notDeepEqual(middle,from);
}for(let m=0;m<4;m++){const pan=channels.get(key(2,212+m*2)),tilt=channels.get(key(2,213+m*2));assert.equal(endpoint[10][m][0]*256+endpoint[10][m][1],Math.round(53760-pan*20480/100));assert.equal(endpoint[10][m][2]*256+endpoint[10][m][3],Math.round(4352+tilt*28160/100));}checks.push('Onze memórias lidas; fades de700ms; Corredor usa seus oito valores persistentes');
const available=new Set();for(let bucket=0;bucket<11;bucket++){running.add(890);run('positionMode=0;randomStart();');random=(bucket+.2)/11;run('movementTick()');available.add(run('randomMotion.last'));}assert.deepEqual([...available].sort((a,b)=>a-b),Array.from({length:11},(_,i)=>i));checks.push('Sorteio inclui todos os onze destinos, inclusive Corredor Central');
for(let last=0;last<11;last++)for(let bucket=0;bucket<10;bucket++){running.add(890);run(`positionFade=null;randomMotion={last:${last},nextAt:0};`);random=(bucket+.2)/10;run('movementTick()');assert.notEqual(run('randomMotion.last'),last);}checks.push('Sem repetição imediata em110 combinações determinísticas');
running.add(890);run('positionMode=0;randomStart()');random=.02;run('movementTick()');const first=run('randomMotion.last');assert.equal(run('positionFade.duration'),438);now+=437;run('movementTick()');assert.notEqual(run('positionFade'),null);now++;run('movementTick()');assert.equal(run('positionFade'),null);const held=coords();now+=624;run('movementTick()');assert.deepEqual(coords(),held);assert.equal(run('randomMotion.last'),first);now++;random=.7;run('movementTick()');assert.notEqual(run('randomMotion.last'),first);checks.push('Transição aleatória438ms e pausa completa625ms após chegada; ciclo cerca de60% mais rápido');
run('positionDispatch(3)');assert.equal(run('randomMotion'),null);assert(!running.has(890));assert.equal(run('positionFade'),null);checks.push('Controle manual cancela aleatório e transição em andamento');
// Dois comandos no mesmo intervalo. O último prevalece sem aguardar outro ciclo.
attributes.set(key(1100,6),12);
attributes.set(key(1100,6),64+13);
run('positionTick()');
assert.equal(run('positionMode'),4);
now+=700;
run('movementTick()');
assert.deepEqual(coords(),endpoint[3]);
for(const command of [10,17,12,3,0]){
 set(41,8,command);set(41,9,command+1);
 run('positionTick();positionTick()');
 assert.equal(run('positionFade'),null);
 assert.equal(run('positionMode'),4);
}
attributes.set(key(1100,6),13);
run('positionTick()');
assert.equal(run('positionFade.duration'),700);
attributes.set(key(1100,6),0);
attributes.set(key(992,2),21);
run('operationButtons();positionTick()');
assert.equal(run('positionFade'),null);
assert.equal(run('positionMode'),0);
checks.push('Púlpito prevalece sobre Músicos, ignora o canal antigo, aceita repetição e cede ao apagamento');
const selections=JSON.parse(fs.readFileSync(path.join(base,'operacao/selecoes.json'),'utf8'));
const expectedChoices=[0,0,0,0,8,8,8,8,1];
for(const [fn,updates] of Object.entries(selections.updates)){
 for(const [idx,val] of Object.entries(updates)){
  const [bank,attr]=selections.signals[idx];
  attributes.set(key(bank,attr),val);
  expectedChoices[idx]=val;
 }
 for(const stale of [0,64,1,70]){
  for(let g=0;g<8;g++)set(44,g,stale);
  run('selectionTick();updateStrobeWhite()');
  for(let g=0;g<9;g++){
   assert.equal(run('selectionValues['+g+']'),expectedChoices[g],fn);
   assert.equal(Math.round(value(45,g)*16/255),expectedChoices[g],fn);
  }
 }
}
checks.push('As nove famílias mantêm o estado dos 67 comandos, inclusive zero, com pedidos antigos no Loopback');
// O indicador permanece Branco enquanto o fader pode dosar o nível livremente.
const syncWhite=()=>run('selectionTick();updateStrobeWhite()');
attributes.set(key(...selections.signals[0]),0);
attributes.set(key(...selections.signals[3]),0);syncWhite();
attributes.set(key(...selections.signals[3]),1);syncWhite();
assert.equal(attributes.get(key(898,0)),1);
running.add(898);
attributes.set(key(898,0),0.4);syncWhite();
assert.equal(attributes.get(key(898,0)),0.4);
attributes.set(key(...selections.signals[3]),65);syncWhite();
assert.equal(attributes.get(key(898,0)),1);
attributes.set(key(...selections.signals[3]),0);
attributes.set(key(...selections.signals[0]),1);syncWhite();
assert(!running.has(898));
checks.push('O fader branco aceita ajuste, nova pressão em Branco e apagamento por uma cena de Culto');
for (const edge of [1, 6, 2, 4, 3, 5, 1]) {
 attributes.set(key(982,1),edge);
 for (const stale of [70, 65, 0, 4]) {
  set(44,8,stale);run('selectionTick()');assert.equal(run('selectionValues[8]'),edge);
 }
}
checks.push('Indicador de borda acompanha o último pedido mesmo com valores transitórios no Loopback');
run('operationSyncPower(true)');const count=starts;run('operationSyncPower(true)');assert.equal(starts,count);checks.push('Sincronizadores já ativos não são reiniciados');
for (let i=0;i<4;i++){
 running.add(1040+i);
 running.add(1040+(i+1)%4);
 run('positionDispatch('+(30+i)+')');
 assert.equal(run('choreography.id'),1040+i);
 assert(!running.has(1040+(i+1)%4));
 now+=1550;run('movementTick()');
 assert.deepEqual(coords(),endpoint[i===3?4:7]);
 const paths=moveFixtures.map(()=>new Set());
 for (let tick=0;tick<220;tick++){
  now+=50;run('movementTick()');
  coords().forEach(([p,pf,t,tf],m)=>{
   const x=p*256+pf,y=t*256+tf;
   assert(x>=33280&&x<=53760&&y>=4352&&y<=32512);
   paths[m].add(x);
  });
 }
 assert(paths.every(path=>path.size>40));
 running.delete(1040+i);
 const last=coords();
 run('movementTick()');now+=1000;run('movementTick()');
 assert.deepEqual(coords(),last);assert.equal(run('choreography'),null);
}
checks.push('Quatro trajetórias, memórias de partida, limites, troca rápida e parada sem retorno');
// O QLC+ lê preGM enquanto o Universo 3 ainda está misturando os canais HTP.
// Simule dois quadros iguais com ausência parcial ou total da memória Ministro.
const engine = context.Engine;
const originalRead = engine.getChannelValue, originalWait = engine.waitTime;
for (const missing of [[47], [48, 50, 52], [47,48,49,50,51,52,53,54]]) {
 let sample = 0;
 engine.waitTime = () => { sample++; return true; };
 engine.getChannelValue = (u,c) => u===2 && missing.includes(c) && sample<2 ? 0 : originalRead(u,c);
 run('selectPosition(0)');
 assert(run('positionFade'), 'O foco deve se recuperar sem outro toque');
 now+=700; run('movementTick()');
 assert.deepEqual(coords(),endpoint[0],'Zero transitório mandou um MOVE ao extremo');
}
engine.waitTime = originalWait;
engine.getChannelValue = originalRead;
run('selectPosition(6)');
now+=700; run('movementTick()');
assert.deepEqual(coords(),endpoint[6]);
for (const p of coords()) assert.equal(p[2]*256+p[3],4352,'O zero real de Tilt foi descartado');
engine.waitTime = () => { attributes.set(key(1100,6), 13); return true; };
attributes.set(key(1100,6),10);
run('positionTick()');
assert.equal(run('positionFade'),null,'O pedido antigo começou durante a troca');
engine.waitTime = originalWait;
run('positionTick()');
now+=700;run('movementTick()');
assert.deepEqual(coords(),endpoint[3]);
checks.push('Ministro resiste a dois zeros HTP, Teto conserva Tilt zero e o novo foco cancela a leitura anterior');
// A página dos pads está oculta. O retorno pode chegar só na troca de página.
const feedPad = (pad, bytes) => bytes.forEach((v,i)=>channels.set(key(3,pad*4+i),v));
const padWrites = () => writes.filter(([f,c])=>f===38&&c<16).length;
run('previous=inputPositions();pendingPadSync=true');
const beforeSync = padWrites();
run('readPositionPads()');
assert.equal(padWrites()-beforeSync,32);
const pulse = run('padSent[0].map(padPulse)');
for(let i=0;i<4;i++){ now+=80;run('readPositionPads()'); }
assert.equal(padWrites()-beforeSync,32,'O roteador reenviou o mesmo destino a cada volta');
run('selectPosition(0)');
feedPad(0,pulse);
now+=80;run('readPositionPads()');
assert.equal(run('positionMode'),1,'O pulso de Púlpito cancelou Ministro');
now+=700;run('movementTick();readPositionPads()');
assert.deepEqual(coords(),endpoint[0]);
feedPad(0,run('priorPadSent[0]'));
now+=80;run('readPositionPads()');
assert.deepEqual(coords(),endpoint[0],'Retorno atrasado alterou os eixos');
feedPad(0,[63,192,191,64]);
now+=80;run('readPositionPads()');
assert.equal(run('positionMode'),0,'Um toque manual deve assumir o controle com retorno pendente');
assert.deepEqual(coords()[0],[190,0,99,128]);
assert.deepEqual(coords().slice(1),endpoint[0].slice(1));
checks.push('O retorno atrasado não cancela o foco e uma intervenção manual assume apenas o pad tocado');
const report={success:true,physicalOutput:false,kind:'simulation',checks};const out=process.argv[2];if(out)fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
