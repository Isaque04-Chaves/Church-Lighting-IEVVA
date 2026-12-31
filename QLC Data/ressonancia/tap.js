// Tap Tempo da Ressonância. Um único relógio na mesa, independente do BPM global.
// A função 982 não tem aparelhos. O atributo 5 seleciona velocidade ou toque.
// O atributo 6 guarda os 16 bits do instante em unidades de 1/256 (0–359).
// Os 16 bits bastam porque o motor consome cada pedido no tick seguinte.
function tapReadTime(now) {
    var stamp = Math.round(Engine.getFunctionAttribute(982, 6) * 256);
    var age = (now - stamp + 65536) % 65536;
    return age <= 300 ? now - age : now;
}

// Sem pedido na abertura, assume Normal.

function tapClock() {
    return {times:[], recent:[], firstBeat:0, period:0, origin:0, beat:0, count:0, confirmed:0, candidate:null,
        moveState:-1, divide:false,
        blend:0, speed:0, command:0, manual:100, feedback:-1};
}

function tapReset(clock) {
    clock.times = [];
    clock.recent = [];
    clock.candidate = null;
    clock.count = clock.confirmed = 0;
    clock.moveState = -1;
    clock.period = 0;
}

// Ajuste linear dos últimos oito toques. Usa todos os instantes, sem propagar
// o erro de um intervalo curto para os demais. Limites musicais de 45 a 200 BPM.
function tapFit(clock) {
    var times = clock.times, n = times.length;
    var mean = 0, slope = 0, norm = 0;
    for (var i = 0; i < n; i++) {
        var x = i - (n - 1) / 2;
        var delta = times[i] - times[0];
        mean += delta / n;
        slope += x * delta;
        norm += x * x;
    }
    // Use o BPM mostrado no painel também na grade. Um arredondamento
    // invisível de frações de BPM deslocaria os acentos numa música longa.
    var bpm = Math.max(45, Math.min(200, Math.round(60000 * norm / slope)));
    var period = 60000 / bpm;
    var start = times[0] + mean - (n - 1) * period / 2;
    clock.period = period;
    clock.origin = start - clock.firstBeat * period;
    clock.count = clock.confirmed = Math.min(n, 4);
}

// Um toque sozinho só arma a medição. Dois intervalos novos compatíveis
// permitem trocar de andamento sem depender do tempo de espera de uma frase.
function tapHit(clock, instant, beat) {
    var times = clock.times;
    var last = times[times.length - 1];
    var gap = times.length ? instant - last : Infinity;
    // Folga para duas extremidades imprecisas de um intervalo. A faixa de
    // BPM é aplicada pelo ajuste da reta, depois de validar a sequência.
    var margin = 80, fastest = 60000 / 200;
    var minGap = fastest - margin, maxGap = 60000 / 45 + margin;
    if (gap < minGap) {
        // Se o último toque foi muito adiantado, use o que coincidiu com a grade
        // prevista pela série anterior. Os outros cliques duplos são descartados.
        if (times.length >= 5 && gap > 0) {
            var previous = times[times.length - 2];
            var expected = previous + (previous - times[0]) / (times.length - 2);
            if (expected - last > margin && Math.abs(instant - expected) < margin / 2) {
                times[times.length - 1] = instant;
                clock.recent = [instant];
                tapFit(clock);
            }
        }
        return;
    }
    // Um único toque entre batidas pode ser acidental. Quatro toques
    // regulares no dobro do andamento devem mudar a grade, sem ficar presos
    // no filtro de toques extras. Observe também esses instantes descartados.
    var recent = clock.recent;
    if (recent.length && instant - recent[recent.length - 1] > maxGap) recent.length = 0;
    if (!recent.length || instant - recent[recent.length - 1] >= minGap) {
        recent.push(instant);
        if (recent.length > 4) recent.shift();
        if (recent.length === 4 && clock.period) {
            var step = (instant - recent[0]) / 3;
            var shift = Math.abs(step - clock.period);
            var consistent = shift > clock.period * 0.04;
            // Uma mudança pequena tem de ser mais regular para justificar
            // substituir a média. Um novo andamento claro admite mais variação.
            var precision = shift > Math.max(margin / 2, clock.period * 0.055) ? step * 0.10 : 1;
            for (var j = 1; j < recent.length; j++) {
                var interval = recent[j] - recent[j - 1];
                if (Math.abs(interval - step) > precision ||
                        (interval - clock.period) * (step - clock.period) <= 0 ||
                        Math.abs(interval - clock.period) < clock.period * 0.02) consistent = false;
            }
            if (consistent) {
                clock.times = recent.slice();
                clock.firstBeat = Math.round(beat) - 3;
                clock.candidate = null;
                tapFit(clock);
                return;
            }
        }
    }
    // Um intervalo menor que 280 ms sozinho pode ser um clique duplo.
    // Perto de 200 BPM, o toque seguinte pode confirmar a série mais rápida.
    if (times.length === 1 && gap < 280) return;
    if (times.length === 1 && recent.length >= 3 && recent[recent.length - 3] === last &&
            gap >= 2 * fastest - margin && gap <= 2 * (fastest + margin) &&
            instant - recent[recent.length - 2] <= fastest + 2 * margin) {
        times.push(recent[recent.length - 2]);
        times.push(instant);
        tapFit(clock);
        return;
    }
    var candidate = clock.candidate;
    if (candidate !== null) {
        var other = instant - candidate;
        var unusual = candidate - last;
        // Um toque adiantado não invalida a batida que chega na hora certa.
        if (Math.abs(gap - clock.period) <= clock.period * 0.2) {
            clock.candidate = null;
        } else if (other < minGap) {
            return;
        } else if (other <= maxGap) {
            var changed = Math.abs(other - unusual) <= unusual * 0.2;
            clock.times = changed ? [last, candidate, instant] : [candidate, instant];
            // Se faltou um toque, o seguinte continua no tempo musical correto.
            var lastBeat = clock.firstBeat + times.length - 1;
            clock.firstBeat = changed ? lastBeat : lastBeat + Math.round(unusual / clock.period);
            clock.candidate = null;
            tapFit(clock);
            return;
        }
    }
    if (!times.length || gap > maxGap) {
        clock.times = [instant];
        clock.candidate = null;
        clock.count = 1;
        // Ao retomar a medição, use o tempo mais próximo da grade já em curso.
        clock.firstBeat = clock.blend ? Math.round(beat) : 0;
        return;
    }
    // Na terceira batida ainda temos um único intervalo como referência.
    var tolerance = Math.max((times.length === 2 ? 2 : 1.5) * margin, clock.period * 0.15);
    if (times.length > 1 && Math.abs(gap - clock.period) > tolerance) {
        clock.candidate = instant;
        return;
    }
    times.push(instant);
    if (times.length > 8) {
        times.shift();
        clock.firstBeat++;
    }
    tapFit(clock);
}

function tapUpdate(clock, command, now, dt) {
    if (command !== clock.command) {
        clock.command = command;
        if (command === 6 || command === 7) {
            var instant = tapReadTime(now);
            tapHit(clock, instant, clock.beat + clock.speed * (dt - (now - instant) / 1000));
        } else if (command >= 0 && command < speedLevels.length) {
            clock.manual = speedLevels[command];
            tapReset(clock);
        }
    }
    var latest = clock.candidate === null ? clock.times[clock.times.length - 1] : clock.candidate;
    if (clock.times.length && (now - latest > 1800 || now < latest)) {
        clock.times = [];
        clock.recent = [];
        clock.candidate = null;
        clock.count = clock.confirmed;
    }
    if (clock.period) {
        var target = (now - clock.origin) / clock.period;
        var rate = 1000 / clock.period;
        if (clock.blend === 0) {
            clock.beat = target;
            clock.speed = rate;
        } else {
            // Corrige o relógio sem recuar ou saltar de fase. Uma nova frase
            // pode começar em qualquer volta da grade de dezesseis tempos.
            clock.speed += (rate - clock.speed) * Math.min(1, dt / 0.19);
            var predicted = clock.beat + clock.speed * dt;
            var error = target - predicted;
            error -= Math.round(error / 16) * 16;
            var limit = clock.speed * dt * 0.35;
            clock.beat = predicted + Math.max(-limit, Math.min(limit, error * Math.min(1, dt / 0.15)));
        }
    } else if (clock.blend > 0) {
        clock.beat += clock.speed * dt;
    }
    clock.blend = Math.max(0, Math.min(1, clock.blend + (clock.period ? dt : -dt) / 0.7));
}

// A leitura BPM usa um atributo de EFX sem aparelhos. Serve para as seis
// páginas sem enviar pulsos a cada batida pela rede.
function tapDisplay(clock, now) {
    var bpm = clock.period ? Math.round(60000 / clock.period) : 0;
    if (Engine.getFunctionAttribute(982, 4) !== bpm) {
        Engine.setFunctionAttribute(982, 128, bpm);
        Engine.setFunctionAttribute(982, 4, bpm);
    }
    // Dois valores por contagem para renovar a leitura no Loopback quando
    // muda a página. A escala 0–5 reserva o teto para que 4 também tenha par.
    var countByte = clock.count * 51 + Math.floor(now / 400) % 2;
    if (clock.feedback !== countByte) {
        Engine.setFixture(46, 9, countByte);
        clock.feedback = countByte;
    }
}

function tapMoveRate(clock, state, moveTime, dt) {
    var wave = resonanceStates[state].wave;
    var beats = tapPhrases[state].move;
    var maxRate = resonanceTempo / wave;
    // Uma pequena margem evita alternar a divisão a cada toque perto do limite.
    // Na grade, usar o mesmo limiar de proteção. Se apenas Ignition dobrar
    // a duração, Echo ultrapassa seu percurso perto de 110 BPM. A cor segue
    // a frase original. A primeira coleção conserva o limite individual.
    var load = state>=10 ? clock.speed*stageSecondsPerBeat : clock.speed/(beats*maxRate);
    var changed = clock.moveState!==state && (clock.moveState<10 || state<10);
    if (changed || load > 0.98 || load < 0.92) {
        clock.divide = load > 0.95;
    }
    clock.moveState = state;
    if (clock.divide) beats *= 2;
    var rate = clock.speed / beats;
    var error = clock.beat / beats - (moveTime / wave + dt * rate);
    error -= Math.round(error);
    return Math.min(1, (rate + Math.max(-rate * 0.25, Math.min(rate * 0.25, error))) / maxRate);
}

// Mescla os parâmetros de luz antes da conversão para RGBW. Assim os painéis
// continuam integralmente brancos nos acentos e a roda nunca é interpolada.
function tapLight(state, cycle, musical, x, drift, amount) {
    if (amount === 0) return musicalLight(state, cycle, x, drift, false);
    var target = musicalLight(state, musical, x, drift, true);
    if (amount === 1) return target;
    var origin = musicalLight(state, cycle, x, drift, false);
    for (var i = 0; i < target.length; i++) {
        if (i === 1) target[i] = resonanceColor(origin[i], target[i], amount);
        else target[i] = origin[i] + amount * (target[i] - origin[i]);
    }
    return target;
}
