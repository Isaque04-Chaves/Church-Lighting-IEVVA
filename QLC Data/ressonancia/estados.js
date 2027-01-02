// Relógio comum. Os períodos dão cadência semelhante às quatro composições anteriores.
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
    {light:pulse, period:20.736, wave:10.368, pan:0.085, tilt:0.05, anchor:resonanceAltar, prism:"inner", outerColor:resonanceMoveColors.red},
    {light:prisma,    period:14, wave:9, pan:0.075,tilt:0.065,anchor:resonanceAltar, alternate:resonanceSides, route:34, prism:'all', outerColor:resonanceMoveColors.amber},
    {light:vortex,    period:15, wave:10,pan:0.06, tilt:0.06, anchor:resonanceAltar, prism:'outer'},
    {light:tidal,     period:15, wave:11,pan:0.045,tilt:0.035,anchor:resonanceAltar, outerColor:resonanceMoveColors.blue},
    {light:aurora,    period:16, wave:10,pan:0.034,tilt:0.030,anchor:resonanceAltar, alternate:resonanceRoof, route:52},
    {light:eden, period:16, wave:11, pan:0.025, tilt:0.018, anchor:resonanceAltar, outerAnchor:resonanceRoof, outerColor:resonanceMoveColors.amber, prism:"outer", strobeBed:[16,12,112]},
    {light:nebula,    period:15, wave:9, pan:0.021,tilt:0.018,anchor:resonanceAltar, strobeBed:[14,10,128]},
    {light:glory,     period:17, wave:9, pan:0.013,tilt:0.006,    anchor:resonanceRoof, strobeBed:[7,6,100]}
];


function resonanceOptics(row, start, values) {
    for (var i = 0; i < values.length; i++) row[start + i] = Math.round(values[i]);
}
function resonanceColor(first, second, mix) {
    return [resonanceMix(first[0], second[0], mix),
        resonanceMix(first[1], second[1], mix), resonanceMix(first[2], second[2], mix)];
}
// Dimmer PAR, RGB PAR, branco PAR, dimmer COB, proporção de branco frio, acento do estrobo.
// Dois tempos de chamada, resposta e uma abertura a cada quatro segundos.
function pulse(cycle, x, drift, musical) {
    var lane = Math.round(x * 15) % 2;
    var beat = cycle * 2;
    var spacing = musical ? 0.25 : 0.20;
    var first = resonanceAccent(beat, 0.10 + lane * spacing, 0.09, 0.17);
    var reply = resonanceAccent(beat, 0.10 + (1 - lane) * spacing, 0.08, 0.13);
    var lift = resonanceAccent(cycle, 0.80, 0.12, 0.16);
    var hit = first + 0.62 * reply;
    return [120 + 99 * hit + 34 * lift,
        resonanceColor([210, 15, 106], [25, 32, 194], resonanceBreath(cycle + lane * 0.38 + drift * 0.17)),
        6 + 105 * reply + 156 * lift, 96 + 25 * hit + 22 * lift,
        0.37 + 0.18 * lift, Math.max(reply, lift)];
}
function eden(cycle, x, drift) {
    var leaf = resonanceBreath(cycle * 1.43 + x * 1.7 + drift * 0.24);
    var sun = resonanceBreath(cycle - x * 0.58);
    var gold = resonanceSmooth((resonanceBreath(cycle * 0.32 + x * 0.91 - drift * 0.22) - .58)/.42);
    return [145 + 16 * sun + 17 * leaf, resonanceColor([7, 164, 55], [245, 125, 12], gold),
        18 + 30 * leaf + 115 * gold * sun, 136 + 21 * sun, 0.22 + 0.25 * (1 - gold), leaf * sun];
}
// Uma terceira cor atravessa a cena em frases longas, sem reiniciar a fase.
var resonanceTints = [[241,12,113],[202,23,32],[231,39,32],[112,49,174],[19,77,169],
    [31,55,158],[146,19,207],[15,126,70],[215,51,148],[46,31,15]];
function supernova(cycle, x, drift) {
    var radius = Math.abs(2 * x - 1);
    var burst = resonanceAccent(cycle, 0.24 + radius * 0.25, 0.105, 0.17);
    var recoil = resonanceAccent(cycle, 0.79 - radius * 0.16, 0.09, 0.14);
    var compression = resonanceAccent(cycle, 0.15 - radius * 0.14, 0.08, 0.09);
    // Ataque coletivo antes da expansão do núcleo para as bordas.
    var flash = resonanceAccent(cycle, tapPhrases[0].offset, .075, .105);
    burst = Math.max(burst, flash * (1 - .15 * radius));
    return [133 - 56 * compression + 105 * burst + 17 * recoil, resonanceColor([238, 24, 14], [68, 23, 221],
        resonanceBreath(cycle - radius * 0.17 + drift * 0.10)), 5 + 215 * burst * burst + 22 * recoil * recoil,
        62 + 99 * burst * burst, 0.28 + 0.33 * recoil, burst * burst];
}
function voltage(cycle, x, drift, musical) {
    var lane = x < 0.5 ? 0 : 1;
    var skew = lane * (musical ? 0.50 : 0.31 + 0.15 * drift) + (lane ? 1 - x : x) * 0.38;
    var hit = resonanceAccent(cycle, 0.16 + skew, musical ? 0.17 : 0.085, musical ? 0.25 : 0.135);
    var echo = resonanceAccent(cycle, 0.64 + skew, 0.095, 0.16) * (0.44 + 0.2 * drift);
    var current = Math.max(hit, echo);
    return [113 + 119 * current - 21 * resonanceBreath(cycle - skew + .09), resonanceColor([234, 105, 12], [27, 56, 219],
        resonanceBreath(cycle - lane * 0.5 + x * 0.12)), 4 + 192 * hit * hit + 48 * echo * echo,
        64 + 80 * hit * hit + 28 * echo, 0.27 + 0.42 * resonanceBreath(cycle - lane * 0.5), hit * hit];
}
function prisma(cycle, x, drift) {
    var radius = Math.abs(2 * x - 1);
    var fan = resonanceSmooth(resonanceBreath(cycle - radius * 0.42));
    var join = resonanceBreath(cycle + radius * 0.36 + drift * 0.11);
    var focus = resonanceAccent(cycle, 0.55 + radius * 0.10, 0.11, 0.16);
    var accent = Math.max(Math.pow(fan * join, 3), focus * (1 - 0.13 * radius));
    return [145 + 61 * fan, resonanceColor([206, 112, 16], [41, 81, 196], join),
        8 + 162 * accent, 78 + 72 * accent, 0.38 + 0.24 * fan, accent];
}
function vortex(cycle, x, drift, musical) {
    var turn = resonanceBreath(cycle - x * 0.81 + (musical ? 0 : 0.14 * drift));
    var trail = resonanceBreath(cycle - x * 0.81 - 0.22 - drift * 0.05);
    trail += (resonanceBreath(cycle + x*.81 - .22)-trail)*resonanceSmooth(drift);
    var accent = resonanceSmooth((turn * trail - 0.25) / 0.52);
    return [146 + 54 * turn, resonanceColor([34, 156, 104], [72, 37, 158], trail),
        10 + 150 * accent, 82 + 66 * accent, 0.42 + 0.19 * turn, accent];
}
function tidal(cycle, x, drift) {
    var crest = resonanceBreath(cycle - x * 0.75);
    var swell = resonanceBreath(cycle * 0.73 + x * 0.44 + drift * 0.15);
    return [151 + 41 * crest + 8 * swell, resonanceColor([2, 24, 173], [0, 213, 231], .7*crest+.3*swell),
        9 + (151 + 28*swell) * crest * crest * crest, 132 + 33 * swell, 0.43 + 0.19 * crest, crest];
}
function aurora(cycle, x, drift) {
    var curtain = resonanceBreath(cycle + x * 0.47);
    var veil = resonanceBreath(cycle * 0.79 - x * 0.62 + drift * 0.2);
    var tint = resonanceBreath(cycle * 0.61 + x * 1.22);
    var silk = resonanceColor([0,192,88], [0,186,222], veil);
    var dusk = resonanceColor([16,48,231], [156,12,212], curtain);
    return [152 + 21 * curtain + 20 * veil, resonanceColor(silk, dusk, resonanceSmooth(tint)),
        11 + 136 * curtain * curtain + 31 * veil * tint, 138 + 24 * veil, 0.40 + 0.20 * tint, curtain * veil];
}
function nebula(cycle, x, drift) {
    var cloud = resonanceBreath(cycle + x * 1.17);
    var grain = resonanceBreath(cycle * 1.37 - x * 0.73);
    return [150 + 21 * cloud + 11 * grain, resonanceColor([56, 24, 164], [172, 73, 196], resonanceSmooth(drift * 0.25 + grain * 0.75)),
        38 + 119 * cloud * cloud + 18 * grain, 137 + 17 * grain, 0.38 + 0.24 * cloud + 0.06 * drift, 0.72 * cloud + 0.28 * grain];
}
function glory(cycle, x, drift) {
    var rays = resonanceBreath(cycle + x * 0.43);
    var shimmer = resonanceBreath(cycle * 1.31 - x * 0.63 + drift * 0.11);
    return [145 + 14 * rays + 7 * shimmer, resonanceColor([31, 20, 11], [25, 25, 31], shimmer),
        165 + 42 * rays + 22 * shimmer, 136 + 14 * shimmer, 0.23 + 0.24 * resonanceBreath(cycle*.58+x*.66) + 0.06 * drift, 0.65 * rays + 0.35 * shimmer];
}

// Arredonda somente o encontro com o limite, com derivada de 1 até 0.
function resonanceOffset(delta, margin) {
    var magnitude = Math.abs(delta);
    var knee = margin * 0.10;
    if (magnitude <= margin - knee) return delta;
    if (magnitude >= margin + knee) return delta < 0 ? -margin : margin;
    var remaining = margin + knee - magnitude;
    var eased = margin - remaining * remaining / (4 * knee);
    return delta < 0 ? -eased : eased;
}
function resonanceAim(aim, pan, tilt) {
    return {
        pan: aim.pan + resonanceOffset(pan * 20480, aim.panMargin),
        tilt: aim.tilt + resonanceOffset(tilt * 28160, aim.tiltMargin)
    };
}

function supernovaInnerTravelTime(time, route) {
    var roundTrip = 2 * route;
    // Depois da primeira ida e volta, segure os internos na frente durante uma volta dos externos.
    // A pausa começa depois da reabertura dos internos na Frente do Altar.
    var elapsed = Math.max(0, time - (roundTrip + 0.55 * route));
    var interval = 2 * roundTrip;
    var completedPauses = Math.floor(elapsed / interval);
    return time - completedPauses * roundTrip - Math.min(elapsed % interval, roundTrip);
}

// Oito ondas do relógio dos MOVEs. Duas originais, duas de entrada,
// duas com o novo desenho e duas de saída. O Tap continua regendo a fase.
function resonanceFormation(kind, cycles, index, pan, tilt) {
    var step = cycles % 8;
    if (step <= 2) return null;
    var mix = resonanceSmooth(Math.min(step - 2, 8 - step) / 2);
    var outer = index === 0 || index === 3;
    var side = index < 2 ? -1 : 1;
    var pair = outer ? 1 : -1;
    var angle = cycles * 2 * Math.PI;
    var wave = angle - index * Math.PI / 2;
    var swing = Math.sin(angle);
    // Formações relativas a cada memória. A mistura tem derivada nula nas bordas.
    var fan = side * (outer ? 1 : .38);
    var cross = side * pair;
    var depth = Math.cos(angle);
    var x, y;
    if (kind === supernova) {
        // Convergência e explosão, depois cruzamento duplo.
        var spread = resonanceSmooth((swing + 1)/2)*2-1;
        var split = resonanceBreath(cycles/4);
        x = spread * (fan + (cross-fan)*split);
        y = pair * depth * (.48 + .52*split);
    } else if (kind === voltage) {
        // Diagonais em resposta, com a segunda dupla defasada.
        x = cross * Math.sin(angle - pair*.78);
        y = .72*side*x + .28*Math.cos(wave);
    } else if (kind === pulse) {
        var call = .5 + .5*pair*depth;
        x = cross * swing * (.45+.55*call);
        y = pair * depth;
    } else if (kind === prisma) {
        // Patamares suaves sustentam X, leque e W nos extremos.
        var facet = 2*resonanceSmooth(.5+.77*swing)-1;
        var fold = resonanceBreath(cycles/2);
        x = facet*(cross+(fan-cross)*fold);
        y = pair*(.65*facet+.35*depth);
    } else if (kind === vortex) {
        // Reversão contínua pela mudança de excentricidade da órbita.
        x = Math.cos(wave);
        y = Math.sin(wave)*Math.cos(angle/4);
    } else if (kind === tidal) {
        var crest = .65 + .35 * Math.cos(wave / 2);
        x = crest * Math.sin(wave);
        y = (.78+.22*pair)*Math.cos(wave);
    } else if (kind === aurora) {
        x = Math.sin(wave)*(.65+.35*depth);
        y = .64*Math.cos(wave)+.36*pair*swing;
    } else if (kind === eden) {
        x = outer ? fan*swing : .65*Math.sin(wave);
        y = outer ? 0 : .68*Math.cos(wave)+.32*Math.sin(angle*.57);
    } else if (kind === nebula) {
        x = .64*Math.cos(wave)+.22*Math.sin(angle*.63+index);
        y = .58*pair*Math.sin(wave)+.24*Math.cos(angle*.79-index);
        mix *= .72;
    } else { // Glory abre o leque em Pan. Teto já está no limite de Tilt.
        x = fan*(.64*swing+.36*Math.sin(angle*.5));
        y = 0;
        mix *= .72;
    }
    return [pan + (x - pan) * mix, tilt + (y - tilt) * mix];
}

function resonanceRenderMove(row, state, time, index, position, routeTime, flow) {
    if (routeTime === undefined) routeTime = time;
    var preset = resonanceStates[state];
    var outer = index === 0 || index === 3;
    var side = index < 2 ? -1 : 1;
    var phase = time / preset.wave;
    var kind = preset.light;
    // Os pares espelhados respiram com a mesma amplitude nos dois lados.
    var mirrored = kind === supernova || kind === prisma || kind === pulse || kind === glory;
    var pair = outer ? 0 : 1;
    var phrase = resonanceBreath(time / 127 + (mirrored ? pair * 0.25 : index * 0.04));
    if (!mirrored) phase -= index * 0.25;
    if (kind === vortex && !outer) phase = -phase;
    if (kind === tidal) phase += 0.19 * resonanceBreath(time / 41 + index / 4);
    if (kind === nebula) phase += 0.14 * resonanceBreath(time / 31 + index / 3);
    var angle = phase * Math.PI * 2;
    var anchor = position(outer && preset.outerAnchor !== undefined ? preset.outerAnchor : preset.anchor, index);
    if (!anchor) return;
    var exact = kind === supernova || kind === voltage || kind === prisma ? resonanceBreath(phase) : 1;
    var pan = Math.sin(angle) * (mirrored || kind === voltage ? side : 1);
    var tilt = Math.sin(2 * angle);
    if (kind === supernova) {
        // Abre o leque externo enquanto o centro se recolhe.
        if (!outer) pan *= -0.82;
        tilt *= outer ? 1 : 0.65;
    } else if (kind === voltage) {
        // Diagonais alternadas em vez de quatro oitos iguais.
        tilt = 0.7 * Math.sin(angle) * (outer ? 1 : -1) + 0.3 * tilt;
    } else if (kind === pulse) {
        if (!outer) pan = -pan;
        tilt *= outer ? 0.55 : 1;
    } else if (kind === prisma) {
        if (!outer) pan *= -0.6;
        tilt = Math.sin(angle) * (outer ? 0.85 : -0.55);
    } else if (kind === vortex) {
        // Elipses em contrarrotação com abertura vertical variável.
        tilt = Math.cos(angle) * (0.6 + 0.4 * (1 - phrase));
    } else if (kind === tidal) {
        tilt = 0.75 * Math.cos(angle) + 0.25 * tilt;
    } else if (kind === aurora) {
        pan *= 0.55 + 0.45 * phrase;
        tilt = Math.cos(angle);
    } else if (kind === eden) {
        pan = outer ? side * Math.sin(time / preset.wave * Math.PI * 2) : pan * 0.55;
        tilt = Math.cos(angle);
    } else if (kind === nebula) {
        tilt = 0.5 * (tilt + Math.cos(angle));
    } else if (kind === glory) {
        // O Teto pode estar no limite do Tilt. O Pan sustenta a resposta.
        if (!outer) pan = side * 0.45 * Math.sin(angle - Math.PI / 2);
    }
    if (preset.colors && !flow) flow=organicFlow(state,time);
    var formation = preset.colors ? stageMotion(preset,time/preset.wave,index,outer,side,flow) :
        resonanceFormation(kind, time / preset.wave, index, pan, tilt);
    if (formation) {
        pan = formation[0];
        tilt = formation[1];
    }
    var amplitude = preset.colors ? motionExpression : exact * (0.68 + 0.32 * phrase);
    // Desenhos relativos ao mesmo foco. Não alterar roda, prisma ou trajetória protegida.
    var panOffset=pan*preset.pan*amplitude, tiltOffset=tilt*preset.tilt*amplitude;
    var accentGain=0, accentLevel=0;
    if (preset.colors && typeof gesture!=='undefined' && (gesture.kind===2 || gesture.kind===4)) {
        var p=gesture.phase;
        accentGain=resonanceSmooth(p/.28)*resonanceSmooth((1-p)/.28);
        if (gesture.held) accentGain*=gesture.fade;
        var opening=gesture.kind===2;
        var width=opening ? resonanceSmooth((p-(outer ? .075 : 0))/.56) : resonanceSmooth(p/.8);
        var turn=gesture.roll ? .78*.48+.78*.78*.46+gesture.roll : p*.48+p*p*.46;
        var arc=opening ? 1 : Math.sin(Math.PI*2*turn+(outer?0:.62));
        var reach=side*(outer?1:.48)*width;
        panOffset+=(reach*arc*.1-panOffset)*accentGain;
        var rise=opening ? width : width*(.65+.35*Math.cos(Math.PI*2*turn));
        tiltOffset+=((kind===sanctum?0:-.06*rise)-tiltOffset)*accentGain;
        accentLevel=opening ? (outer?255:145) : 64+191*width;
    }
    var aim = resonanceAim(anchor,panOffset,tiltOffset);
    var dimmer = 255;
    if (kind===ignition) {
        // A resposta âmbar segue o ataque principal sem fechar o feixe.
        var spark=time/preset.wave-index*.59/3;
        var fire=resonanceAccent(spark,0,.14,.48);
        fire+=(1-fire)*.54*resonanceAccent(spark,.5,.17,.31);
        dimmer=Math.round(255*(.24+.76*fire));
    }
    if (preset.colors && kind !== ignition) {
        // Respirações em pares sem fechar os quatro feixes.
        var beat = time/preset.wave;
        var lift = kind===echo ? resonanceBreath(beat-(outer ? 0 : .18)) :
            kind===kaleido ? resonanceBreath(beat*2) :
            kind===gravity ? resonanceBreath(beat) : resonanceBreath(beat+index*.21);
        var floor = kind===ember ? .50 : kind===sanctum ? .86 : .68;
        dimmer = Math.round(255*(floor+(1-floor)*lift));
    }
    if (preset.colors) {
        // Contraponto dos painéis. A luz recua em pares, sem alterar os eixos
        // ou fechar o obturador. O gesto do operador continua por cima.
        var pairDepth=outer ? flow.pair : 1-flow.pair;
        var retreat=flow.depth*(1-flow.reach)*(.55+.45*pairDepth);
        var restLevel=outer ? 38 : 68;
        var beam=dimmer*(1-retreat);
        dimmer=resonanceMix(beam,Math.min(beam,restLevel),flow.rest);
    }
    if (accentGain) dimmer=resonanceMix(dimmer,accentLevel,accentGain);
    var secondLook = false, pairedLook = 0;
    if (preset.alternate !== undefined) {
        var alternate = position(preset.alternate, index);
        if (alternate) {
            var travelTime = kind === supernova && !outer ? supernovaInnerTravelTime(routeTime, preset.route) : routeTime;
            var travelPhase = travelTime / preset.route - (kind === voltage ? [0, 0.28, 0.53, 0.81][index] :
                (outer ? 0 : 0.50));
            var fraction = travelPhase - Math.floor(travelPhase);
            var returning = Math.floor(travelPhase) % 2 !== 0;
            // A roda e o prisma só trocam dentro da janela de feixe fechado.
            secondLook = fraction < 0.54 ? returning : !returning;
            // Cada par conta suas próprias chegadas. Só troca de óptica a
            // 54% da viagem, inclusive na volta e na pausa interna da Supernova.
            var visit = Math.floor(travelPhase + 0.46);
            if (secondLook && visit > 0) pairedLook = Math.floor(visit / 2) % 3;
            var start = returning ? alternate : aim;
            var end = returning ? aim : alternate;
            var travel = lightTravel((fraction - 0.40) / 0.29);
            aim = {pan:resonanceMix(start.pan, end.pan, travel), tilt:resonanceMix(start.tilt, end.tilt, travel)};
            var light = fraction < 0.4 ? lightBeam((0.4 - fraction) / 0.13) :
                lightBeam((fraction - 0.82) / 0.18);
            dimmer = Math.round(255 * light);
        }
    }
    var prism = preset.prism === 'all' || (outer ? preset.prism === 'outer' : preset.prism === 'inner');
    resonanceOptics(row, 0, resonancePack(aim.pan, aim.tilt));
    row[5] = dimmer;
    var color = (outer ? preset.outerColor : preset.innerColor) || resonanceMoveColors.white;
    var gobo = 0;
    if (secondLook) {
        if (kind === supernova) {
            prism = !outer;
            color = outer ? resonanceMoveColors.white : resonanceMoveColors.blue;
        }
        if (kind === voltage) color = outer ? resonanceMoveColors.amber : resonanceMoveColors.white;
        // Mesma combinação CH9/10 de GOBO + PRISMA da aba Movimentos.
        if (kind === prisma && outer) prism = false;
        if ((kind === prisma && !outer) || kind === aurora) {
            prism = true;
            gobo = 48;
        }
    }
    var prismValue = prism ? 128 : 0;
    if (pairedLook) {
        var patterned = outer === (pairedLook === 1);
        gobo = patterned ? 48 : 0;
        prismValue = patterned ? 128 : 64;
    }
    resonanceOptics(row, 6, [0, color, gobo, prismValue, prismValue ? 127 : 0, gobo ? 0 : 64, 0]);
}

// Cada entrada descreve a duração do motivo e a fase do primeiro acento.
// A onda dos MOVEs tem sua própria divisão para respeitar os tempos mecânicos.
var tapPhrases = [
    {beats:4, offset:0.24 + 0.25 / 15, move:4}, // Supernova, PARs centrais
    {beats:2, offset:0.16, move:4},             // Voltage, esquerda e direita
    {beats:4, offset:0.05, move:4},             // Pulse, resposta no contratempo
    {beats:4, offset:0.55 + 0.10 / 15, move:4},// Prisma, foco central
    {beats:8, offset:0.5, move:8},              // Vortex
    {beats:4, offset:0.5, move:4},              // Tidal
    {beats:8, offset:0.5, move:8},              // Aurora
    {beats:8, offset:0.5, move:8},              // Eden
    {beats:8, offset:0.5, move:8},              // Nebula
    {beats:16, offset:0.5, move:8}              // Glory
];

// Frações do ciclo da luz, na ordem lógica 01–04. O Tap usa a mesma
// proporção da frase. Os PARs continuam marcando os tempos de referência.
// Nos COBs, a base sustenta parte do pico nos vales sem aumentar o máximo.
var resonanceLayers = [
    //                    COBs                    painéis                 base, contraste
    {cob:[.06,.02,.02,.06], panel:[.09,.04,.04,.09], base:126, depth:.72}, // Supernova
    {cob:[.02,.06,.06,.02], panel:[.12,.08,.08,.12], base:114, depth:.68}, // Voltage
    {cob:[0,.03,0,.03],     panel:[.09,.02,.02,.09],     base:121, depth:.75}, // Pulse
    {cob:[.03,.07,.07,.03], panel:[.10,.02,.02,.10], base:125, depth:.70}, // Prisma
    {cob:[0,.03,.06,.09],   panel:[.09,.06,.03,0],   base:124, depth:.74}, // Vortex
    {cob:[.05,.08,.11,.14], panel:[.11,.13,.15,.17], base:165, depth:.80}, // Tidal
    {cob:[.12,.08,.04,0],   panel:[0,.06,.12,.18],   base:162, depth:.72}, // Aurora
    {cob:[0,.07,.07,0],     panel:[.13,.04,.04,.13], base:157, depth:.76}, // Eden
    {cob:[.02,.11,.05,.14], panel:[.16,.04,.13,.01], base:154, depth:.65}, // Nebula
    {cob:[.06,.02,.02,.06], panel:[.18,.10,.10,.18], base:150, depth:.60}  // Glory
];

// Geometria da cor na linha dos PARs. O painel responde do plano posterior.
// Fases contínuas em ciclos, sem sorteio nem mudança de posição dos feixes.
function stagePhase(state, x, cycle, drift, flow) {
    var radius = Math.abs(2*x-1);
    if (state>=10) {
        // Preserva o contorno do motivo também nas oito paletas alternativas.
        var lane = Math.round(15*x);
        var motif = resonanceStates[state].light(cycle,x,lane,radius);
        if (flow) motif[1]=organicColor(resonanceStates[state].light,flow,x,lane,radius,motif[1]);
        return .32*cycle + .51*motif[1] + .22*motif[0] + .7*x;
    }
    switch (state) {
    case 0: return cycle*.5 - radius*.72 + drift*.18; // expansão do núcleo
    case 1: return cycle*.73 + (x<.5 ? x : 1.5-x) + drift*.17;
    case 2: return cycle + Math.round(15*x)%2*.5 + x*.26;
    case 3: return cycle*.37 + radius*1.47 - drift*.21;
    case 4: return cycle*.64 - x + .15*resonanceBreath(cycle+x);
    case 5: return cycle*.46 + x*.87 - .23*resonanceBreath(cycle-x);
    case 6: return cycle*.34 - x*.71 + .31*resonanceBreath(cycle*.73+x);
    case 7: return cycle*.29 + radius*.57 + .23*resonanceBreath(cycle*1.43+x);
    case 8: return cycle*.23 + x*.61 + .19*resonanceBreath(cycle*.63-x*.44);
    default: return cycle*.19 - radius*.42 + drift*.11;
    }
}

// A tinta original atravessa a linha seguindo a abertura dos fachos.
// A temperatura frontal responde em contraponto sem mudar o nível de rosto.
function stageCompose(values,state,x,cycle,drift,beam,index) {
    var energy = stageContrast[state];
    var phase = stagePhase(state,x,cycle,drift);
    var crest = resonanceBreath(phase + (index>=20 ? .42 : 0));
    if (index>=16 && index<20) {
        values[4] = lightClamp(values[4] + (.5-crest)*(.08+.14*energy));
        return;
    }
    var wash = resonanceSmooth(crest)*(state===2 ? .24 : .19+.48*energy);
    var rgb = resonanceColor(values[1],resonanceTints[state],wash);
    var floor = Math.min(rgb[0],rgb[1],rgb[2]);
    var peak = Math.max(rgb[0],rgb[1],rgb[2]);
    for(var c=0;c<3;c++) {
        var gain = energy*(state===2 ? .74 : .32)*(1-peak/255);
        rgb[c] = Math.round(rgb[c]*(1+gain)-floor*energy*.54);
    }
    values[1] = rgb;
    if (index<16) {
        // Preserva as cristas do Tap e aprofunda os vales.
        var shadow = energy*(1-crest)*(1-beam)*.19;
        values[0] -= Math.max(0,190-values[0])*shadow;
        var whiteFloor = state<5 ? 34 : state<8 ? 100 : 147;
        values[2] *= 1-resonanceSmooth((whiteFloor-values[2])/whiteFloor)*energy*.65;
    } else if (state!==5) {
        values[5] *= .72+.28*beam;
    }
}

function resonanceRender(state, time, rows, position, moveTime, tap, waveTime) {
    if (waveTime === undefined) waveTime = moveTime === undefined ? time : moveTime;
    if (moveTime === undefined) moveTime = time;
    var preset = resonanceStates[state];
    var layers = resonanceLayers[state];
    var cycle = time / preset.period;
    var flow = preset.colors ? organicFlow(state,time) : null;
    var drift = resonanceBreath(time / 137);
    var amount = tap ? resonanceSmooth(tap.blend) : 0;
    var musical = amount ? tap.beat / tapPhrases[state].beats + tapPhrases[state].offset : 0;
    for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        if (i >= 24) {
            resonanceRenderMove(row, state, waveTime, i - 24, position, moveTime, flow);
            continue;
        }
        if (preset.colors) {
            scoreLight(row,state,i,cycle,musical,amount,flow);
            continue;
        }
        // Ordem lógica dos aparelhos; a dispersão espacial depende da ordem física.
        var x = i < 16 ? i / 15 : (i % 4) / 3;
        var delay = i < 16 ? 0 : (i < 20 ? layers.cob[i-16] : layers.panel[i-20]);
        var values = tapLight(state, cycle-delay, musical-delay, x, drift, amount);
        var beam = resonanceBreath(waveTime/preset.wave - Math.floor(x*3.999)*.25);
        stageCompose(values,state,x,cycle-delay,drift,beam,i);
        if (i < 16) {
            resonanceOptics(row, 0, [values[0], values[1][0], values[1][1], values[1][2], values[2]]);
        } else if (i < 20) {
            var cold = 200 * values[4];
            var front = layers.base + (values[3]-layers.base)*layers.depth;
            resonanceOptics(row, 0, [front, 200 - cold, 200 - cold, cold, cold]);
        } else if (preset.strobeBed) {
            // Branco integral com variação contínua só no dimmer.
            var bed = preset.strobeBed;
            resonanceOptics(row, 0, [bed[0] + bed[1] * values[5], 255, 255, 255, bed[2]]);
        } else {
            var accent = values[5];
            var whiteAt = state < 5 ? .65 : .79;
            var blend = resonanceSmooth((accent - .38) / (whiteAt - .38));
            var white = resonanceSmooth((accent - whiteAt) / (1 - whiteAt));
            var rgb = resonanceColor(values[1], resonanceWhite, blend);
            var dimmer = state < 3 ? 29 + 112 * accent : 25 + 64 * accent;
            resonanceOptics(row, 0, [dimmer, rgb[0], rgb[1], rgb[2], 184 * white]);
            // CH6 fica em luz contínua; os acentos são feitos pelo dimmer.
        }
    }
    return rows;
}
