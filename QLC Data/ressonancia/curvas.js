// Parâmetros iniciais de ensaio, não medições fotométricas.
// Expoente 1 conserva a mistura linear em DMX. Correção apenas no dimmer.
var lightGamma = {par:1.18, cob:1.04, panel:1.26, move:1.22};

function lightClamp(t) {
    return Math.min(1, Math.max(0, t));
}
function resonanceSmooth(value) {
    var t = lightClamp(value);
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
function lightEaseIn(t) {
    t = lightClamp(t);
    return t*t;
}
function lightEaseOut(t) {
    return 1-lightEaseIn(1-t);
}
// Velocidade senoidal na partida e na chegada. O trecho central tem
// velocidade normalizada 1,5, o mesmo máximo da S cúbica anterior.
function lightTravel(t) {
    t = lightClamp(t);
    var edge = Math.min(t, 1-t);
    if (edge >= 1/3) return 1.5*t - 0.25;
    var distance = 0.75*(edge - Math.sin(3*Math.PI*edge)/(3*Math.PI));
    return t < 0.5 ? distance : 1-distance;
}
// Interpola a luminosidade estimada e volta a DMX. Mesma resposta nos
// dois sentidos, inclusive ao interromper uma transição em andamento.
function lightLevel(a, b, t, gamma) {
    if (t <= 0 || a === b) return a;
    if (t >= 1) return b;
    if (gamma === 1) return resonanceMix(a,b,t);
    var start = Math.pow(a,1/gamma);
    var end = Math.pow(b,1/gamma);
    return Math.round(Math.pow(start+(end-start)*t,gamma));
}
function lightFamily(index) {
    return index < 16 ? lightGamma.par : index < 20 ? lightGamma.cob :
        index < 24 ? lightGamma.panel : lightGamma.move;
}
// Mantém o RGBW no mesmo eixo de mistura. A entrada e a saída de cor
// desaceleram nas extremidades, sem corrigir cada primária separadamente.
function lightColor(t) {
    return 0.5*(resonanceSmooth(t)+lightTravel(t));
}
function lightBeam(t) {
    return Math.pow(resonanceSmooth(t),lightGamma.move);
}
