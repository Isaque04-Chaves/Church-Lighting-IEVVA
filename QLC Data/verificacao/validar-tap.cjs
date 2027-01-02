// Exercita a função 960 extraída do QXW em um relógio determinístico, sem QLC+.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {script, inputs, commands} = require('./ler-ressonancia.cjs');

const epoch = 2 ** 40 + 65500; // O primeiro intervalo atravessa o rollover de 16 bits.
let stamp = 0;
const ctx = vm.createContext({
  Engine: {
    getChannelValue(universe, channel) {
      assert.equal(universe, 2);
      assert(channel in inputs);
      return inputs[channel];
    },
    getFunctionAttribute(id, attribute) {
      assert.equal(id, 982);
      assert.equal(attribute, 6);
      return stamp / 256;
    }
  }
});
vm.runInContext(script.split('Engine.stopOnExit(false);')[0], ctx);
ctx.resonancePositions = {};
assert.deepEqual([...ctx.speedLevels], [100, 0, 40, 70, 100, 130]);

function run(taps, end, clock = ctx.tapClock()) {
  let n = 0, t = 0, command = 0;
  while (t <= end) {
    if (n < taps.length && taps[n] <= t) {
      stamp = (epoch + taps[n++]) % 65536;
      command = command === 6 ? 7 : 6;
    }
    const old = clock.beat, committed = clock.period;
    ctx.tapUpdate(clock, command, epoch + t, 0.04);
    if (committed) {
      assert(clock.beat > old, 'Não recua nem congela a fase');
      assert(clock.beat - old <= 0.181, 'Sem salto de fase');
    }
    assert(clock.times.length <= 8);
    assert(clock.blend >= 0 && clock.blend <= 1);
    t += 40;
  }
  assert.equal(n, taps.length);
  return clock;
}

const reading = clock => clock.period ? Math.round(60000 / clock.period) : 0;
const series = (bpm, count) => Array.from({length: count}, (_, i) => Math.round(i * 60000 / bpm));
for (let bpm = 45; bpm <= 200; bpm++) {
  const taps = series(bpm, 20);
  const end = 40000;
  const clock = run(taps, end);
  assert.equal(reading(clock), bpm);
  assert.equal(clock.count, 4);
  assert.equal(clock.blend, 1);
  assert(Math.abs(clock.beat - end * bpm / 60000) < 0.04, 'Desvio de fase ' + bpm);
  for (const [tolerance, ...errors] of [
    [1, 8, -9, 7, 2, -7, 4, -5, 6],
    [2, 20, -20, 17, -13, 13, -15, 15, -15],
    [2, 35, -34, 31, -35, 28, -25, 35, -30],
    [2, -35, 35, -35, 35, -35, 35, -35, 35],
    [2, 18, 24, -30, 32, 6, 8, -19, 13]
  ]) {
    const irregular = taps.slice(0, 8).map((time, i) => time + errors[i] + 40);
    const result = run(irregular, 12000);
    assert.equal(result.count, 4, 'Confirmar toques em ' + bpm);
    assert(Math.abs(reading(result) - bpm) <= tolerance, 'Toques imprecisos ' + bpm);
  }
}
assert.equal(run([0], 1000).count, 1);
assert.equal(run([0], 2000).count, 0);
assert.equal(run([0, 500], 2500).count, 2);
assert.equal(run([0, 500, 4000], 6200).count, 2);
assert.equal(reading(run([0, 1600], 2000)), 0);
assert.equal(reading(run([0, 90, 250], 1000)), 0);
for (const samples of [
  [0, 500, 1000, 1300, 1500, 2000], // extra
  [0, 500, 1000, 2000, 2500, 3000], // faltou um
  [0, 500, 1000, 1500, 1590, 2000], // duplo
  [0, 500, 1000, 1500, 2600],       // isolado
  [0, 500, 1000, 20000, 20500]     // retomada após pausa
]) {
  const clock = run(samples, 25000);
  assert.equal(reading(clock), 120);
  assert(Math.abs(clock.beat - 50) < 0.001);
}
assert.equal(reading(run([0,500,1000,1400,1800,2200], 5000)), 150);
assert.equal(reading(run([0,500,1000,1900,2800,3700], 5000)), 67);
const resumed = run([0,500,1000,7850,8250,8650,9050], 10200);
assert.equal(reading(resumed), 150);
assert(Math.abs(resumed.beat - (16 + 2350 / 400)) < 0.005, 'Retomada no tempo mais próximo');
// Metade/dobro não podem ficar presos ao filtro de toques acidentais.
for (const bpm of [60, 72, 80, 90, 96, 100, 120, 150, 180, 200]) {
  const before = series(bpm, 8);
  for (const next of [45,60,72,80,90,95,100,110,115,120,130,135,140,150,160,180,190,200]) {
    const taps = before.concat(series(next, 7).slice(1).map(ms => ms + before.at(-1)));
    const after = run(taps, taps.at(-1) + 2000);
    assert(Math.abs(reading(after) - next) <= 1, 'Mudança ' + bpm + ' → ' + next);
  }
}
// Em 200 BPM, uma batida adiantada em 20 ms e a anterior atrasada em
// 20 ms dão apenas 260 ms. A próxima batida confirma o intervalo curto.
assert.equal(reading(run([118,389,708,1004,1317,1581,1902,2185], 5000)), 200);
const fit = (clock, instants) => {
  for (const instant of instants) ctx.tapHit(clock, instant, instant / (clock.period || 500));
  return reading(clock);
};
let pairs = 0;
for (let bpm = 45; bpm <= 200; bpm++) {
  const original = ctx.tapClock();
  const times = series(bpm, 8);
  fit(original, times);
  const at = ms => times.at(-1) + Math.round(ms);
  for (let next = 45; next <= 200; next++) {
    const marks = Array.from({length:6}, (_, i) => at(60000 * (i + 1) / next));
    const result = fit(structuredClone(original), marks);
    assert(Math.abs(result - next) <= 1, 'Troca de ' + bpm + ' para ' + next + ' produziu ' + result);
    pairs++;
  }
  const ms = 60000 / bpm;
  for (let extra = 30; extra < ms - 60; extra += 30) {
    const result = fit(structuredClone(original), [extra, ms, 2*ms, 3*ms].map(at));
    assert(Math.abs(result - bpm) <= 2, 'Toque extra em ' + bpm + ' BPM no instante ' + extra);
  }
  assert(Math.abs(fit(original, [2*ms, 3*ms, 4*ms].map(at)) - bpm) <= 2, 'Batida omitida');
}
console.log('PASS', pairs, 'pares de andamentos, toques extras e batidas omitidas');
const long = run(series(120, 8), 3600000);
assert(Math.abs(long.beat - 7200) < 0.001);
console.log('PASS 45–200 BPM, jitter, duplicados, toque extra, lacuna, retomada, 180 pares e 1 h de relógio');

const expected = [4, 2, 4, 4, 8, 4, 8, 8, 8, 16, 4, 4, 4, 8, 8, 8, 8, 12, 8, 16];
assert.deepEqual(Array.from(ctx.tapPhrases, p => p.beats), expected);
function frameAt(state, beat, amount = 1) {
  return ctx.resonanceRender(state, 0, ctx.resonanceBlankFrame(), ctx.resonancePosition, 0, {beat, blend: amount});
}
for (const beat of [0, 16, 64, 256]) {
  assert.equal(frameAt(0, beat)[7][4], 220); // centro
  assert.equal(frameAt(1, beat)[0][4], 196);
  assert.equal(frameAt(1, beat + 1)[15][4], 196);
  assert.equal(frameAt(2, beat)[0][0], 219);
  assert.equal(frameAt(2, beat + 0.5)[1][0], 219);
  assert.equal(frameAt(3, beat)[7][4], 169);
  assert.equal(frameAt(4, beat)[0][0], 200);
  assert.equal(frameAt(5, beat)[0][4] > 155, true);
  assert.equal(frameAt(6, beat)[0][4] >= 137, true);
  assert.equal(frameAt(7, beat)[16][0], 157);
  assert.equal(frameAt(8, beat)[0][4] >= 156, true);
  assert.equal(frameAt(9, beat)[0][4] >= 207, true);
}
for (const [state, preset] of ctx.resonanceStates.entries()) {
  for (const bpm of [45, 72, 120, 160, 200]) {
    const clock = ctx.tapClock();
    const dt = 0.04;
    let move = 0, prev, range = new Set();
    for (let tick = 0; tick < 750; tick++) {
      clock.speed = bpm / 60;
      clock.beat = (tick + 1) * dt * clock.speed;
      clock.blend = Math.min(1, tick * dt / 0.7);
      const rate = ctx.tapMoveRate(clock, state, move, dt);
      assert(rate > 0 && rate <= 1, 'Limite mecânico');
      move += rate * dt * ctx.resonanceTempo;
      const frame = ctx.resonanceRender(state, tick * dt * ctx.resonanceTempo,
          ctx.resonanceBlankFrame(), (scene, index) => {
            assert([4,5,6,7].includes(scene));
            return ctx.resonancePosition(scene, index);
          }, move, clock);
      for (const [i, row] of frame.entries()) {
        assert(row.every(v => Number.isInteger(v) && v >= 0 && v <= 255));
        if (i < 24) {
          assert(row[0] > 0 && row[5] === 0);
          if (i >= 20 && row[4]) assert(row.slice(1,4).every(v => v === 255));
        } else {
          const pan = row[0] * 256 + row[1], tilt = row[2] * 256 + row[3];
          assert(pan >= 33280 && pan <= 53760 && tilt >= 4352 && tilt <= 32512);
          assert(!row[6] && !row[12] && !row[13]);
          if (prev && [7,8,9,11].some(c => row[c] !== prev[i][c])) {
            assert(!prev[i][5] && !row[5], 'Troca de óptica com dimmer fechado');
          }
        }
      }
      if (tick > 20) range.add(frame[0][4]);
      prev = frame;
    }
    assert(range.size > 10, preset.light.name + ' mantém atividade');
  }
}
console.log('PASS acentos musicais e 75.000 quadros nas vinte ressonâncias, branco integral, posições e óptica');

// Executa a função 960 junto com as funções dos botões. Simula valores
// anteriores transientes, inclusive um comando de estado salvo no arquivo.
const signal = require('../ressonancia/integracao.json').sinal;
const attr = {3:17, 4:142, 5:3, 6:200};
let tick = 0, blackout = false, paused;
const events = new Map([
  [1, 976], [4, 961], [83, 981], [96, 981], [108, 981], [121, 981],
  [150, 973], [160, 975], [168, 962], [271, 965], [330, 974],
  [430, 972], [460, 978], [481, 981], [491, 981], [501, 981],
  [511, 981], [532, 976], [600, 979], [620, 981], [630, 981],
  [640, 961], [665, 965]
]);
const engine = {
  getChannelValue(universe, ch) {
    if (universe !== 2) return 0;
    if (ch === 182) return tick === 143 ? 9 : 1;
    // Os canais antigos podem oscilar sem produzir comandos.
    if (ch === 176 || ch === 178) return tick % 7;
    return inputs[ch] || 0;
  },
  getFunctionAttribute(id, index) {
    if (id === 992) return 0;
    if (id === 1151) { assert.equal(index, 2); return 0; } // Ministração desligada
    if (id === 1100) return index === 2 ? 100 : 0;
    if (id === 982) return attr[index];
    assert([968,969].includes(id));
    return 255;
  },
  setFunctionAttribute(id, index, value) {
    assert.equal(id, 982);
    assert([2,3,4,5,6,128].includes(index));
    attr[index] = Math.fround(value);
  },
  isFunctionRunning(id) { return id === 960 || (id === 967 && blackout); },
  setBlackout(value) { assert.equal(value, blackout); },
  setFixture() {}, stopOnExit() {},
  waitTime(ms) {
    assert.equal(ms, 40);
    if (tick === 0) {
      assert.equal(motor.resonanceMode, -1);
      assert.equal(attr[4], 0);
      assert.equal(motor.resonanceSpeed, 1);
    }
    if (tick === 80 || tick === 90) {
      assert.equal(motor.resonanceSpeed, 0);
      assert.equal(attr[4], 0);
      assert.equal(motor.resonanceMode, 0);
    }
    if (tick === 145) {
      assert.equal(motor.resonanceMode, 0);
      assert.equal(motor.resonanceSpeed, 1);
      assert.equal(motor.tap.count, 4);
    }
    if (tick >= 145 && tick < 460) assert.equal(attr[4], 120);
    if (tick === 260) {
      assert.equal(motor.resonanceMode, 1);
      assert.equal(motor.resonanceFade, null);
    }
    if (tick >= 399 && tick <= 425) {
      assert.equal(motor.resonanceMode, 2);
      assert.equal(motor.resonanceService, null);
      const output = motor.resonanceOutput;
      if (blackout) {
        assert(output.every((row, i) => row[i < 24 ? 0 : 5] === 0));
      } else {
        assert(output.slice(0,16).some(row => row[0] && (row[1] || row[2] || row[3])));
      }
    }
    if (tick === 329 || tick === 456 || tick === 720) {
      assert.equal(motor.resonanceMode, -1);
    }
    if (tick === 329 || tick === 720) {
      assert.equal(motor.resonanceComposed[0][4], 165);
      assert(motor.resonanceComposed.slice(24).every(row => !row[5]));
    }
    if (tick === 480) assert.equal(motor.resonanceSpeed, 0.7);
    if (tick === 521) assert.equal(attr[4], 150);
    if (tick === 555) {
      assert.equal(attr[4], 0);
      assert.equal(motor.tap.blend, 0);
      assert.equal(motor.resonanceSpeed, 0);
      paused = JSON.stringify(motor.resonanceComposed);
    }
    if (tick === 598) assert.equal(JSON.stringify(motor.resonanceComposed), paused);
    if (tick === 650) assert.equal(attr[4], 150);
    tick++;
    if (tick === 399) blackout = true;
    if (tick === 416) blackout = false;
    // Testa os dois sentidos quando há dois comandos no mesmo tick.
    if (tick === 4) vm.runInContext(signal, button);
    if (tick === 453) vm.runInContext('(function() {' + commands[961] + '})()', button);
    if (events.has(tick)) vm.runInContext('(function() {' + commands[events.get(tick)] + '})()', button);
    if (tick === 453) vm.runInContext(signal, button);
    return tick <= 720;
  }
};
const date = {now: () => epoch + tick * 40};
const motor = vm.createContext({Date: date, Engine: engine});
// Duas batidas de 120 BPM caem 20 ms antes do tick de leitura do motor.
const button = vm.createContext({
  Date: {now: () => date.now() - ([96,121].includes(tick) ? 20 : 0)},
  Engine: {...engine, waitTime: () => true}
});
vm.runInContext(script, motor, {timeout: 8000});
console.log('PASS abertura, Estático, Tap, trocas interrompidas, parada, Blackout, manual e retomada');

// O retorno de Pan/Tilt não pode simular uma intervenção de luz.
const base = motor.resonanceBlankFrame();
motor.resonanceMode = 0;
motor.resonanceService = null;
motor.resonanceArmAt = date.now() + 1;
motor.resolveCommands(base, false, date.now());
const probe = () => motor.resolveCommands(base, false, date.now() + 40);
base[24][0] = 170;
for (let i = 0; i < 8; i++) probe();
assert.equal(motor.resonanceGuard, 0);
base[23][0] = 128;
for (let i = 0; i < 5; i++) probe();
assert.equal(motor.resonanceGuard, 5);
base[23][0] = 0;
probe();
assert.equal(motor.resonanceGuard, 0);
base[0][0] = 255;
for (let i = 0; i < 5; i++) probe();
assert.equal(motor.resonanceMode, 0);
probe();
assert.equal(motor.resonanceMode, -1);
console.log('PASS pads ignorados, cancelamento transitório e devolução no sexto ciclo');
