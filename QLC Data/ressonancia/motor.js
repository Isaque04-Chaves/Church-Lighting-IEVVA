// O espelho interno conserva a mistura normal do QLC+. Só este motor escreve as luzes físicas.
function resonanceBlankFrame() {
    return resonanceFixtures.map(function(fixture) {
        return Array.apply(null, Array(fixture[2])).map(function() { return 0; });
    });
}
// O QLC+ 5.2.2 zera os canais HTP antes de misturar os faders no thread do
// universo. getChannelValue pode observar esse intervalo, mesmo com uma cena
// estável. Confere quadros completos consecutivos, sem média nem fade adicional.
function resonanceReadMirror() {
    return resonanceFixtures.map(function(fixture) {
        var values = [];
        for (var channel = 0; channel < fixture[2]; channel++) {
            values.push(Engine.getChannelValue(4, fixture[1] + channel));
        }
        return values;
    });
}
function sameMirror(first, second) {
    for (var i = 0; i < first.length; i++) {
        var a = first[i], b = second[i];
        for (var ch = 0; ch < a.length; ch++) if (a[ch] !== b[ch]) return false;
    }
    return true;
}
var mirrorUnstable = false;
var resonanceStableBase = null;
var resonanceZeroPending = {};
function resonanceReadBase() {
    var sample = resonanceReadMirror();
    var accepted = null;
    for (var attempt = 0; attempt < 3; attempt++) {
        var next = resonanceReadMirror();
        if (sameMirror(sample, next)) {
            accepted = next;
            break;
        }
        sample = next;
    }
    mirrorUnstable = !accepted;
    if (accepted) {
        // Dois snapshots podem coincidir no intervalo HTP zerado. Confirma as
        // quedas para zero também no tick seguinte (40 ms); demais valores passam
        // imediatamente. Estrobo/modos discretos e PAN/TILT não são filtrados.
        for (var fixtureIndex = 0; fixtureIndex < accepted.length; fixtureIndex++) {
            var first = fixtureIndex < 24 ? 0 : 5;
            for (var channelIndex = first; channelIndex <= (first === 0 ? 4 : 5); channelIndex++) {
                var key = fixtureIndex * 6 + channelIndex;
                var previous = resonanceStableBase && resonanceStableBase[fixtureIndex][channelIndex];
                if (accepted[fixtureIndex][channelIndex] === 0 && previous > 0) {
                    if (!resonanceZeroPending[key]) {
                        accepted[fixtureIndex][channelIndex] = previous;
                        resonanceZeroPending[key] = true;
                    } else resonanceZeroPending[key] = false;
                } else resonanceZeroPending[key] = false;
            }
        }
        resonanceStableBase = accepted;
    } else resonanceZeroPending = {};
    // A cena 898 soma apenas CH5. As receitas de branco já fornecem RGB integral.
    return resonanceCopy(resonanceStableBase || resonanceBlankFrame());
}
function resonanceIsStrobe(index) {
    return index >= 20 && index < 24;
}
function resonanceCopy(frame) {
    return frame.map(function(row) { return row.slice(); });
}
function resonancePosition(scene, index) {
    var key = scene * 4 + index;
    if (Object.prototype.hasOwnProperty.call(resonancePositions, key)) return resonancePositions[key];
    var address = scene < 8 ? 47 + 8 * scene : 146 + 8 * (scene - 8);
    var pan = Engine.getChannelValue(2, address + 2 * index);
    var tilt = Engine.getChannelValue(2, address + 2 * index + 1);
    var savedPan = (resonancePanSnapshots[scene] || [])[index];
    var savedTilt = (resonanceTiltSnapshots[scene] || [])[index];
    var x = pan === 50 ? 43520 : savedPan && pan === savedPan[0] ? savedPan[1] : Math.round(53760 - pan * 20480 / 100);
    var y = savedTilt && tilt === savedTilt[0] ? savedTilt[1] : Math.round(4352 + tilt * 28160 / 100);
    var lowerPan = resonanceLimit(index, 0), upperPan = resonanceLimit(index, 1);
    var lowerTilt = resonanceLimit(index, 2), upperTilt = resonanceLimit(index, 3);
    if (lowerPan >= -180 && upperPan <= 180 && lowerPan < upperPan &&
            lowerTilt >= -100 && upperTilt <= 0 && lowerTilt < upperTilt) {
        var minPan = 43520 - upperPan * 10240 / 90;
        var maxPan = 43520 - lowerPan * 10240 / 90;
        x = Math.max(minPan, Math.min(maxPan, x));
        y = Math.max(32512 + lowerTilt * 28160 / 100, Math.min(32512 + upperTilt * 28160 / 100, y));
    } else {
        // Valores fora da faixa na abertura não autorizam uma posição nova.
        return null;
    }
    var panMargin = Math.min(x - Math.max(minPan, 33280), Math.min(maxPan, 53760) - x);
    var tiltMargin = Math.min(y - (32512 + lowerTilt * 28160 / 100), (32512 + upperTilt * 28160 / 100) - y);
    resonancePositions[key] = {pan:x, tilt:y,
        panMargin:Math.max(0, panMargin), tiltMargin:Math.max(0, tiltMargin)};
    return resonancePositions[key];
}
function resonanceLimit(move, axis) {
    var address = 111 + move * 8 + axis * 2;
    return Engine.getChannelValue(2, address) + 256 * Engine.getChannelValue(2, address + 1) - 180;
}
function resonancePack(pan, tilt) {
    var x = Math.round(pan), y = Math.round(tilt);
    return [x >> 8, x & 255, y >> 8, y & 255];
}
function resonanceRest(base, from) {
    return base.map(function(row, index) {
        var next = row.map(function() { return 0; });
        if (index < 16) resonanceOptics(next, 0, [105, 0, 0, 0, 165]);
        else if (index < 20) resonanceOptics(next, 0, [108, 110, 110, 110, 110]);
        else if (index >= 24) {
            resonanceOptics(next, 0, from[index].slice(0, 5));
            next[11] = 64;
        }
        return next;
    });
}

function fullPanelWhite(row) {
    return !row[4] || (row[1] === 255 && row[2] === 255 && row[3] === 255);
}
function resonanceMorphStrobeWhite(mixed, source, target, amount) {
    // O zero desta escala é RGB 255: valores positivos são branco dedicado.
    var white = 255;
    for (var channel = 1; channel <= 3; channel++) {
        var level = resonanceMix(source[channel] + source[4] - 255,
            target[channel] + target[4] - 255, amount);
        mixed[channel] = 255 + Math.min(0, level);
        white = Math.min(white, level);
    }
    mixed[4] = Math.max(0, white);
}

// Calcula uma janela por aparelho, uma única vez por transição.
// Curso normalizado por eixo. A viagem termina antes da reabertura (82%).
function resonanceTravelWindows(fade, target, mode) {
    var windows = [];
    for (var i = 24; i < 28; i++) {
        var a = fade.from[i], b = target[i];
        var dx = (a[0]-b[0])*256 + a[1]-b[1];
        var dy = (a[2]-b[2])*256 + a[3]-b[3];
        var distance = Math.max(Math.abs(dx)/20480, Math.abs(dy)/28160);
        // A onda mais rápida ganha tempo de acompanhamento antes da reabertura.
        var preset = resonanceStates[mode];
        var speed = preset ? Math.min(1, 8 / preset.wave) : 0;
        var duration = 0.44 + 0.14 * Math.sqrt(Math.min(1, distance)) - 0.04 * speed;
        windows.push(duration);
    }
    return windows;
}
// Tempos de luz em ms. Óptica e eixos têm janela própria.
function stageWashProgress(elapsed, mode) {
    var t = lightClamp(elapsed / stageFadeMs[mode]);
    return t*(1.8-.8*t);
}
function stageTravelMs(continuous, mode) {
    return continuous ? engineTiming.continuousMs : engineTiming.protectedMs + engineTiming.protectedExtraMs*(1-stageContrast[mode]);
}
// Uma passagem por troca. Ritmos próximos mantêm o desenho do destino;
// um salto grande também muda quem toma a frente. Só os 24 aparelhos de luz.
function stagePassage(previous, next, style) {
    if (previous < 0 || next < 0 || previous === next) return null;
    var change = stageContrast[next] - stageContrast[previous];
    var direction = Math.max(-1, Math.min(1, change * 1.8));
    var kind = resonanceStates[next].light;
    var depth = [1, .34, .44, .78, .44][style];
    var plan = [];
    for (var i = 0; i < 24; i++) {
        var x = i < 16 ? i / 15 : (i % 4) / 3;
        var side = 2*x - 1, radius = Math.abs(side), center = 1 - 2*radius;
        var shape;
        if (kind === rupture) shape = center;
        else if (kind === ignition) shape = 1 - 2*Math.abs(2*radius - 1);
        else if (kind === echo) shape = -side;
        else if (kind === kaleido) shape = Math.cos(4*Math.PI*radius);
        else if (kind === pendulum) shape = side;
        else if (kind === gravity) shape = -center;
        else if (kind === rain) shape = Math.cos(i*2.4);
        else if (kind === horizon) shape = -side;
        else if (kind === ember) shape = Math.sin(3*Math.PI*x);
        else if (kind === sanctum) shape = -center;
        else shape = next % 2 ? side : center;

        // Na subida, centro e fundo abrem caminho. Na descida as laterais
        // se recolhem antes do núcleo. A frente acompanha sem varrer rostos.
        var lead = i < 16 ? .56*shape + .35*direction*center :
            i < 20 ? -.23*direction : .63*direction + .26*shape;
        plan.push(depth*lead);
    }
    return plan;
}

// Mesma decisão de viagem e relógio nos simuladores e na função 960.
function stageTransition(previous, next, frame, now, style, interrupted) {
    var a = resonanceStates[previous], b = resonanceStates[next];
    var continuous = !!(a && b && !interrupted && a.anchor === b.anchor &&
        a.outerAnchor === b.outerAnchor && a.alternate === undefined &&
        b.alternate === undefined && a.prism === b.prism);
    var washMs = [0,260,3600,2100,1750][style];
    var travel = !b ? engineTiming.returnMs : !a ? engineTiming.entryMs : stageTravelMs(continuous,next);
    return {from:resonanceCopy(frame), start:now, style:style, washMs:washMs,
        length:Math.max(washMs,travel), live:!!(a && b), continuousMoves:continuous,
        protectMoves:!continuous, passage:stagePassage(previous,next,style)};
}
function stageBlend(fade, frame, mode, now, progress) {
    if (!fade.windows && !fade.continuousMoves) fade.windows = resonanceTravelWindows(fade,frame,mode);
    var elapsed = now-fade.start;
    var wash = fade.washMs ? lightClamp(elapsed/fade.washMs) :
        fade.live ? stageWashProgress(elapsed,mode) : progress;
    return resonanceMorph(fade.from,frame,progress,fade.continuousMoves,fade.protectMoves,
        fade.windows,wash,fade.style,fade.passage);
}
// Somente o plano de cor e luz. A viagem em 16 bits e a janela de troca
// de óptica continuam sempre no relógio protegido da transição.
function stageWash(t,index,style) {
    if (!style || index>=24) return t;
    if (style===1) return 1-(1-t)*(1-t); // Direta, ataque à frente.
    if (style===3) {
        // Duas respirações com um breve repouso no vale de luz.
        return .5*resonanceSmooth(t/.42)+.5*resonanceSmooth((t-.56)/.44);
    }
    var radius=index<16 ? Math.abs(2*index-15)/15 : Math.abs(2*(index%4)-3)/3;
    // Imersiva vem do fundo para o centro. Expansiva abre em sentido inverso.
    var delay=style===2 ? (index>=20 ? 0 : index<16 ? .06+.26*(1-radius) : .34) :
        .40*radius+(index<16 ? 0 : index<20 ? .04 : .09);
    return lightClamp((t-delay)/(style===2 ? .66 : .51));
}
function resonanceMorph(from, to, fraction, continuousMoves, protectMoves, windows, washProgress, style, passage) {
    var overall = washProgress === undefined ? fraction : washProgress;
    var motion = lightTravel(fraction);
    return from.map(function(source, index) {
        var target = to[index];
        var wash = stageWash(overall,index,style);
        // |lead| < 1 garante percurso monotônico. A pausa da Suspensa,
        // o primeiro quadro e a chegada permanecem nos mesmos instantes.
        if (passage && index < 24) wash += passage[index]*wash*(1-wash);
        var amount = resonanceSmooth(wash), color = lightColor(wash);
        if (index < 24 && wash >= 1) return target;
        var progress = index < 24 ? wash : fraction;
        var level = index < 24 ? amount : resonanceSmooth(fraction);
        var mixed = source.map(function(value, channel) {
            if (channel === (index < 24 ? 0 : 5))
                return lightLevel(value, target[channel], level, lightFamily(index));
            if (index < 24 && channel < 5) {
                // Os COBs mantêm uma soma constante de quentes e frios.
                return resonanceMix(value, target[channel], index < 16 ? color : amount);
            }
            return progress < 0.5 ? value : target[channel];
        });
        if (resonanceIsStrobe(index) && fullPanelWhite(source) && fullPanelWhite(target) && (source[4] > 0 || target[4] > 0)) {
            resonanceMorphStrobeWhite(mixed, source, target, amount);
        }
        if (index >= 24) {
            var discreteChanged = source.slice(6).some(function(value, i) { return value !== target[i + 6]; });
            var movement = source.slice(0, 4).some(function(value, i) { return value !== target[i]; });
            if (discreteChanged || (!continuousMoves && (movement || protectMoves))) {
                // Fecha o feixe antes do trajeto, espera a posição e só então reabre.
                // A troca discreta não deve trocar a curva no meio de um trajeto contínuo.
                var travel = continuousMoves ? motion :
                    lightTravel((fraction - 0.22) / (windows ? windows[index - 24] : 0.51));
                var pan = resonanceMix(source[0] * 256 + source[1], target[0] * 256 + target[1], travel);
                var tilt = resonanceMix(source[2] * 256 + source[3], target[2] * 256 + target[3], travel);
                resonanceOptics(mixed, 0, resonancePack(pan, tilt));
                mixed[5] = fraction < 0.22 ? Math.round(source[5] * lightBeam(1 - fraction / 0.22)) :
                    fraction < 0.82 ? 0 : Math.round(target[5] * lightBeam((fraction - 0.82) / 0.18));
            } else if (continuousMoves) {
                resonanceOptics(mixed, 0, resonancePack(
                    resonanceMix(source[0] * 256 + source[1], target[0] * 256 + target[1], motion),
                    resonanceMix(source[2] * 256 + source[3], target[2] * 256 + target[3], motion)));
            }
        } else if (source.slice(5, index < 16 ? 8 : source.length).some(function(value, i) {
            return value !== target[i + 5];
        })) {
            // Mudanças de estrobo/programa fecham o dimmer. A borda dos PARs tem controle separado.
            mixed[0] = wash < 0.25 ? lightLevel(source[0], 0, resonanceSmooth(wash / 0.25), lightFamily(index)) :
                wash < 0.52 ? 0 : lightLevel(0, target[0], resonanceSmooth((wash - 0.52) / 0.48), lightFamily(index));
        }
        if (style===3 && (index<16 || index>=20 && index<24))
            mixed[0] = Math.round(mixed[0]*(1-(index<16 ? .48 : .72)*resonanceBreath(wash)));
        return mixed;
    });
}
function resonanceWrite(frame) {
    for (var i = 0; i < frame.length; i++) {
        var row = frame[i], previous = resonanceOutput[i];
        for (var channel = 0; channel < row.length; channel++) {
            if (row[channel] !== previous[channel]) {
                Engine.setFixture(resonanceFixtures[i][0], channel, row[channel]);
            }
        }
    }
    resonanceOutput = frame;
}
function resonanceApplyMaster(frame, intensity) {
    if (intensity === 1) return frame;
    var scaled = resonanceCopy(frame);
    for (var i = 0; i < scaled.length; i++) {
        // Todos os aparelhos têm dimmer dedicado. Preserva RGBW e a temperatura escolhida.
        var dimmer = i < 24 ? 0 : 5;
        scaled[i][dimmer] = Math.round(scaled[i][dimmer] * intensity);
    }
    return scaled;
}
function resonanceMasterValue() {
    var cult = Engine.getFunctionAttribute(968, 4);
    var page = Engine.getFunctionAttribute(969, 4);
    if (cult === page) return cult;
    // Cada barra tem um atributo próprio. O último valor diferente do publicado vence.
    if (page !== resonanceMaster && cult === resonanceMaster) {
        Engine.setFunctionAttribute(968, 128, page);
        Engine.setFunctionAttribute(968, 4, page);
        return page;
    }
    Engine.setFunctionAttribute(969, 128, cult);
    Engine.setFunctionAttribute(969, 4, cult);
    return cult;
}
function resonanceStateCode(mode) {
    return mode < 0 ? 0 : mode + 1;
}
// Canais livres nos bancos internos existentes, sem ampliar o universo.
var scoreIndicators = [[47,10],[47,11],[46,0],[46,2],[46,6],[46,7],[46,8],[46,10],[46,11],[45,9]];
function writeIndicator(id,value) {
    if (id<=10) Engine.setFixture(47,id-1,value);
    else {
        var target = scoreIndicators[id-11];
        Engine.setFixture(target[0],target[1],value);
    }
}
function resonanceFeedback(code, progress, paused, now) {
    // O heartbeat alterna dois bytes que representam a mesma condição na interface.
    var encoded = Math.min(255, Math.ceil(code * 255 / (2 * resonanceStop - 1)) + (Math.floor(now / 400) % 2));
    var values = [encoded, Math.round(progress * 255), paused ? 255 : 0];
    // A console nativa recebe um indicador por botão (0 inativo, 1 transição, 2 ativo).
    var selected = code > resonanceStop ? code - resonanceStop : code;
    var indicator = selected === resonanceStop ? 0 : selected;
    var indicatorValue = code > resonanceStop ? 128 : 255;
    if (indicator !== resonanceIndicator || indicatorValue !== resonanceIndicatorValue) {
        if (resonanceIndicator && resonanceIndicator !== indicator) writeIndicator(resonanceIndicator,0);
        if (indicator) writeIndicator(indicator,indicatorValue);
        resonanceIndicator = indicator;
        resonanceIndicatorValue = indicatorValue;
    }
    for (var i = 0; i < values.length; i++) {
        if (values[i] !== resonanceFeedbackLast[i]) {
            Engine.setFixture(46, 3 + i, values[i]);
            resonanceFeedbackLast[i] = values[i];
        }
    }
}

// Compõe só as cores de Culto sobre a entrada nativa de 700 ms.
// A posição, o brilho geral, a borda e os programas continuam independentes.
function worshipBlend(base, fade, now) {
    var t = lightClamp((now-fade.start)/worshipDurations[fade.id-1]);
    var mix = [lightColor(t), lightEaseOut(t), resonanceSmooth(t),
        lightTravel(t), 0.5*(lightEaseOut(t)+t), 0.5*(lightEaseIn(t)+lightColor(t))][fade.id-1];
    for (var i=0;i<24;i++) {
        if (i>=20 && fullPanelWhite(base[i]) && fullPanelWhite(fade.from[i])) resonanceMorphStrobeWhite(base[i],fade.from[i],base[i].slice(),mix);
        else for (var ch=1;ch<=4;ch++) base[i][ch]=resonanceMix(fade.from[i][ch],base[i][ch],mix);
    }
    return t>=1;
}

// Acentos temporizados pelo motor, independentes de pointerup ou conexão.
var gesture = {phase:0, last:0, kind:0, start:0, strength:0};
var impact = {phase:0, last:0, kind:0, start:0, strength:0};
function liveUpdate(now, dt, black) {
    var target = Engine.getFunctionAttribute(1100,2);
    if (target >= 0 && target <= 100)
        expression += Math.max(-dt*1.6, Math.min(dt*1.6,target/100-expression));
    updateAccent(gesture,Engine.getFunctionAttribute(1100,3),now,black);
    updateAccent(impact,Engine.getFunctionAttribute(1100,4),now,black);
    var k=gesture.kind;
    stageExpression = k===3 ? expression*(1-.95*gesture.strength) : expression;
    // Ampliar os MOVEs sem alterar a mistura cromática da composição.
    motionExpression = k===2 || k===4 ? expression+(1-expression)*gesture.strength : stageExpression;
    return target;
}
function updateAccent(gesture,command,now,black) {
    // Só o início arma o acento. Renovações atrasadas nunca o reativam.
    if (command !== gesture.last) {
        gesture.last = command;
        if (command>=17 && command<=20) {
            gesture.kind=command-16;
            gesture.start=now;
            gesture.held=true;
            gesture.until=now+1100;
            gesture.release=0;
        } else if (gesture.held && !gesture.release && (command===32 || command===40)) {
            gesture.until=now+1100;
        } else if (command===0 && gesture.held && !gesture.release) {
            gesture.until=now;
        } else if (command<16 && command%8>=1 && command%8<=4) {
            // O toque completa o pulso desde o primeiro contato, sem repetir o ataque.
            if (!gesture.held || gesture.kind!==command%8 || gesture.release) gesture.start=now;
            gesture.kind=command%8;
            gesture.held=false;
            gesture.release=0;
        }
    }
    var k=gesture.kind, t=now-gesture.start;
    gesture.roll=0;
    gesture.returning=false;
    var end=[0,620,2200,2600,4200][k];
    var attack=[1,100,180,420,180][k];
    if (black || resonanceMode<10) gesture.kind=0;
    if (gesture.kind && gesture.held) {
        if (!gesture.release && now>=gesture.until) gesture.release=now;
        var age=(gesture.release || now)-gesture.start;
        var tail=gesture.release ? (now-gesture.release)/[1,850,1450,1650,1800][k] : 0;
        // Após a primeira abertura, o leque respira e a varredura volta a crescer.
        // A soltura congela a fase e deixa o ganho devolver os focos à composição.
        var peak=k===2 ? .62 : k===4 ? .78 : 1;
        var after=age-peak*end;
        gesture.phase=Math.min(age/end,peak);
        if (after>0 && (k===2 || k===4)) {
            var cycle=after/(k===2 ? 3200 : 4400);
            var wave=.5-.5*Math.cos(2*Math.PI*cycle);
            gesture.phase=peak-(k===2 ? .48 : .44)*wave;
            // Ao respirar, a crista do Crescendo continua avançando em vez
            // de reproduzir o ataque de trás para frente a cada ciclo.
            if (k===4) gesture.roll=cycle;
        }
        gesture.fade=1-resonanceSmooth(tail);
        gesture.returning=tail>0;
        gesture.strength=resonanceSmooth(age/attack)*gesture.fade;
        if (tail>=1) gesture.kind=0;
    } else if (gesture.kind) {
        // Duração original do toque curto.
        if (t>=end) gesture.kind=0;
        gesture.phase=lightClamp(t/end);
        var releaseMs=[1,420,600,680,850][k];
        gesture.returning=t>end-releaseMs;
        gesture.strength=resonanceSmooth(t/attack)*resonanceSmooth((end-t)/releaseMs);
    }
    if (!gesture.kind) {
        gesture.held=false;
        gesture.phase=gesture.strength=0;
    }
}
// Relevo espacial da partitura, da esquerda (-1) à direita (+1).
// O mesmo desenho rege o rastro do Impacto, a frente, o repouso e a onda.
function accentShape(mode,x) {
    var side=2*x-1, radius=Math.abs(side);
    switch(mode) {
    case 10: return 2*radius-1;                    // Rupture: bordas
    case 11: return side;                          // Ignition: ascensão lateral
    case 12: return Math.cos(4*Math.PI*x);         // Echo: dois retornos
    case 13: return -Math.cos(6*Math.PI*x);        // Kaleido: três facetas
    case 14: return Math.sin(2*Math.PI*x);         // Pendulum: contrapesos
    case 15: return 1-2*radius*radius;             // Gravity: massa central
    case 16: return Math.sin(10*Math.PI*x);        // Rain: gotas intercaladas
    case 17: return -side;                         // Horizon: varredura inversa
    case 18: return -Math.cos(3*Math.PI*radius);  // Ember: brasas em pares
    case 19: return 1-2*radius;                    // Sanctum: arco central
    }
    return 0;
}

// Relógio local do acento. O TAP e a fase da composição continuam livres.
function accentLight(row,index,level,k,gain) {
    var x=index<16 ? index/15 : (index%4)/3;
    var radius=Math.abs(2*x-1), p=gesture.phase;
    var peak, white, target;
    var shape=accentShape(resonanceMode,x);
    if (k===2) {
        // Crista branca estreita do centro às pontas.
        var front=1.6*p;
        // Preservar o disparo central e a chegada às pontas.
        front+=.25*shape*Math.sin(Math.PI*lightClamp(front))*
            resonanceSmooth((front-.22)/.27);
        var delta=radius-front;
        peak=Math.exp(-12*delta*delta);
        var trail=resonanceSmooth((front-radius+.18)/.42);
        // Um segundo reflexo, mais estreito, passa pela região aberta.
        var wake=trail*Math.exp(-31*(delta+.37)*(delta+.37));
        white=peak*peak+.24*wake;
        target=28+98*trail+180*peak+36*wake;
    } else {
        // Onda acelerada. Os setores se unem no clímax.
        var rise=resonanceSmooth((p+.12*shape*Math.sin(Math.PI*lightClamp(p/.78)))/.78);
        var wave=gesture.roll ? 3.3+gesture.roll*3 : .5+1.25*p+3*p*p;
        var pulse=resonanceBreath(wave+.62*radius-.14*x+.31*shape);
        peak=rise+(1-rise)*pulse;
        white=.32*peak*peak+.68*rise*rise;
        target=45+210*peak;
    }
    var amount=lightClamp(white*gain);
    if(index<16) {
        // Somar somente W, mantendo o RGB e o branco já presente.
        row[4]=resonanceMix(row[4],255,amount*.8);
    } else {
        // Painéis exigem RGB pleno antes de W. Clarear sem trocar o matiz.
        var blend=Math.min(1,amount/.75);
        for(var j=1;j<=3;j++) row[j]=resonanceMix(row[j],255,blend);
        if(amount>.75) row[4]=resonanceMix(row[4],190,(amount-.75)*4);
    }
    return resonanceMix(level,Math.min(255,target),gain);
}
function liveFrame(frame,clock) {
    var k = gesture.kind, gain = gesture.strength;
    var flash = Math.max(k===1 ? gain : 0, impact.strength);
    var returning=(k===1 && gain>impact.strength ? gesture : impact).returning;
    if (stageExpression===1 && !gain && !flash) return;
    // Trocar a paleta no meio de um acento deve partir da cor de base.
    // Sem esta separação o Impacto ficava impresso na próxima mistura.
    if (clock && clock.last===frame) clock.last=resonanceCopy(frame.slice(0,24));
    for (var i=0;i<24;i++) {
        var row = frame[i];
        var floor = i<16 ? 126 : i<20 ? 108 : 12;
        var level = resonanceMix(floor,row[0],stageExpression);
        if (i<16) row[4] = resonanceMix(0,row[4],stageExpression);
        if ((k===2 || k===4) && gain>0 && (i<16 || i>=20))
            level=accentLight(row,i,level,k,gain);
        if (k===3 && gain>0 && (i<16 || i>=20)) {
            // Suspensão recolhe a periferia e silencia o fundo, inclusive
            // com Expressão a zero. A frente de fala permanece disponível.
            var rest=i<16 ? 112-60*Math.abs(2*i-15)/15+38*accentShape(resonanceMode,i/15) : 3;
            level=resonanceMix(level,rest,gain);
        }
        // Um pulso RGBW antes do master. Preserva frente, óptica e shutter.
        if (flash>0 && (i<16 || i>=20)) {
            // Ataque simultâneo. Na cauda, os painéis cedem primeiro.
            // A partitura determina onde fica a última faixa de branco.
            var hit=flash;
            if (returning) hit+=flash*(1-flash)*(i<16 ? .94*accentShape(resonanceMode,i/15) : -.85);
            level = resonanceMix(level,255,hit);
            if (i<16) {
                for (var ch=1;ch<=4;ch++) row[ch]=resonanceMix(row[ch],255,hit);
            } else {
                // O branco dedicado dos painéis só entra após saturar o RGB.
                resonanceMorphStrobeWhite(row,row,[255,255,255,255,255],hit);
            }
        }
        row[0] = level;
    }
}

// A frente usa a cena de Culto. Sem frente acesa, tomar a luz da
// ressonância antes dos acentos para nunca congelar o branco do Impacto.
var front = {enabled:false, held:null, from:null, travel:null, start:0};
function prepareFront(base, frame, now) {
    if (front.enabled === !!front.held) return;
    front.from = resonanceCopy(resonanceComposed.slice(16,20));
    front.travel = resonanceCopy(resonanceComposed.slice(25,27));
    front.start = now;
    front.held = null;
    if (!front.enabled) return;
    var rows = base.slice(16,20);
    var lit = rows.some(function(r) { return r[0] && (r[1] || r[2] || r[3] || r[4]); });
    front.held = resonanceCopy(lit ? rows : frame.slice(16,20));
}
// Ministro é a memória 0. Os dois eixos usam a precisão e os limites
// do editor. Não enviar uma cena de Culto, que também moveria os laterais.
function ministerFocus(frame, now) {
    var t = front.travel ? lightClamp((now-front.start)/engineTiming.protectedMs) : 1;
    if (t===1) front.travel = null;
    if (!front.held && !front.travel) return;
    for (var i=1; i<=2; i++) {
        var row = frame[24+i] = frame[24+i].slice();
        var pose = front.held ? resonancePosition(0,i) : null;
        if (front.held && !pose) {
            row[5] = 0;
            resonanceOptics(row,0,front.travel ? front.travel[i-1].slice(0,4) : resonanceComposed[24+i].slice(0,4));
            continue;
        }
        var pan = pose ? pose.pan : row[0]*256+row[1];
        var tilt = pose ? pose.tilt : row[2]*256+row[3];
        if (front.travel) {
            var source = front.travel[i-1];
            var travel = lightTravel((t-.22)/.51);
            pan = resonanceMix(source[0]*256+source[1],pan,travel);
            tilt = resonanceMix(source[2]*256+source[3],tilt,travel);
            // Fechar antes de cruzar o salão e reabrir após acomodação.
            row[5] = t<.22 ? Math.round(source[5]*lightBeam(1-t/.22)) :
                t<.82 ? 0 : Math.round(row[5]*lightBeam((t-.82)/.18));
        }
        resonanceOptics(row,0,resonancePack(pan,tilt));
    }
}
// Depois da transição entre cenas e antes do geral e do blackout.
function protectFront(frame, now) {
    if (resonanceMode < 0) {
        front.held = front.from = front.travel = null;
        return;
    }
    var t = front.from ? resonanceSmooth((now-front.start)/750) : 1;
    if (t===1) front.from = null;
    if (!front.held && !front.travel) return;
    // O quadro pode pertencer ao histórico da paleta.
    frame = frame.slice();
    ministerFocus(frame,now);
    if (!front.held && !front.from) return frame;
    for (var i=0; i<4; i++) {
        var row = (front.held ? front.held[i] : frame[16+i]).slice();
        if (front.from) for (var j=0; j<5; j++)
            row[j] = resonanceMix(front.from[i][j], row[j], t);
        row[5] = row[6] = row[7] = 0;
        frame[16+i] = row;
    }
    return frame;
}

Engine.stopOnExit(false);
var resonanceOutput = resonanceBlankFrame();
var resonancePositions = {};
var resonanceComposed = resonanceBlankFrame();
var resonanceMaster = 255;
var resonanceFeedbackLast = [];
var resonanceIndicator = 0, resonanceIndicatorValue = 0;
var resonanceMode = -1, resonanceTime = 0, resonanceMoveTime = 0;
var speedTarget = 1, resonanceSpeed = 1, speedFrom = 1, speedElapsed = engineTiming.speedRampSeconds;
var speedFeedback = -1;
var tap = tapClock();
var palette = paletteClock();
var memory = stageMemory(Engine.getFunctionAttribute(1100,1));
Engine.setFunctionAttribute(982, 2, 0);
var resonanceFade = null, resonanceService = null, resonanceBaseline = null;
// A onda local pode recuperar a fase após atraso. Os deslocamentos entre
// focos ficam no relógio da óptica para respeitar a janela de feixe fechado.
var resonanceWaveTime = 0;
var resonanceLast = Date.now();
gesture.last = Engine.getFunctionAttribute(1100,3);
impact.last = Engine.getFunctionAttribute(1100,4);
// Use atributos da função sem aparelhos para que a leitura durante a mistura
// do Loopback não recupere um pedido antigo. Ignore valores salvos no arquivo.
var resonanceRequest = 0;
Engine.setFunctionAttribute(982, 3, 0);
Engine.setFunctionAttribute(982, 5, 0);
var worshipRequest = Engine.getFunctionAttribute(992,3), worshipFade = null;
var resonanceBlackout = false, resonanceGuard = 0, resonanceArmAt = 0;
function readTempo(now, dt) {
    tapUpdate(tap, Engine.getFunctionAttribute(982, 5), now, dt);
    tapDisplay(tap, now);
    var requestedPercent = tap.period ? 100 : tap.manual;
    if (speedTarget !== requestedPercent / 100) {
        speedFrom = resonanceSpeed;
        speedTarget = requestedPercent / 100;
        speedElapsed = 0;
    }
    // Confirma a seleção em todas as abas, inclusive após reconexão.
    // Dois bytes por nível mantêm o monitor atualizado quando o QLC+ troca de aba.
    var speedByte = Math.ceil((tap.period ? 0 : requestedPercent) * 255 / 132) + Math.floor(now / 400) % 2;
    if (speedFeedback !== speedByte) {
        Engine.setFixture(46, 1, speedByte);
        speedFeedback = speedByte;
    }
}

function blendWorshipCue(base, black, now) {
    var cue = Engine.getFunctionAttribute(992,3);
    if (cue !== worshipRequest) {
        worshipRequest = cue;
        var cueId = cue % 16;
        // A devolução de Ressonância já tem sua própria transição de 2,6 s.
        worshipFade = !black && !resonanceFade && !resonanceService && resonanceMode < 0 &&
            cueId>=1 && cueId<=6 ? {id:cueId, start:now, from:resonanceCopy(resonanceComposed)} : null;
    }
    if (black || resonanceMode>=0 || resonanceFade || resonanceService) worshipFade=null;
    if (worshipFade && worshipBlend(base,worshipFade,now)) worshipFade=null;
}

function activateState(command, now, restored) {
    var previousState = resonanceMode;
    if (previousState < 0) {
        for (var effect = 0; effect < resonanceEffectFunctions.length; effect++) {
            var functionId = resonanceEffectFunctions[effect];
            if (Engine.isFunctionRunning(functionId)) Engine.stopFunction(functionId);
        }
    }
    gesture.kind = impact.kind = 0;
    var incoming = resonanceStates[command - 1];
    var style = restored ? restored.style : incoming.colors ? stageStyle() : 0;
    resonanceFade = stageTransition(previousState,command-1,resonanceComposed,now,style,!!resonanceFade);
    resonanceMode = command - 1;
    if (previousState < 0) resonanceTime = resonanceMoveTime = resonanceWaveTime = 0;
    depthStart = resonanceTime;
    resonancePositions = {};
    resonanceArmAt = now + engineTiming.armMs;
    resonanceService = null;
}

// Só os 24 aparelhos de luz participam da detecção manual. O espelho
// pode mudar após a leitura, por isso a referência é uma cópia independente.
function captureLightBase(base) {
    if (resonanceBaseline && sameMirror(resonanceBaseline, base)) return resonanceBaseline;
    return resonanceCopy(base.slice(0, 24));
}
function resolveCommands(base, black, now) {
    var request = Engine.getFunctionAttribute(982, 3);
    // Preserva 0/16 (devolução), 1..10 e 11 (parada interna).
    // A segunda série usa 33..42 e 65..74 sem colisão com os pulsos antigos.
    var bypass = request !== resonanceRequest && (request===0 || request===16);
    if (black !== resonanceBlackout) {
        Engine.setBlackout(black);
        resonanceBlackout = black;
    }
    // O Blackout mantém a composição em curso. Parada e devolução continuam disponíveis.
    var restored=takeStageMemory(black || request!==resonanceRequest);
    if (restored) {
        activateState(restored.mode+1,now,restored);
    } else if (request !== resonanceRequest) {
        var command = request >= 32 ? 10 + request % 32 : request % 16;
        if (request < 32 && command === 11) command = resonanceStop;
        if (!black && command >= 1 && command < resonanceStop && command - 1 !== resonanceMode) {
            rememberStage();
            activateState(command, now);
        } else if (command === resonanceStop && resonanceMode >= 0) {
            rememberStage();
            resonanceService = resonanceRest(base, resonanceComposed);
            resonanceBaseline = captureLightBase(base);
            resonanceGuard = 0;
            resonanceFade = {from:resonanceCopy(resonanceComposed),start:now,length:engineTiming.serviceMs};
            resonanceMode = -1;
        }
    }
    resonanceRequest = request;

    var watchBase = resonanceMode >= 0 ? now >= resonanceArmAt : resonanceService && !resonanceFade;
    if (!black && watchBase) {
        if (!resonanceBaseline || !sameMirror(resonanceBaseline, base)) resonanceGuard++;
        else resonanceGuard = 0;
        if (resonanceGuard > 5) bypass = true;
    } else {
        if (resonanceMode >= 0) resonanceBaseline = captureLightBase(base);
        resonanceGuard = 0;
    }
    if (bypass) {
        if (resonanceMode >= 0 || resonanceService || resonanceFade) {
            rememberStage();
            resonanceFade = {from:resonanceCopy(resonanceComposed), start:now, length:engineTiming.returnMs};
            resonanceMode = -1;
            resonanceService = null;
        }
    }
}

function advanceClocks(dt, elapsed) {
    speedElapsed = Math.min(engineTiming.speedRampSeconds, speedElapsed + dt);
    resonanceSpeed = speedElapsed >= engineTiming.speedRampSeconds ? speedTarget :
        speedFrom + (speedTarget - speedFrom) * resonanceSmooth(speedElapsed / engineTiming.speedRampSeconds);
    if (resonanceMode >= 0) {
        resonanceTime += dt * resonanceSpeed * resonanceTempo;
        // Preserva a janela de viagem e troca de óptica dos MOVEs em Intensa.
        var moveRate = Math.min(1, resonanceSpeed);
        if (tap.blend > 0) {
            var syncedRate = tapMoveRate(tap, resonanceMode, resonanceMoveTime, dt);
            moveRate += (syncedRate - moveRate) * resonanceSmooth(tap.blend);
        }
        resonanceMoveTime += dt * moveRate * resonanceTempo;
        resonanceWaveTime += elapsed * moveRate * resonanceTempo;
    }
}

function composeStage(base, now) {
    paletteSelect(palette, Engine.getFunctionAttribute(982, 2), now, resonanceMode >= 0);
    if (Engine.getFunctionAttribute(992, 4) !== palette.id) {
        Engine.setFunctionAttribute(992, 128, palette.id);
        Engine.setFunctionAttribute(992, 4, palette.id);
    }
    var frame = resonanceService || base;
    if (resonanceMode >= 0) {
        frame = resonanceRender(resonanceMode, resonanceTime, resonanceBlankFrame(), resonancePosition, resonanceMoveTime, tap, resonanceWaveTime);
        // Atenuar antes das proteções da roda, sem reabrir fachos em deslocamento.
        if (resonanceMode>=10 && motionExpression<1)
            for (var m=24;m<28;m++) frame[m][5] = resonanceMix(154,frame[m][5],motionExpression);
        paletteApply(palette, frame, now, resonanceTime, resonanceMode);
        prepareFront(base, frame, now);
        if (resonanceMode>=10) liveFrame(frame,palette);
        for (var move = 24; move < 28; move++) {
            frame[move][4] = base[move][4];
            if (!frame[move].slice(0, 4).some(function(value) { return value !== 0; })) {
                resonanceOptics(frame[move], 0, resonanceOutput[move].slice(0, 4));
            }
        }
    }
    return frame;
}

function publishStage(frame, black, now) {
    var progress = 0;
    if (resonanceFade) {
        progress = Math.min(1, Math.max(0, (now - resonanceFade.start) / resonanceFade.length));
        frame = stageBlend(resonanceFade,frame,resonanceMode,now,progress);
        if (progress >= 1) resonanceFade = null;
    }
    frame = protectFront(frame, now) || frame;
    resonanceComposed = frame;
    resonanceMaster = resonanceMasterValue();
    resonanceWrite(resonanceApplyMaster(frame, black ? 0 : Math.max(0, Math.min(1, resonanceMaster / 255))));
    resonanceFeedback(resonanceStateCode(resonanceMode) + (resonanceFade ? resonanceStop : 0),
        resonanceFade ? progress : 0, resonanceMode >= 0 && resonanceSpeed === 0, now);
}

// O Loopback só alcança a página nativa aberta. Nas demais, considere
// o nível anterior substituído até o primeiro ajuste daquele aparelho.
// Nunca escrever 255 no espelho HTP, pois bloquearia valores menores.
var fullRequest = Engine.getFunctionAttribute(992, 1);
var fullLevels = [];
function applyFullLevels(base) {
    var request = Engine.getFunctionAttribute(992, 1);
    if (request !== fullRequest) {
        fullRequest = request;
        fullLevels = base.slice(0,24).map(function(row){return row[0];});
    }
    for (var i=0; i<fullLevels.length; i++) {
        if (base[i][0] !== fullLevels[i]) fullLevels[i] = null;
        else base[i][0] = 255;
    }
}

var report = performanceWindow(resonanceLast, 0);
while (true) {
    var now = Date.now();
    var interval = Math.max(0, now - resonanceLast);
    var dt = Math.min(engineTiming.maxStepMs, interval) / 1000;
    resonanceLast = now;
    var base = resonanceReadBase();
    applyFullLevels(base);
    var black = Engine.isFunctionRunning(967);
    readTempo(now, dt);
    blendWorshipCue(base, black, now);
    resolveCommands(base, black, now);
    var expressionTarget=liveUpdate(now,dt,black);
    front.enabled = Engine.getFunctionAttribute(1151,2) === 1;
    stageMemoryFeedback(expressionTarget);
    advanceClocks(dt, interval / 1000);
    publishStage(composeStage(base, now), black, now);
    recordPerformance(now, interval, mirrorUnstable, black);
    if (!Engine.waitTime(engineTiming.tickMs)) break;
}
