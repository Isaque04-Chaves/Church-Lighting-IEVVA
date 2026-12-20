// Comparação determinística com a trajetória de base, usando as memórias do QXW.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {script, inputs} = require('./ler-ressonancia.cjs');
const c = vm.createContext({Engine:{getChannelValue(u,ch) {
  assert.equal(u,2);
  assert(ch in inputs);
  return inputs[ch];
}}});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0], c);
c.resonancePositions = {};
const formation = c.resonanceFormation;
const read = (state, time, index) => {
  const row = Array(14).fill(0);
  c.resonanceRenderMove(row,state,time,index,c.resonancePosition);
  return row;
};
for (const [state,preset] of c.resonanceStates.entries()) {
  if (preset.colors) {
    // A segunda coleção tem trajetórias próprias sem a janela de oito ondas.
    for(let m=0;m<4;m++) {
      const points = new Set();
      const first = read(state,0,m);
      for(let tick=0;tick<1200;tick++){
        const row = read(state,tick*.05,m);
        assert.deepEqual(row.slice(6),first.slice(6));
        points.add(row.slice(0,4).join());
      }
      assert(points.size>40,preset.light.name+' MOVE '+m);
    }
    continue;
  }
  let changed = 0, original = 0;
  for (let m=0;m<4;m++) {
    const optics = new Set();
    let prev;
    // Inclui as pausas do par central e mais de três viagens de ida e volta.
    for (let tick=0;tick<12000;tick++) {
      const t = tick * .05;
      const r = read(state,t,m);
      c.resonanceFormation = () => null;
      const base = read(state,t,m);
      c.resonanceFormation = formation;
      assert.deepEqual(r.slice(4),base.slice(4));
      const phase = t / preset.wave % 8;
      if (phase <= 2) {
        assert.deepEqual(r,base);
        original++;
      } else if (r[5] === 255 && r.slice(0,4).some((v,i)=>v!==base[i])) changed++;
      if (prev && [7,8,9,10,11].some(i=>r[i]!==prev[i])) {
        assert.equal(prev[5]+r[5],0,'Troca óptica com feixe aberto');
      }
      if (r[5]===255) optics.add(r.slice(8,12).join());
      prev = r;
    }
    if (preset.alternate !== undefined) {
      // Confere os papéis, inclusive quando o par interno segura o foco frontal.
      const stagger = preset.light === c.voltage ? [0,.28,.53,.81][m] : m===1||m===2 ? .5 : 0;
      for(const visit of [3,5]){
        let time = (visit + stagger) * preset.route;
        if (preset.light===c.supernova && (m===1||m===2)) {
          time += (visit===3 ? 2 : 4) * preset.route;
        }
        const row=read(state,time,m);
        assert.equal(row[5],255);
        const pattern=(m===0||m===3)===(visit===3);
        assert.deepEqual(row.slice(8,12),pattern?[48,128,127,0]:[0,64,127,64]);
      }
      assert(optics.has('48,128,127,0'));
      assert(optics.has('0,64,127,64'));
    } else assert.equal(optics.size,1);
  }
  assert(original && changed, preset.light.name);
  console.log('PASS',preset.light.name,changed,'amostras de variação visível');
}

// Prova as trocas já na segunda visita, com os novos prismas em uso.
const scenes = c.resonanceStates.map((p,i)=>c.resonanceRender(i,
  p.route ? 3.1*p.route : 4.2*p.wave,c.resonanceBlankFrame(),c.resonancePosition));
assert(scenes.some(frame=>frame.slice(24).some(row=>row[9]===64)));
let total = 0;
for (const [i,start] of scenes.entries()) for (const [j,end] of scenes.entries()) {
  if (i===j) continue;
  const next=scenes[(j+1)%scenes.length];
  const interrupted=c.resonanceMorph(start,end,.43,false,true);
  assert.deepEqual(c.resonanceMorph(interrupted,next,0,false,true),interrupted);
  for (const [a,b] of [[start,end],[interrupted,next]]) {
    const mid=c.resonanceMorph(a,b,.5,false,true);
    for (const row of mid.slice(24)) {
      assert.equal(row[5],0);
      assert([0,64,128].includes(row[9]));
    }
    assert.deepEqual(c.resonanceMorph(a,b,1,false,true),b);
  }
  total++;
}
assert.equal(total,380);
console.log('PASS 380 trocas e 380 redirecionamentos durante as variações');
