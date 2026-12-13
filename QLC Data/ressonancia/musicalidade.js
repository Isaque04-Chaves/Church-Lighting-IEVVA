// A fase é contínua, inclusive antes do primeiro tempo. O acento principal
// permanece na referência de cada frase. Os ecos usam o mesmo relógio.
function musicalLight(state, phase, x, drift, synced) {
    var kind = resonanceStates[state].light;
    var v = kind(phase, x, drift, synced);
    var t = phase - tapPhrases[state].offset;
    var radius = Math.abs(2*x-1);
    var lane = Math.round(x*15)%2;
    var rise = 0, white = 0, reply = 0, prepare = 0;
    if (kind === supernova) {
        // Comprime antes do primeiro tempo. O terceiro devolve luz ao centro.
        prepare = resonanceAccent(t, -0.125, 0.12, 0.125);
        reply = resonanceAccent(t, 0.5 + 0.10*(1-radius), 0.10, 0.15);
        rise = 24*reply - 22*prepare;
        white = 54*reply;
        v[5] *= 1 - 0.25*prepare;
    } else if (kind === voltage) {
        // Contratempo no lado oposto ao ataque. O segundo par de tempos
        // responde com outra força, sem deslocar os picos das extremidades.
        var side = x < 0.5 ? 0 : 1;
        var strength = 0.58 + 0.42*resonanceBreath(t/2 + side/2);
        reply = strength*resonanceAccent(t, 0.75 - side*0.5, 0.17, 0.21);
        rise = 31*reply;
        white = 61*reply;
    } else if (kind === pulse) {
        // Resposta invertida nos tempos 2 e 4 entre os pares e ímpares.
        reply = resonanceAccent(t*2, 0.5 + (1-lane)*0.25, 0.17, 0.19);
        reply *= 0.6 + 0.4*resonanceBreath(t+0.25);
        rise = 23*reply;
        white = 50*reply;
    } else if (kind === prisma) {
        var facet = resonanceAccent(t, 0.25, 0.14, 0.17)*radius +
            resonanceAccent(t, 0.75, 0.14, 0.17)*(1-radius);
        reply = facet;
        rise = 20*facet;
        white = 44*facet;
    } else if (kind === vortex) {
        // Acentos em rotação a cada dois tempos, com profundidade variável.
        reply = resonanceAccent(t*4, x, 0.34, 0.42)*(0.5+0.5*drift);
        rise = 15*reply*lightClamp((200-v[0])/54);
        white = 32*reply;
    } else if (kind === tidal) {
        // O painel mantém a crista original. No PAR uma onda volta, outra
        // converge. A deriva transfere gradualmente o peso entre as duas.
        var back = resonanceBreath(t + 0.74*x);
        var meet = resonanceBreath(t + 0.56*radius);
        var crest = back + (meet-back)*drift;
        rise = 14*(crest-0.5);
        white = 33*crest*crest;
    } else if (kind === aurora) {
        var curtain = resonanceBreath(t*2-x*0.36);
        var lift = resonanceBreath(t+x*0.5);
        rise = 12*(curtain-0.5);
        white = 26*curtain*lift;
        reply = lift;
    } else if (kind === eden) {
        var warmth = resonanceBreath(t*2+radius*0.3);
        rise = 9*(warmth-0.5);
        white = 19*warmth;
        reply = 1-warmth;
    } else if (kind === nebula) {
        var mist = resonanceBreath(t*2 + lane*0.5 + drift*0.16);
        rise = 7*(mist-0.5);
        white = 13*mist;
        reply = mist;
    } else if (kind === glory) {
        var breath = resonanceBreath(t*2);
        rise = 5*(breath-0.5);
        white = 11*breath;
        reply = breath;
    }

    // Reserva de intensidade proporcional à folga. Sem recorte de picos.
    v[0] += rise > 0 ? rise*(255-v[0])/120 : rise;
    v[2] = v[2]*(1-0.35*prepare) + white*(1-v[2]/255);
    // Os COBs acompanham pela temperatura sem pulsar o dimmer frontal.
    v[4] += (state < 5 ? 0.035 : -0.018)*reply;
    // A resposta sozinha não chega ao limiar do branco dedicado do painel.
    v[5] += (state < 5 ? 0.30 : 0.12)*reply*(1-v[5]);
    return v;
}
