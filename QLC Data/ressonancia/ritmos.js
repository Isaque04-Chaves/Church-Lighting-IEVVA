// Pares das duas coleções em ordem de energia, de Supernova/Rupture a Glory/Sanctum.
var rhythmWeights = [0.90, 0.85, 0.80, 0.70, 0.65, 0.50, 0.40, 0.25, 0.15, 0.10];
function rhythmWeight(state) {
    return rhythmWeights[state % rhythmWeights.length];
}

// Uma semínima vale um tempo. Nunca acumular intervalos arredondados em ms.
var rhythmBeats = {
    "2/1":8, "1/1":4, "1/2":2, "1/4":1, "1/4D":1.5,
    "1/8":0.5, "1/8D":0.75, "1/8T":1/3,
    "1/16":0.25, "1/16D":0.375, "1/16T":1/6, "1/32":0.125
};

function rhythmPulse(beat, division, rate) {
    var length = rhythmBeats[division];
    // Dobra o intervalo em oitavas, mantendo a mesma origem de fase.
    while (length < rate * engineTiming.tickMs * engineTiming.samplesPerPulse / 1000) length *= 2;
    var phase = beat / length;
    var step = Math.floor(phase);
    var fraction = phase - step;
    // Ataque imediato e cauda suave. Nos motivos longos, aproximação gradual.
    var level = length >= 2 ? 1 - resonanceBreath(fraction) : 1 - resonanceSmooth(fraction);
    return {step:step, level:level};
}

function rhythmGrid(state, beat, rate) {
    var score = rhythmScores[state];
    var span = score[3] * 4;
    var position = beat - span * Math.floor(beat / span);
    var bar = Math.floor(position / 4);
    var main = rhythmPulse(beat, score[0], rate);
    var response = rhythmPulse(beat, score[1], rate);
    var detail = rhythmPulse(beat, score[2], rate);
    var quarter = rhythmPulse(beat, "1/4", rate);
    // Viradas espaçadas em frases alternadas de um ciclo de cinco.
    // Nas faixas contemplativas a curva resolve a frase sem rajadas.
    var phrase = Math.floor(beat / span);
    var turn = (phrase % 5 + 5) % 5;
    var weight = rhythmWeight(state);
    var resolve = weight > 0.5 && (turn === 1 || (weight >= 0.8 && turn === 4));
    var fill = resolve && position >= span - 1 ? rhythmPulse(beat, "1/16", rate) : null;
    var kind = resonanceStates[state].light;
    var breath = resonanceBreath(position / span);
    var gain = 0.74 + 0.26 * breath;
    if (kind === ignition) gain = 0.55 + 0.45 * position / span;
    if (kind === rupture) {
        if (bar === 0) main = quarter;
        if (bar === 2) response = rhythmPulse(beat, "1/8D", rate);
    }
    if (kind === echo) gain = Math.pow(0.65, (main.step % 4 + 4) % 4);
    return {
        main:main, response:response, detail:detail, fill:fill, gain:gain,
        front:rhythmPulse(beat, "1/2", rate).level,
        beat:quarter.level, offbeat:rhythmPulse(beat - 0.5, "1/4", rate).level,
        accent:rhythmPulse(beat, "1/1", rate).level,
        downbeat:1 - resonanceSmooth(position % 4 * 3),
        bar:bar, kind:kind
    };
}

function rhythmLevel(grid, index) {
    var lane = index % 4;
    if (index >= 24) return grid.beat * 0.8 + grid.accent * 0.2;
    if (index >= 20) return grid.response.level * 0.7 + grid.offbeat * 0.3;
    if (index >= 16) return grid.front * 0.6 + grid.accent * 0.4;

    var side = index < 8 ? 0 : 1;
    var alternating = (grid.main.step + side) % 2 === 0;
    var weight = alternating ? 1 : 0.55;
    if (grid.kind === echo || grid.kind === pendulum) weight = alternating ? 1 : 0.18;
    if (grid.kind === kaleido) lane = Math.min(index, 15-index) % 4;
    if (grid.kind === rain || grid.kind === ember) lane = (index * 7 + Math.floor(index/4)) % 4;
    var detail = (grid.detail.step + lane) % 4 === 0 ? grid.detail.level : 0;
    var reply = alternating ? grid.offbeat : grid.response.level;
    if (grid.kind === rupture && grid.bar === 2) reply = grid.response.level;
    var level = 0.52 * grid.main.level * weight * grid.gain + 0.2 * reply + 0.18 * detail + 0.1 * grid.accent;
    if (grid.fill && (grid.fill.step + lane) % 4 === 0) level = Math.max(level, grid.fill.level);
    if (grid.kind === pulse) return Math.max(level, index % 2 ? grid.offbeat : grid.beat);
    return Math.max(level, grid.downbeat);
}

function rhythmPrepare( state, cycle, clock, blend, speed) {
    var modulation = [];
    var beats = tapPhrases[state].beats;
    var manualRate = beats * resonanceTempo / resonanceStates[state].period;
    var free = blend < 1 ? rhythmGrid(state, cycle * beats, manualRate * speed) : null;
    var sync = blend > 0 ? rhythmGrid(state, clock.beat, clock.speed || 0) : null;
    // Na troca de relógio, retire a modulação antes de abrir o novo pulso.
    var strength = Math.abs(1 - 2 * blend);
    var energy = rhythmWeight(state) * strength;
    for (var i = 0; i < 28; i++) {
        var level = free ? (1-blend) * rhythmLevel(free,i) : 0;
        if (sync) level += blend * rhythmLevel(sync,i);
        if (i < 16) {
            // Desloca a onda RGB por uma fração do ciclo. O dimmer e o branco
            // seguem a composição original, inclusive durante a troca de relógio.
            modulation[i] = 0.16 * energy * level;
            continue;
        }
        modulation[i] = energy * (1-level);
    }
    return modulation;
}

function rhythmApply(rows, modulation) {
    for (var i = 16; i < rows.length; i++) {
        var channel = i < 24 ? 0 : 5;
        var depth = i < 20 ? 0.09 : i < 24 ? 0.28 : 0.16;
        // Só atenua a luz já autorizada. Uma troca de óptica fechada continua em zero.
        var value = rows[i][channel];
        rows[i][channel] = Math.round(value * (1 - depth * modulation[i]));
    }
    return rows;
}
