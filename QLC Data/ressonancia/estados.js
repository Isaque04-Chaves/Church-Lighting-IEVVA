// As curvas produzem 28 linhas de valores por aparelho, na ordem do mapa gerado.
var resonanceNames = ['Alvor', 'Maré', 'Trama', 'Pulso'];
var resonancePeriods = [32, 22, 24, 16];
var resonanceTempo = 1.8;
var resonanceTransitions = [[0,5,6,4],[5,0,5,4],[6,5,0,4],[4,4,4,0]];
var resonanceWavePeriods = [13, 11, 10, 8];
var resonanceAltar = 7;
var resonanceWaveAmplitude = 20480 * 0.05; // 5 pontos percentuais na escala de Pan.

function resonanceSmooth(value) {
    var t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
}
function resonanceMix(a, b, amount) {
    return Math.round(a + (b - a) * amount);
}
function resonanceBreath(phase) {
    return (1 - Math.cos(phase * 2 * Math.PI)) / 2;
}
function resonanceAccent(phase, center, attack, release) {
    var elapsed = phase - center;
    if (elapsed < -attack || elapsed > release) return 0;
    return resonanceSmooth(elapsed < 0 ? 1 + elapsed / attack : 1 - elapsed / release);
}
function resonanceOptics(row, start, values) {
    for (var i = 0; i < values.length; i++) row[start + i] = Math.round(values[i]);
}
function resonanceAim(position, scene, index, wave) {
    var aim = position(scene, index);
    if (!aim || scene !== resonanceAltar) return aim;
    return {
        pan: aim.pan - wave * aim.waveAmplitude,
        tilt: aim.tilt
    };
}
function resonanceMove(row, origin, destination, phase, level) {
    if (!origin || !destination) return;
    var travel = resonanceSmooth((phase - 0.46) / 0.24);
    var pan = resonanceMix(origin.pan, destination.pan, travel);
    var tilt = resonanceMix(origin.tilt, destination.tilt, travel);
    resonanceOptics(row, 0, resonancePack(pan, tilt));
    var light = phase < 0.46 ? 1 - resonanceSmooth((phase - 0.34) / 0.12) : resonanceSmooth((phase - 0.8) / 0.2);
    row[5] = Math.round(level * light);
}

// Ensaiar a ordem na igreja antes de interpretar estes índices como posição física.
function resonanceRender(state, time, rows, position) {
    var cycle = time / resonancePeriods[state];
    var slow = resonanceBreath(time / 117);
    var breath = resonanceBreath(cycle);
    for (var i = 0; i < rows.length; i++) {
        var pair = i % 4;
        var row = rows[i];
        if (i < 16) {
            var group = Math.floor(i / 4);
            var distance = Math.abs(group - 1.5) / 1.5;
            if (state === 0) {
                var expansion = resonanceBreath(cycle - distance * (0.11 + slow * 0.07));
                resonanceOptics(row, 0, [158 + expansion * 39, 126 - 55 * expansion,
                    52 - 19 * expansion, 42 + 64 * expansion, 63 + expansion * 170]);
            } else if (state === 1) {
                var sea = Math.pow(resonanceBreath(cycle - group * 0.16 - (i % 4) * 0.025), 3 + slow * 2);
                var violet = resonanceBreath(cycle * 0.5 + group * 0.15);
                resonanceOptics(row, 0, [166 + sea * 56, 12 + 125 * violet, 26 - 18 * violet,
                    213 - sea * 45 + violet * 26, 19 + sea * 172]);
            } else if (state === 2) {
                var answer = Math.pow(resonanceBreath(cycle - (group < 2 ? 0.04 : 0.54)), 2);
                resonanceOptics(row, 0, [166 + answer * 47, 207 - answer * 85,
                    45 + answer * 12, 13 + answer * 154, 18 + answer * 141]);
            } else {
                var beat = cycle % 1;
                var accents = resonanceAccent(beat, 0.16 + group * 0.16, 0.038, 0.075)
                    + (0.35 + 0.3 * slow) * resonanceAccent(beat, 0.29 + group * 0.16, 0.027, 0.063);
                var flare = resonanceBreath(cycle - group * 0.16);
                resonanceOptics(row, 0, [169 + accents * 69, 172 + flare * 49, 12 + flare * 73,
                    100 - flare * 87, 22 + accents * 194]);
            }
        } else if (i < 20) {
            var temperature = state === 0 ? 0.2 + breath * 0.36 : state === 1 ? 0.49 + 0.13 * breath :
                state === 2 ? 0.19 + 0.19 * resonanceBreath(cycle + pair / 4) : 0.49 - 0.2 * breath;
            var warm = 185 * (1 - temperature);
            var cold = 185 * temperature;
            resonanceOptics(row, 0, [116 + 34 * breath, warm, warm, cold, cold]);
        } else if (i < 24) {
            var delayed = cycle - pair * 0.14;
            var accent = state === 0 ? breath * breath * (pair % 2 ? 0.82 : 1) :
                state === 1 ? Math.pow(resonanceBreath(delayed - 0.38), 5) :
                state === 2 ? Math.pow(resonanceBreath(cycle - (pair % 2 ? 0.16 : 0.66)), 3) :
                resonanceAccent(cycle % 1, 0.34 + pair * 0.14, 0.037, 0.085);
            var red = state === 0 ? 57 : state === 1 ? 18 + 91 * resonanceBreath(delayed * 0.5) :
                state === 2 ? 181 - 72 * accent : 159;
            var green = state === 0 ? 27 : state === 1 ? 15 : state === 2 ? 47 : 25 + 36 * breath;
            var blue = state === 0 ? 10 : state === 1 ? 152 : state === 2 ? 18 + accent * 118 : 104 - 80 * breath;
            // A cor chega a RGB branco antes de o branco dedicado começar a subir.
            var fullWhiteAt = 0.55;
            var blend = resonanceSmooth((accent - 0.18) / (fullWhiteAt - 0.18));
            var white = resonanceSmooth((accent - fullWhiteAt) / (1 - fullWhiteAt));
            resonanceOptics(row, 0, [142 + accent * 57, resonanceMix(red, 255, blend),
                resonanceMix(green, 255, blend), resonanceMix(blue, 255, blend), 188 * white]);
        } else {
            var index = i - 24;
            var outer = index === 0 || index === 3;
            var level = state === 0 ? 48 + 48 * breath : state === 1 ?
                45 + 68 * Math.pow(resonanceBreath(cycle - index * 0.19), 2) : state === 2 ?
                37 + 77 * resonanceBreath(cycle - (outer ? 0 : 0.5)) :
                50 + 65 * resonanceBreath(cycle - index * 0.17);
            var wavePhase = time / resonanceWavePeriods[state] + (state === 0 ? -index / 8 :
                state === 2 ? (outer ? 0 : 0.5) : (state === 1 ? -index : index) / 4);
            var wave = Math.sin(2 * Math.PI * wavePhase);
            var anchor = resonanceAim(position, resonanceAltar, index, wave);
            var otherScene = state === 0 && outer || state === 1 && outer ? 5 :
                state === 2 ? (outer ? 5 : 4) : resonanceAltar;
            if (otherScene === resonanceAltar) {
                if (anchor) {
                    resonanceOptics(row, 0, resonancePack(anchor.pan, anchor.tilt));
                    row[5] = Math.round(level);
                }
            } else {
                var phase = cycle + (state === 2 && !outer ? 0.44 : 0.04 * index);
                var forward = Math.floor(phase) % 2 === 0;
                var other = resonanceAim(position, otherScene, index, wave);
                resonanceMove(row, forward ? anchor : other, forward ? other : anchor, phase % 1, level);
            }
            var color = state === 0 ? (outer ? 110 : 0) : state === 1 ? (outer ? 0 : 55) :
                state === 2 ? (outer ? 20 : 110) : (outer ? 55 : 20);
            var prism = state === 1 && !outer || state >= 2 && outer;
            resonanceOptics(row, 6, [0, color, 0, prism ? 128 : 0, prism ? 127 : 0, 64, 0]);
        }
        if (i < 24) {
            // Mantém os programas internos desligados e luz contínua.
            for (var channel = 5; channel < row.length; channel++) row[channel] = 0;
        }
    }
    return rows;
}
