/* Executes the actual project scripts against a stateful Engine model. No hardware output. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const {audit:a,functions:f}=JSON.parse(fs.readFileSync(path.join(__dirname,'revisao-operacao-test-input.json'),'utf8'));
let active,attrs,parentAttrs,ticks,limit,waitHook;
function reset(){active=new Set();attrs={};parentAttrs={};ticks=0;limit=0;waitHook=null;}
const Engine={
 stopOnExit(){},
 startFunction(i){assert(f[i],`missing start ${i}`);active.add(i);return true;},
 stopFunction(i){assert(f[i],`missing stop ${i}`);active.delete(i);return true;},
 isFunctionRunning(i){return active.has(i);},
 waitTime(ms){if(waitHook){const cb=waitHook;waitHook=null;cb();}ticks++;return limit===0 || ticks<=limit;},
 getFunctionAttribute(i,k){assert(f[i]);const dict=k===1?parentAttrs:attrs;return Object.hasOwn(dict,i)?dict[i]:1;},
 setFunctionAttribute(i,k,v){assert(f[i]);assert(k===0||k===1);assert(Number.isFinite(v)&&v>=0&&v<=1,`invalid attr ${v}`);(k===1?parentAttrs:attrs)[i]=v;return true;}
};
for(const [i,fun] of Object.entries(f))if(fun.type==='Script')new Function('Engine',fun.commands);
function run(i){assert(f[i]);new Function('Engine',f[i].commands)(Engine);}
function source(fx,ch){return [...active].filter(i=>f[i].values[fx] && Object.hasOwn(f[i].values[fx],ch));}
function value(fx,ch){const ids=source(fx,ch);assert(ids.length<=1,`overlap fixture ${fx} channel ${ch}: ${ids}`);if(!ids.length)return 0;const i=ids[0];return f[i].values[fx][ch]*(ch===(a.levelmeta[i]===undefined?-1:(Number(fx)===10||Number(fx)===11||Number(fx)===22||Number(fx)===23?2:0))?(attrs[i]??1):1);}
function colors(){const out={};for(const i of active)for(const[fx,d]of Object.entries(f[i].values))for(const[ch,v]of Object.entries(d))if(!Object.hasOwn(a.levelmeta,i))out[fx+':'+ch]=v;return out;}
function motor(n){ticks=0;limit=n;run(a.engineid);limit=0;}
// Independent PARs, including when modifying an already running cult look.
reset();run(172);motor(1);let before=[value(0,0),value(0,4)];run(183);motor(1);assert.deepStrictEqual([value(0,0),value(0,4)],before);assert(value(1,0)>0);
run(180);motor(1);assert.equal(value(0,0),0);assert(value(1,0)>0);
reset();run(69);motor(1);before=[value(1,0),value(1,1),value(1,2),value(1,3),value(1,4)];run(172);motor(1);assert.deepStrictEqual([value(1,0),value(1,1),value(1,2),value(1,3),value(1,4)],before);
// Every cult selection replaces all old sources without duplicate HTP contributors.
for(const id of [64,69,74,79,84,89,94,99,69]){run(id);motor(1);for(const fx of Object.keys(a.byfx))for(let ch=0;ch<16;ch++)value(fx,ch);}
// All retained optical commands must touch only their declared fixture scope.
for(const[id,recipe]of Object.entries(a.recipes)){
 reset();run(69);motor(1);const before={};
 for(const fx of Object.keys(a.byfx))if(!recipe.fixtures.includes(Number(fx)))before[fx]=Array.from({length:16},(_,ch)=>value(fx,ch));
 run(Number(id));motor(1);
 for(const[fx,expected]of Object.entries(before))assert.deepStrictEqual(Array.from({length:16},(_,ch)=>value(fx,ch)),expected,`out of scope command ${id} fixture ${fx}`);
 for(const fx of Object.keys(a.byfx))for(let ch=0;ch<16;ch++)value(fx,ch);
}
// Each rhythm must modulate dimmer only and preserve all color/control source values.
for(const [group,label,id]of a.rhythms){
 reset();run(94);motor(1);const colorBefore=colors(),normal={...attrs};run(id);
 let seen=[];for(let n=1;n<=220;n++){motor(n);seen.push({...attrs});assert.deepStrictEqual(colors(),colorBefore);}
 const targets=group==='TODOS'?Object.keys(a.byfx):Object.keys(a.byfx).filter(fx=>group==='PAR'?Number(fx)<10:group==='COB'?[12,13,14,15].includes(Number(fx)):group==='ESTROBOS'?[16,17,18,19].includes(Number(fx)):[10,11,22,23].includes(Number(fx)));
 for(const fx of targets){const li=a.byfx[fx].level[0];const values=seen.map(s=>s[li]);assert(Math.max(...values)>normal[li]*.9,`${group} ${label} never on`);assert(Math.min(...values)<normal[li]*.1,`${group} ${label} never off`);}
 run(a.stoprhythm);motor(1);for(const fx of Object.keys(a.byfx))assert.equal(attrs[a.byfx[fx].level[0]],normal[a.byfx[fx].level[0]]);assert.deepStrictEqual(colors(),colorBefore);
}
// Scene change during an effect, sliders and Stop All.
reset();run(69);run(a.rhythms[0][2]);motor(30);run(74);motor(30);run(a.stoprhythm);motor(1);assert(value(0,0)>0);
attrs[a.markers['0']]=.5;motor(1);const base=attrs[a.basemarkers['0']];assert.equal(attrs[a.byfx['0'].level[0]],base*.5);
run(a.stopall);assert.deepStrictEqual([...active].sort((x,y)=>x-y),a.persistentcontrols);run(69);motor(1);assert(value(0,0)>0);
// Race: newer individual command wins while an older cult command is waiting.
reset();waitHook=()=>run(173);run(69);motor(1);assert.equal(value(0,1),255);assert.equal(value(0,2),0);assert(value(1,0)>0);
// Two fast individual selections must still be independent.
reset();waitHook=()=>run(183);run(172);motor(1);assert(value(0,0)>0);assert(value(1,0)>0);
// QLC slider lifecycle regression: an empty Scene ends immediately and resets its slider.
// A held Script without DMX output must remain alive instead, including after Stop All.
reset();run(69);motor(1);
for(const i of a.persistentcontrols){assert.equal(f[i].type,'Script');assert(!Object.keys(f[i].values).length);assert(f[i].commands.includes('while (Engine.waitTime(1000))'));assert(active.has(i));}
for(const group of a.groupmarkers){attrs[group]=.2;motor(1);for(const[li,fx]of Object.entries(a.levelmeta)){const gi=Number(fx)<10?0:[12,13,14,15].includes(Number(fx))?1:[16,17,18,19].includes(Number(fx))?2:3;if(a.groupmarkers[gi]===group)assert.equal(attrs[li],attrs[a.basemarkers[fx]]*.2);}attrs[group]=.8;motor(1);attrs[group]=1;}
for(const marker of Object.values(a.markers)){attrs[marker]=0;motor(1);attrs[marker]=1;motor(1);assert(active.has(marker));}
run(a.stopall);for(const i of a.persistentcontrols)assert(active.has(i));run(69);motor(1);assert(value(0,0)>0);
console.log('PASS: scripts, independent PARs, scenes, 30 color-preserving rhythms, sliders 0–100%, persistent controls, Stop All/restart and concurrent selections.');
