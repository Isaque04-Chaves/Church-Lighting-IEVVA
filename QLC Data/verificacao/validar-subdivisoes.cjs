// Testa a grade embarcada, incluindo os cruzamentos de compasso e o limite do ciclo.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {script} = require('./ler-ressonancia.cjs');
const engine = vm.createContext({});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0], engine);
const {rhythmScores, rhythmPulse, rhythmGrid, rhythmApply, engineTiming} = engine;
assert.equal(rhythmScores.length, 20);
assert.equal(rhythmPulse(4, '1/8D', 2).step, 5);
assert.equal(rhythmPulse(4.5, '1/8D', 2).level, 1);
assert.equal(rhythmPulse(1, '1/8T', 2).step, 3);
assert.equal(rhythmPulse(1, '1/16', 2).step, 4);
assert.equal(rhythmPulse(1, '1/16', 200/60).step, 2);
for (const [state, score] of rhythmScores.entries()) {
  const span = score[3] * 4;
  assert.equal(rhythmGrid(state, span - 1, 2).bar, score[3]-1);
  assert(rhythmGrid(state, span - 1, 2).fill);
  assert.equal(rhythmGrid(state, span, 2).bar, 0);
  assert.equal(rhythmGrid(state, span, 2).fill, null);
  for (let bpm = 45; bpm <= 200; bpm++) {
    for (const division of score.slice(0,3)) {
      const steps = rhythmPulse(60, division, bpm/60).step;
      assert(steps > 0 && steps * engineTiming.tickMs * engineTiming.samplesPerPulse <= 3600000/bpm);
    }
  }
  const levels = [0, 16, 20, 24].map(() => new Set());
  for (let tick = 0; tick < 200; tick++) {
    const clock = {beat:tick * 0.08, speed:2};
    const rows = Array.from({length:28}, () => [200,0,0,0,0,200]);
    rows[27][5] = 0;
    rhythmApply(rows, state, 0, clock, 1, 1);
    assert.equal(rows[27][5], 0);
    [0,16,20,24].forEach((id,i) => levels[i].add(rows[id][id < 24 ? 0 : 5]));
  }
  assert(levels.every(values => values.size > 1), engine.resonanceStates[state].light.name);
}
console.log('PASS 20 partituras, quatro famílias, frases e resolução de 45 a 200 BPM');
