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
// O desenho do estado orienta a onda. Cada paleta distribui a segunda cor
// de um modo próprio, sem alterar o relógio do Tap ou a posição dos MOVEs.
function paletteField(id, x, cycle, field) {
    var radius = Math.abs(2*x-1);
    switch (id) {
    case 'majestade': return field*.68 + radius*.64;
    case 'presenca': return field*.74 + x*.42 - cycle*.13;
    case 'gloria': return field*.58 - radius*.53;
    case 'avivamento': return field + (x<.5 ? 0 : .5);
    case 'eternidade': return field*.77 - x*.69;
    case 'graca': return field*.47 + .38*resonanceBreath(cycle*.43+x);
    case 'esperanca': return field*.62 + .48*resonanceBreath(cycle*.72-x*1.6);
    default: return field*.51 + radius*.43;
    }
}
// Profundidade, destaque, peso da secundária no meio-tom e abertura por
// partitura (Rupture a Sanctum). Ouro sobre violeta pede menos curso que
// dois tons de azul. Os valores são independentes do dimmer e do BPM.
var paletteVoices = {
    majestade:  [.52,.92,.12, [1.04,.39,.70,1.06,.55,.62,.73,1,.55,.70]],
    presenca:   [.84,.85,.22, [1.06,.37,.66,1.08,.45,.53,.55,1.08,.44,.62]],
    gloria:     [.96,.91,.65, [1.14,.64,1,1.20,.78,.85,.90,1.12,.80,1]],
    avivamento: [.98,.98,1,   [1.22,.68,1,1.32,.79,.87,.88,1.23,.76,1]],
    eternidade: [.85,.83,.24, [1.12,.41,.75,1.12,.48,.57,.55,1.11,.47,.70]],
    graca:      [.87,.92,.95, [1.15,.58,.87,1.2,.64,.68,.69,1.13,.61,.89]],
    esperanca:  [.87,.98,.85, [1.12,.53,.84,1.15,.64,.72,.76,1.09,.64,.85]],
    santidade:  [.97,1,.48,   [1.16,.64,1,1.18,.76,.76,.84,1.1,.76,1]]
};
function paletteScore(p,index,row,state) {
    var preset=resonanceStates[state], start=preset.colors[0], recipe=p.par;
    var voice=paletteVoices[p.id], width=voice[3][state-10];
    var hue=(Math.abs(row[1]-start[0])+Math.abs(row[2]-start[1])+
        Math.abs(row[3]-start[2]))/preset.colorSpan;
    var phase=lightClamp(.5+(hue-.5)*width);
    var radius=Math.abs(2*index/15-1);
    // Seguir a onda já desenhada pelos PARs. A profundidade nas laterais
    // preserva a simetria das facetas e não introduz outro relógio de cor.
    var depth=voice[0]*(1-phase)*(1-phase);
    var accent=voice[1]*phase*phase*phase;
    var a=phase<.5 ? recipe[0] : recipe[5], b=phase<.5 ? recipe[5] : recipe[1];
    var mix=phase<.5 ? 2*phase : 2*phase-1;
    var color=[];
    for (var i=0;i<3;i++) {
        var tone=a[i]+(b[i]-a[i])*mix;
        tone+=(recipe[1][i]-recipe[5][i])*voice[2]*(1-Math.abs(phase*2-1));
        tone+=(recipe[2][i]-tone)*depth;
        tone+=(recipe[3][i]-tone)*accent;
        color[i]=Math.round(tone+(recipe[2][i]-tone)*.15*radius);
    }
    return color;
}
function paletteTone(p, index, row, time, state, flow) {
    var panel = index >= 20;
    var recipe = panel ? p.painel : p.par;
    var profile = paletteAccents[state] || paletteAccents[0];
    if (!panel && state>=10) {
        var par=paletteScore(p,index,row,state);
        var white=profile[2]*resonanceSmooth((row[4]-profile[0])/(profile[1]-profile[0]));
        if (resonanceStates[state].light!==sanctum) white*=.76;
        par[3]=Math.round(recipe[4][3]*white);
        return par;
    }
    var rgb = row.slice(1,4);
    // A onda cromática usa o relógio da luz e para junto com Estático.
    var x = panel ? (index-20)/3 : index/15;
    time = time || 0;
    var cycle = time/resonanceStates[state].period;
    var field = stagePhase(state,x,cycle,resonanceBreath(time/137),flow);
    var energy = stageContrast[state];
    field = paletteField(p.id, x, cycle, field);
    // Defasagem entre planos e faixas de cor plena, sem diluir todos os tons.
    var wave = resonanceBreath(field + (panel ? .42 : 0));
    var separation = state >= 10 ? 1.6+.55*energy : 1.48;
    var phase = resonanceSmooth((wave-.5)*separation+.5+(rgb[2]-rgb[0])/1800);
    var tone = phase < .5 ? paletteMix(recipe[0],recipe[5],phase*2) :
        paletteMix(recipe[5],recipe[1],phase*2-1);
    var contour = resonanceBreath(field*.63 + x*.58 + (panel ? .25 : 0));
    var depth = resonanceSmooth((contour-.62)/.38);
    tone = paletteMix(tone,recipe[2],depth*(.36+.39*energy));
    // O destaque cruza o degradê em outra direção, inclusive em adoração.
    var ribbon = resonanceSmooth((resonanceBreath(cycle*.41-field*.37+x*.84)-.68)/.32);
    tone = paletteMix(tone,recipe[3],ribbon*(.54+.40*energy));
    if (panel) {
        // Os três últimos estados usam painéis de fundo em luz contínua.
        var crest = state >= 10 ? lightClamp((row[0]-29)/Math.max(26,91*energy)) : state >= 7 ? 0 : lightClamp((row[0]-(state<3?29:25))/(state<3?112:64));
        tone = paletteMix(tone,recipe[3],resonanceSmooth((crest-.25)/.45));
        var mixed = row.slice();
        resonanceMorphStrobeWhite(mixed,[row[0]].concat(tone),[row[0]].concat(recipe[4]),
            resonanceSmooth((crest-.62)/.38));
        return mixed.slice(1,5);
    }
    var accent = resonanceSmooth((row[0]-profile[3])/38);
    tone = paletteMix(tone,recipe[3],accent*(.32+.47*energy));
    var lift = profile[2]*resonanceSmooth((row[4]-profile[0])/(profile[1]-profile[0]));
    var color = paletteMix(tone,recipe[4],lift*.12);
    color[3] = Math.round(recipe[4][3]*lift);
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
function paletteApply(clock, frame, now, time, state) {
    var p = resonancePalettes[clock.id-1];
    var flow = p && state>=10 ? organicFlow(state,time) : null;
    var t = clock.from ? lightColor((now-clock.start)/engineTiming.paletteMs) : 1;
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
                var front = resonanceBreath(stagePhase(state,(i-16)/3,time/resonanceStates[state].period,resonanceBreath(time/137),flow));
                cold = resonanceMix(cold,p.cobFrio[3],resonanceSmooth((row[0]-95)/95)*front);
                cold = resonanceMix(cold,p.cobFrio[2],(1-front)*.44);
                resonanceOptics(row,1,[200-cold,200-cold,cold,cold]);
            } else resonanceOptics(row,1,paletteTone(p,i,row,time,state,flow));
        }
        // Misture antes da troca de paleta, mantendo RGBW válido nos painéis.
        if (p && state>=10 && stageExpression<1) {
            if (i>=16 && i<20) {
                var fixedCold = resonanceMix(p.cobFrio[0],p.cobFrio[1],.5);
                cold = resonanceMix(fixedCold,row[3],stageExpression);
                resonanceOptics(row,1,[200-cold,200-cold,cold,cold]);
            } else if (i>=20) {
                resonanceMorphStrobeWhite(row,[0].concat(p.painel[0]),row.slice(),stageExpression);
            } else {
                for (var j=1;j<=3;j++) row[j]=resonanceMix(p.par[0][j-1],row[j],stageExpression);
            }
        }
        if (!clock.from) continue;
        var source = clock.from[i];
        if (i >= 20) resonanceMorphStrobeWhite(row,source,row.slice(),t);
        else for (var c=1;c<=4;c++) row[c] = resonanceMix(source[c],row[c],t);
    }
    clock.last = frame;
    return frame;
}
