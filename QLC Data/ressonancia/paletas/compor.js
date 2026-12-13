// Receitas compiladas pelo gerador. Zero conserva o quadro nativo sem conversão.
function paletteClock() {
    return {id:0, from:null, last:null, start:0, wheels:[]};
}
function paletteSelect(clock, id, now, active) {
    if (id !== clock.id && id >= 0 && id <= resonancePalettes.length && id === Math.floor(id)) {
        clock.from = active ? clock.last : null;
        clock.start = now;
        clock.id = id;
    }
    if (!active) {
        clock.from = clock.last = null;
        clock.wheels = [];
    }
}
function paletteMix(a, b, t) {
    var result = [];
    for (var c=0; c<a.length; c++) result.push(resonanceMix(a[c], b[c], t));
    return result;
}
// Reaproveita o contraste, a fase cromática e os acentos da coreografia.
function paletteTone(p, index, row) {
    var panel = index >= 20;
    var recipe = panel ? p.painel : p.par;
    var rgb = row.slice(1,4);
    var peak = Math.max.apply(null, rgb);
    var phase = resonanceSmooth(0.5 + (rgb[2] - rgb[0]) / 420);
    var tone = phase < 0.5 ? paletteMix(recipe[0], recipe[5], phase*2) :
        paletteMix(recipe[5], recipe[1], phase*2-1);
    var depth = resonanceSmooth((peak - 40) / 155);
    tone = paletteMix(recipe[2], tone, depth);
    var accent = resonanceSmooth((row[0] - (panel ? 32 : 155)) / (panel ? 90 : 100));
    tone = paletteMix(tone, recipe[3], accent);
    if (panel) {
        // Ao entrar no branco físico primeiro completa o RGB do painel inteiro.
        var white = [row[0],255,255,255,recipe[4][3]];
        var mixed = row.slice();
        var amount = row[4] ? 0.72 + 0.28*Math.min(1,row[4]/184) :
            resonanceSmooth((Math.min.apply(null, rgb)-110)/145)*0.72;
        resonanceMorphStrobeWhite(mixed, [row[0]].concat(tone), white, amount);
        return mixed.slice(1,5);
    }
    // Preserva a resposta até 185 e comprime suavemente a faixa alta.
    // A derivada vai de 1 a 0 entre 185 e 255, sem patamar em 220.
    var excess = Math.max(0, row[4]-185);
    var lift = (row[4] - excess*excess/140)/220;
    var color = paletteMix(tone, recipe[4], lift*0.55);
    color[3] = resonanceMix(tone[3], recipe[4][3], lift);
    return color;
}
// A roda só muda com o feixe fechado. Uma nova seleção reaproveita a rampa corrente.
function paletteWheel(clock, index, row, wanted, now) {
    var wheel = clock.wheels[index];
    if (!wheel) wheel = clock.wheels[index] = {color:row[7], gain:1, time:now, hold:0};
    var step = Math.max(0,Math.min(100,now-wheel.time))/360;
    wheel.time = now;
    if (wanted !== wheel.color) {
        if (wheel.gain === 0 || row[5] === 0) {
            wheel.color = wanted;
            wheel.gain = 0;
            wheel.hold = now+320;
        } else wheel.gain = Math.max(0,wheel.gain-step);
    } else if (now >= wheel.hold) wheel.gain = Math.min(1,wheel.gain+step);
    row[7] = wheel.color;
    row[5] = Math.round(row[5]*lightBeam(wheel.gain));
}
function paletteApply(clock, frame, now) {
    var p = resonancePalettes[clock.id-1];
    var t = clock.from ? lightColor((now-clock.start)/1400) : 1;
    if (t === 1) clock.from = null;
    for (var i=0; i<frame.length; i++) {
        var row = frame[i];
        if (i >= 24) {
            var role = row[7] === 0 ? 4 : row[7] === 55 ? 1 : row[7] === 110 ? 3 : 0;
            var wanted = p ? resonanceMoveColors[p.roda[role]] : row[7];
            if (p || clock.wheels[i]) paletteWheel(clock,i,row,wanted,now);
            if (!p && clock.wheels[i] && clock.wheels[i].gain === 1) clock.wheels[i] = null;
            continue;
        }
        if (p) {
            if (i >= 16 && i < 20) {
                var cold = resonanceMix(p.cobFrio[0],p.cobFrio[1],row[3]/200);
                cold = resonanceMix(cold,p.cobFrio[3],resonanceSmooth((row[0]-95)/95));
                resonanceOptics(row,1,[200-cold,200-cold,cold,cold]);
            } else resonanceOptics(row,1,paletteTone(p,i,row));
        }
        if (!clock.from) continue;
        var source = clock.from[i];
        if (i >= 20) resonanceMorphStrobeWhite(row,source,row.slice(),t);
        else for (var c=1;c<=4;c++) row[c] = resonanceMix(source[c],row[c],t);
    }
    clock.last = frame;
    return frame;
}
