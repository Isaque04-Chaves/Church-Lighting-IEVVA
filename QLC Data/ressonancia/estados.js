// As curvas produzem 28 linhas de valores por aparelho, na ordem do mapa gerado.
var resonanceNames = ['Alvor', 'Maré', 'Trama', 'Pulso'];
var resonancePeriods = [32, 22, 24, 16];
var resonanceTransitions = [[0,5,6,4],[5,0,5,4],[6,5,0,4],[4,4,4,0]];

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
function resonanceMove(row, origin, destination, phase, level) {
    if (!origin || !destination) {
        row[5] = 0;
        return;
    }
    var travel = resonanceSmooth((phase - 0.46) / 0.24);
    var pan = resonanceMix(origin[0] * 256 + origin[1], destination[0] * 256 + destination[1], travel);
    var tilt = resonanceMix(origin[2] * 256 + origin[3], destination[2] * 256 + destination[3], travel);
    resonanceOptics(row, 0, resonancePack(pan, tilt));
    var light = phase < 0.46 ? 1 - resonanceSmooth((phase - 0.34) / 0.12) : resonanceSmooth((phase - 0.8) / 0.2);
    row[5] = Math.round(level * light);
}

// Ensaiar a ordem na igreja antes de interpretar estes índices como posição física.
function resonanceRender(state, time, rows, position) {
    var cycle = time / resonancePeriods[state];
    var slow = resonanceBreath(time / 117);
    var movePhase = resonanceBreath(cycle / 2);
    var breath = resonanceBreath(cycle);
    for (var i = 0; i < rows.length; i++) {
        var pair = i % 4;
        var row = rows[i];
        if (i < 16) {
            var group = Math.floor(i / 4);
            var distance = Math.abs(group - 1.5) / 1.5;
            if (state === 0) {
                var expansion = resonanceBreath(cycle - distance * (0.11 + slow * 0.07));
                resonanceOptics(row, 0, [124, 0, 0, 0, 72 + expansion * 142]);
            } else if (state === 1) {
                var sea = Math.pow(resonanceBreath(cycle - group * 0.16 - (i % 4) * 0.025), 3 + slow * 2);
                resonanceOptics(row, 0, [130, 6, 24 - sea * 12, 146 - sea * 107, 17 + sea * 176]);
            } else if (state === 2) {
                var answer = Math.pow(resonanceBreath(cycle - (group < 2 ? 0.04 : 0.54)), 2);
                resonanceOptics(row, 0, [115, 126 - answer * 70, 49 - answer * 21, 9, 21 + answer * 126]);
            } else {
                var beat = cycle % 1;
                var accents = resonanceAccent(beat, 0.16 + group * 0.16, 0.038, 0.075)
                    + (0.35 + 0.3 * slow) * resonanceAccent(beat, 0.29 + group * 0.16, 0.027, 0.063);
                resonanceOptics(row, 0, [122, 82 - accents * 40, 30, 10, 33 + accents * 164]);
            }
        } else if (i < 20) {
            var temperature = state === 0 ? 0.2 + breath * 0.36 : state === 1 ? 0.49 + 0.13 * breath :
                state === 2 ? 0.19 + 0.19 * resonanceBreath(cycle + pair / 4) : 0.49 - 0.2 * breath;
            var warm = 160 * (1 - temperature);
            var cold = 160 * temperature;
            resonanceOptics(row, 0, [91 + 20 * breath, warm, warm, cold, cold]);
        } else if (i < 24) {
            var delayed = cycle - pair * 0.14;
            var accent = state === 0 ? breath * breath * (pair % 2 ? 0.82 : 1) :
                state === 1 ? Math.pow(resonanceBreath(delayed - 0.38), 5) :
                state === 2 ? Math.pow(resonanceBreath(cycle - (pair % 2 ? 0.16 : 0.66)), 3) :
                resonanceAccent(cycle % 1, 0.34 + pair * 0.14, 0.037, 0.085);
            resonanceOptics(row, 0, [105, 0, 0, 0, 10 + accent * 146]);
        } else {
            var index = i - 24;
            var outer = index === 0 || index === 3;
            var level = state === 0 ? 31 + 31 * breath : state === 1 ?
                27 + 46 * Math.pow(resonanceBreath(cycle - index * 0.19), 2) :
                state === 2 ? 20 + 66 * resonanceBreath(cycle - (outer ? 0 : 0.5)) :
                28 + 30 * movePhase;
            var anchor = state === 1 && outer || state === 2 && outer ? 5 : state === 2 ? 4 : 7;
            var another = state === 0 && outer ? 5 : state === 1 && !outer ? 5 : state === 2 ? 7 : anchor;
            if (anchor === another) {
                var aim = position(anchor, index);
                if (aim) {
                    resonanceOptics(row, 0, aim);
                    row[5] = Math.round(level);
                }
            } else {
                var phase = cycle + (state === 2 && !outer ? 0.44 : 0.04 * index);
                var forward = Math.floor(phase) % 2 === 0;
                resonanceMove(row, position(forward ? anchor : another,index),
                    position(forward ? another : anchor,index), phase % 1, level);
            }
            resonanceOptics(row, 6, [0, state === 2 && !outer ? 110 : 0, 0, 0]);
            row[11] = 64;
            row[12] = 0;
        }
        if (i < 24) {
            // Mantém os programas internos desligados e luz contínua.
            for (var channel = 5; channel < row.length; channel++) row[channel] = 0;
        }
    }
    return rows;
}
