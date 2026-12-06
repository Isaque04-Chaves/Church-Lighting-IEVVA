// Relógio comum. Os períodos dão cadência semelhante às quatro composições anteriores.
var resonanceTempo = 5.184;
var resonanceAltar = 7;
var resonanceRoof = 6;
var resonanceSides = 5;
var resonanceCross = 4;
var resonanceWhite = [255, 255, 255];
// Posições da roda (CH8) confirmadas no equipamento.
var resonanceMoveColors = {white:0, red:20, blue:55, amber:110};

// Períodos no relógio do motor. As amplitudes são frações da escala nominal de cada eixo.
var resonanceStates = [
    {light:supernova, period:13, wave:8, pan:0.10, tilt:0.10, anchor:resonanceAltar, alternate:resonanceSides, route:36, prism:'outer', outerColor:resonanceMoveColors.red},
    {light:voltage,   period:12, wave:8, pan:0.09, tilt:0.08, anchor:resonanceAltar, alternate:resonanceCross, route:34, prism:'inner', innerColor:resonanceMoveColors.blue},
    {light:prisma,    period:14, wave:9, pan:0.075,tilt:0.065,anchor:resonanceAltar, alternate:resonanceSides, route:34, prism:'all', outerColor:resonanceMoveColors.amber},
    {light:vortex,    period:15, wave:10,pan:0.06, tilt:0.06, anchor:resonanceAltar, prism:'outer'},
    {light:tidal,     period:15, wave:11,pan:0.045,tilt:0.035,anchor:resonanceAltar, outerColor:resonanceMoveColors.blue},
    {light:aurora,    period:16, wave:10,pan:0.034,tilt:0.030,anchor:resonanceAltar},
    {light:nebula,    period:15, wave:9, pan:0.021,tilt:0.018,anchor:resonanceAltar, strobeBed:[14,10,128]},
    {light:glory,     period:17, wave:9, pan:0.013,tilt:0,    anchor:resonanceRoof, strobeBed:[7,6,100]}
];
var resonanceStop = resonanceStates.length + 1;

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
    elapsed -= Math.floor(elapsed + 0.5);
    if (elapsed < -attack || elapsed > release) return 0;
    return resonanceSmooth(elapsed < 0 ? 1 + elapsed / attack : 1 - elapsed / release);
}
function resonanceOptics(row, start, values) {
    for (var i = 0; i < values.length; i++) row[start + i] = Math.round(values[i]);
}
function resonanceColor(first, second, mix) {
    return [resonanceMix(first[0], second[0], mix),
        resonanceMix(first[1], second[1], mix), resonanceMix(first[2], second[2], mix)];
}
// Dimmer PAR, RGB PAR, branco PAR, dimmer COB, proporção de branco frio, acento do estrobo.
function supernova(cycle, x, drift) {
    var radius = Math.abs(2 * x - 1);
    var burst = resonanceAccent(cycle, 0.24 + radius * 0.25, 0.105, 0.17);
    var recoil = resonanceAccent(cycle, 0.79 - radius * 0.16, 0.09, 0.14);
    return [133 + 105 * burst + 17 * recoil, resonanceColor([238, 24, 14], [68, 23, 221],
        resonanceBreath(cycle - radius * 0.17 + drift * 0.10)), 5 + 215 * burst * burst + 22 * recoil * recoil,
        62 + 99 * burst * burst, 0.28 + 0.33 * recoil, burst * burst];
}
function voltage(cycle, x, drift) {
    var lane = x < 0.5 ? 0 : 1;
    var skew = lane * 0.37 + (lane ? 1 - x : x) * 0.38;
    var hit = resonanceAccent(cycle, 0.16 + skew, 0.085, 0.135);
    var echo = resonanceAccent(cycle, 0.64 + skew, 0.095, 0.16) * (0.44 + 0.2 * drift);
    var current = Math.max(hit, echo);
    return [131 + 101 * current, resonanceColor([234, 105, 12], [27, 56, 219],
        resonanceBreath(cycle - lane * 0.5 + x * 0.12)), 4 + 192 * hit * hit + 48 * echo * echo,
        64 + 80 * hit * hit + 28 * echo, 0.27 + 0.42 * resonanceBreath(cycle - lane * 0.5), hit * hit];
}
function prisma(cycle, x, drift) {
    var radius = Math.abs(2 * x - 1);
    var fan = resonanceBreath(cycle - radius * 0.25);
    var join = resonanceBreath(cycle + radius * 0.36 + drift * 0.11);
    var accent = Math.pow(fan * join, 3);
    return [145 + 61 * fan, resonanceColor([206, 112, 16], [41, 81, 196], join),
        8 + 162 * accent, 78 + 72 * accent, 0.38 + 0.24 * fan, accent];
}
function vortex(cycle, x, drift) {
    var turn = resonanceBreath(cycle - x * 0.81);
    var trail = resonanceBreath(cycle - x * 0.81 - 0.22 - drift * 0.05);
    var accent = resonanceSmooth((turn * trail - 0.25) / 0.52);
    return [146 + 54 * turn, resonanceColor([34, 156, 104], [72, 37, 158], trail),
        10 + 150 * accent, 82 + 66 * accent, 0.42 + 0.19 * turn, accent];
}
function tidal(cycle, x, drift) {
    var crest = resonanceBreath(cycle - x * 0.75);
    var swell = resonanceBreath(cycle * 0.73 + x * 0.44 + drift * 0.15);
    return [151 + 41 * crest + 8 * swell, resonanceColor([25, 100, 173], [57, 165, 158], swell),
        58 + 144 * crest * crest, 132 + 33 * swell, 0.43 + 0.19 * crest, crest];
}
function aurora(cycle, x, drift) {
    var curtain = resonanceBreath(cycle + x * 0.47);
    var veil = resonanceBreath(cycle * 0.79 - x * 0.62 + drift * 0.2);
    var tint = resonanceBreath(cycle * 0.61 + x * 0.22);
    return [152 + 21 * curtain + 20 * veil, resonanceColor([49, 143, 152], [111, 81, 166], tint),
        76 + 72 * curtain + 43 * veil, 138 + 24 * veil, 0.40 + 0.20 * tint, curtain * veil];
}
function nebula(cycle, x, drift) {
    var cloud = resonanceBreath(cycle + x * 0.38);
    var grain = resonanceBreath(cycle * 1.37 - x * 0.73);
    return [150 + 21 * cloud + 11 * grain, resonanceColor([103, 79, 131], [102, 112, 137], drift * 0.5 + grain * 0.5),
        109 + 47 * cloud + 27 * grain, 137 + 17 * grain, 0.45 + 0.14 * cloud, 0.72 * cloud + 0.28 * grain];
}
function glory(cycle, x, drift) {
    var rays = resonanceBreath(cycle + x * 0.43);
    var shimmer = resonanceBreath(cycle * 1.31 - x * 0.63 + drift * 0.11);
    return [145 + 14 * rays + 7 * shimmer, resonanceColor([31, 20, 11], [25, 25, 31], shimmer),
        165 + 42 * rays + 22 * shimmer, 136 + 14 * shimmer, 0.32 + 0.12 * rays, 0.65 * rays + 0.35 * shimmer];
}

function resonanceAim(aim, pan, tilt) {
    return {
        pan: aim.pan + Math.max(-aim.panMargin, Math.min(aim.panMargin, pan * 20480)),
        tilt: aim.tilt + Math.max(-aim.tiltMargin, Math.min(aim.tiltMargin, tilt * 28160))
    };
}

function supernovaInnerTravelTime(time, route) {
    var roundTrip = 2 * route;
    // Depois da primeira ida e volta, segure os internos na frente durante uma volta dos externos.
    // A pausa começa com os dois pares na Frente do Altar e com os feixes acesos.
    var elapsed = Math.max(0, time - (roundTrip + 0.2 * route));
    var interval = 2 * roundTrip;
    var completedPauses = Math.floor(elapsed / interval);
    return time - completedPauses * roundTrip - Math.min(elapsed % interval, roundTrip);
}

function resonanceRenderMove(row, state, time, index, position) {
    var preset = resonanceStates[state];
    var outer = index === 0 || index === 3;
    var side = index < 2 ? -1 : 1;
    var phase = time / preset.wave;
    if (state === 1 || state >= 3) phase -= index * 0.25;
    var angle = phase * Math.PI * 2;
    var anchor = position(preset.anchor, index);
    if (!anchor) return;
    var exact = state < 3 ? resonanceBreath(phase) : 1;
    var pan = (state < 3 || state === 7 ? side : 1) * Math.sin(angle) * preset.pan;
    var tilt = (state === 3 || state === 5 ? Math.cos(angle) : Math.sin(angle * 2)) * preset.tilt;
    var aim = resonanceAim(anchor, pan * exact, tilt * exact);
    var dimmer = 255;
    if (preset.alternate !== undefined) {
        var alternate = position(preset.alternate, index);
        if (alternate) {
            var travelTime = state === 0 && !outer ? supernovaInnerTravelTime(time, preset.route) : time;
            var travelPhase = travelTime / preset.route - (state === 1 ? [0, 0.28, 0.53, 0.81][index] : (outer ? 0 : 0.15));
            var fraction = travelPhase - Math.floor(travelPhase);
            var returning = Math.floor(travelPhase) % 2 !== 0;
            var start = returning ? alternate : aim;
            var end = returning ? aim : alternate;
            var travel = resonanceSmooth((fraction - 0.40) / 0.29);
            aim = {pan:resonanceMix(start.pan, end.pan, travel), tilt:resonanceMix(start.tilt, end.tilt, travel)};
            var light = fraction < 0.4 ? 1 - resonanceSmooth((fraction - 0.27) / 0.13) :
                resonanceSmooth((fraction - 0.82) / 0.18);
            dimmer = Math.round(255 * light);
        }
    }
    var prism = preset.prism === 'all' || (outer ? preset.prism === 'outer' : preset.prism === 'inner');
    resonanceOptics(row, 0, resonancePack(aim.pan, aim.tilt));
    row[5] = dimmer;
    var color = (outer ? preset.outerColor : preset.innerColor) || resonanceMoveColors.white;
    resonanceOptics(row, 6, [0, color, 0, prism ? 128 : 0, prism ? 127 : 0, 64, 0]);
}

function resonanceRender(state, time, rows, position) {
    var preset = resonanceStates[state];
    var cycle = time / preset.period;
    var drift = resonanceBreath(time / 137);
    for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        if (i >= 24) {
            resonanceRenderMove(row, state, time, i - 24, position);
            continue;
        }
        // Ordem lógica dos aparelhos; a dispersão espacial depende da ordem física.
        var x = i < 16 ? i / 15 : (i % 4) / 3;
        var values = preset.light(cycle, x, drift);
        if (i < 16) {
            resonanceOptics(row, 0, [values[0], values[1][0], values[1][1], values[1][2], values[2]]);
        } else if (i < 20) {
            var cold = 200 * values[4];
            resonanceOptics(row, 0, [values[3], 200 - cold, 200 - cold, cold, cold]);
        } else if (preset.strobeBed) {
            // Branco integral com variação contínua só no dimmer.
            var bed = preset.strobeBed;
            resonanceOptics(row, 0, [bed[0] + bed[1] * values[5], 255, 255, 255, bed[2]]);
        } else {
            var accent = values[5];
            var whiteAt = 0.56;
            var blend = resonanceSmooth((accent - 0.19) / (whiteAt - 0.19));
            var white = resonanceSmooth((accent - whiteAt) / (1 - whiteAt));
            var rgb = resonanceColor(values[1], resonanceWhite, blend);
            var dimmer = state < 2 ? 29 + 112 * accent : 25 + 64 * accent;
            resonanceOptics(row, 0, [dimmer, rgb[0], rgb[1], rgb[2], 184 * white]);
            // CH6 fica em luz contínua; os acentos são feitos pelo dimmer.
        }
    }
    return rows;
}
