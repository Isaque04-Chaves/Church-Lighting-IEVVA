// Compara o motor embarcado com a mesma coreografia sem defasagem nem sustentação.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {script,inputs} = require('./ler-ressonancia.cjs');
const c = vm.createContext({Engine:{getChannelValue(u,ch){assert.equal(u,2);return inputs[ch];}}});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0],c);
c.resonancePositions = {};
const original = {cob:[0,0,0,0],panel:[0,0,0,0],base:0,depth:1};
assert.equal(c.resonanceLayers.length,c.resonanceStates.length);
for (const [id,state] of c.resonanceStates.entries()) {
  const layer = c.resonanceLayers[id];
  for (const offsets of [layer.cob,layer.panel]) {
    assert.equal(offsets.length,4);
    assert(offsets.every(x=>x>=0 && x<=.18));
  }
  for (const blend of [0,"entrada",1]) {
    const ranges = [[],[]];
    const changed = new Set();
    for (let k=0;k<240;k++) {
      const time = state.period*k/120;
      const tap = {beat:k*c.tapPhrases[id].beats/120,blend:blend==="entrada" ? Math.min(1,time/c.resonanceTempo/0.7) : blend};
      const render = () => c.resonanceRender(id,time,c.resonanceBlankFrame(),c.resonancePosition,time,tap);
      c.resonanceLayers[id] = original;
      const before = render();
      c.resonanceLayers[id] = layer;
      const after = render();
      assert.deepEqual(after.slice(0,16),before.slice(0,16));
      assert.deepEqual(after.slice(24),before.slice(24));
      for (let i=16;i<24;i++) {
        const row = after[i];
        if (i<20) {
          ranges[0].push(before[i][0]);
          ranges[1].push(row[0]);
          assert.equal(row[1],row[2]);
          assert.equal(row[3],row[4]);
          assert(Math.abs(row[1]+row[3]-200)<=1);
        } else if (row[0]!==before[i][0]) changed.add(i);
        assert(row[0]>0 && row.slice(5).every(v=>v===0));
      }
    }
    const span = r=>Math.max(...r)-Math.min(...r);
    assert(span(ranges[1])>0 && span(ranges[1])<span(ranges[0]),state.light.name);
    assert(changed.size>=2,state.light.name+" Tap "+blend);
    if (!blend) console.log(state.light.name, 'variação CH1 dos COBs',span(ranges[0]),'→',span(ranges[1]));
  }
}
// Tidal em oposição exata. A média das duas cristas complementares é
// constante só no meio da troca de relógio. Nenhum painel deve apagar.
const tidal = c.resonanceStates.findIndex(s=>s.light===c.tidal);
for (const blend of [0,.5,1]) {
  const levels = new Set();
  for(let k=0;k<120;k++) {
    const time = c.resonanceStates[tidal].period*k/120;
    const tap = {beat:4*k/120,blend};
    const row = c.resonanceRender(tidal,time,c.resonanceBlankFrame(),c.resonancePosition,time,tap)[20];
    assert(row[0]>0);
    levels.add(row[0]);
  }
  assert(blend===.5 ? levels.size===1 : levels.size>20);
}
