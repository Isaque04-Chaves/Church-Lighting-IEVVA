// Segunda coleção. Uma linha de 16 PARs, quatro setores de luz e dois pares
// laterais. Os períodos do estudo IEVVA-20 são segundos na velocidade Normal.
var stageSecondsPerBeat = 0;
function addScore(light, seconds, beats, offset, energy, colors, optics, profile, fade) {
    var period = seconds * resonanceTempo;
    var preset = {light:light, period:period, wave:period, colors:colors,
        anchor:resonanceAltar, pan:.10*energy, tilt:.08*energy};
    // O RGB nativo percorre uma reta entre as duas cores. A distância
    // normalizada recupera essa mesma fase após o TAP e a evolução orgânica.
    preset.colorSpan = Math.abs(colors[1][0]-colors[0][0]) +
        Math.abs(colors[1][1]-colors[0][1]) + Math.abs(colors[1][2]-colors[0][2]);
    for (var key in optics) preset[key] = optics[key];
    resonanceStates.push(preset);
    // Conserva uma frente estável sob a projeção. Os dois lados respondem
    // após os PARs e antes dos painéis, sem criar um relógio por equipamento.
    resonanceLayers.push({cob:[.035,.025,.025,.035],panel:[.075,.065,.065,.075],
        base:120+20*energy,depth:.60+.16*energy});
    tapPhrases.push({beats:beats, offset:offset, move:beats});
    stageSecondsPerBeat = Math.max(stageSecondsPerBeat,seconds/beats);
    stageContrast.push(energy);
    stageFadeMs.push(fade);
    paletteAccents.push(profile);
}
addScore(rupture,2,4,.16,1,[[255,0,12],[14,0,255]],{figure:'split',outerColor:20},[40,190,1,180],440);
addScore(ignition,2.25,4,.07,.90,[[192,24,0],[255,132,12]],{figure:'open',outerAnchor:resonanceRoof,outerColor:110,innerColor:20},[28,210,.89,177],460);
addScore(echo,2,4,0,.82,[[255,1,124],[29,0,228]],{figure:'cascade',outerAnchor:resonanceRoof,outerColor:55},[36,165,.94,161],480);
addScore(kaleido,3.2,8,.5-1.6/15,.76,[[255,135,0],[0,222,184]],{figure:'scissors',prism:'all',outerColor:110},[24,56,.25,175],520);
addScore(pendulum,2.7,8,0,.65,[[0,206,76],[0,44,138]],{figure:'counter',outerColor:55},[23,82,.36,163],560);
addScore(gravity,4,8,.5,.50,[[8,5,148],[162,8,250]],{figure:'close'},[34,116,.54,162],620);
addScore(rain,3,8,0,.40,[[0,24,171],[0,201,255]],{figure:'orbit',outerAnchor:resonanceRoof,outerColor:55},[24,80,.34,154],660);
addScore(horizon,6,12,.5,.32,[[9,22,210],[255,89,0]],{figure:'mirror',outerAnchor:resonanceRoof,outerColor:55,innerColor:110},[21,105,.46,150],710);
addScore(ember,4,8,0,.25,[[112,9,0],[255,82,0]],{figure:'breath',outerColor:110},[3,12,.052,146],780);
addScore(sanctum,6,16,.5,.10,[[89,128,187],[246,171,79]],{figure:'crown',anchor:resonanceRoof},[140,218,.65,152],840);
var resonanceStop = resonanceStates.length + 1;

// Cada partitura devolve energia, mistura cromática e branco independente.
// Os atrasos são frações da frase, inclusive durante a sincronização por Tap.
function rupture(q,x,i,r,par) {
    var fracture = resonanceBreath(q/3), block = Math.floor(i/2);
    var center = .16+fracture*.46*resonanceBreath(block*.37);
    var hit = resonanceAccent(q,center,.075,.17);
    // A segunda frente atravessa os pares sem cair sobre o primeiro ataque.
    var reply = par ? .76*resonanceAccent(q,center+.41+.16*r,.10,.20) :
        .40*resonanceAccent(q,.16+.40*r,.09,.15);
    hit += (1-hit)*reply;
    return [hit,resonanceBreath(q*.5+fracture*block*.38),hit*hit*(.84+.16*resonanceBreath(q*.37+x))];
}
function ignition(q,x,i,r) {
    var distance = x+(r-x)*resonanceBreath(q/4);
    // A segunda onda reforça o âmbar sem repetir o pico de branco.
    var phase = q-.07-.65*distance;
    var fire = resonanceAccent(phase,0,.08,.29);
    var flame = fire+.76*resonanceAccent(phase,.5,.09,.24);
    return [flame,flame*.78+.22*resonanceBreath(q-x),Math.pow(fire,6)];
}
function echoDelay(q,lane) {
    return (lane+(3-2*lane)*resonanceBreath(q/4))/16;
}
function echo(q,x,i) {
    var lag = echoDelay(q,3*x);
    var hit = (resonanceAccent(q,lag,.055,.19)+.52*resonanceAccent(q,.42+lag,.06,.2))*(1-lag*2.2);
    hit += .29*resonanceAccent(q,.72+lag,.06,.16);
    return [hit,resonanceBreath((q-lag)*.5+x*.7),hit*hit];
}
function kaleido(q,x,i,r,par) {
    // Duas aberturas por frase. Pares espelhados trocam ouro e ciano
    // enquanto o segundo pulso recolhe o desenho em direção ao centro.
    var fold = resonanceBreath(q/2);
    var phase = 2*q + .42*(r-.5)*(1-2*fold);
    var facet = resonanceBreath(phase);
    var cut = resonanceAccent(phase,.5,.18,.32);
    // Nos PARs a cor avança continuamente em pares espelhados. O ataque
    // mais rápido do branco e do dimmer fazia a fase cromática recuar.
    var sector = Math.floor(Math.min(i,15-i)/4);
    var offset = par ? .11*(1-r) : .14*cut;
    var hue = resonanceSmooth(resonanceBreath(q + sector*.5 + offset));
    // Destacar a faceta no dimmer, mantendo o percurso da cor e do branco.
    var crest = cut*cut;
    var level = par ? .18*facet+.82*crest : .42*facet+.58*cut;
    return [level,hue,.66*crest];
}
function pendulum(q,x,i,r,par) {
    var lane = Math.floor(i/4), swing = Math.sin(2*Math.PI*q*(1+lane*.04));
    var distance = swing-((i%4)-1.5)/1.5;
    var light = Math.exp(-4*distance*distance);
    // Uma faixa atravessa a fileira sem perder os quatro pêndulos locais.
    var sweep = Math.sin(2*Math.PI*q), delta = 2*x-1-sweep;
    var band = Math.exp(-5*delta*delta);
    // Concentrar a travessia sobre a linha, preservando a cauda do branco.
    var level = par ? .24*light+.76*band*band : .38*light+.62*band;
    return [level,.5+.25*(swing+sweep),.62*band*band];
}
function gravity(q,x,i,r) {
    var center = Math.pow(resonanceBreath(q),2);
    var delta = r-resonanceSmooth(1-center);
    var light = Math.exp(-14*delta*delta);
    return [light,.18*resonanceBreath(q*.23)+.82*light,light*(.12+.75*center*center)];
}
function rain(q,x,i) {
    var drop = resonanceAccent(q*(.83+.34*resonanceBreath(i*.72)),resonanceBreath(i*.381),.10,.32);
    return [drop,.64*drop+.36*resonanceBreath(q*.42+x+i*.17),.61*drop*drop*drop];
}
function horizon(q,x,i,r,par) {
    var distance = x-.14-.72*resonanceBreath(q*.52);
    // Duas passagens de luz, com meia onda distribuída na largura dos PARs.
    var level = resonanceBreath(par ? q*2+x*.52 : q*1.5+x*.28);
    return [level,resonanceSmooth(.5+4*distance),.82*Math.exp(-68*distance*distance)];
}
function ember(q,x,i) {
    var heat = Math.pow(resonanceBreath(q*(.6+.64*resonanceBreath(i*.4))+i*.713),2);
    return [heat,.72*heat+.28*resonanceBreath(q-x),.24*heat*heat];
}
function sanctum(q,x,i,r) {
    var arc = resonanceBreath(q-r*.4+.08*resonanceBreath(q*.5+x));
    return [arc,resonanceBreath(q*.61+r*.47),.77+.21*arc];
}

// Frente, branco de PAR, piso dos painéis e faixa de dimmer dos PARs.
// As faixas compensam diferenças de duração, largura e número de ataques.
var stageBalance = [
    [.78,.76, 8, 75,243], // Rupture
    [.73,.77, 7, 89,228], // Ignition
    [.80,.63, 9, 82,236], // Echo
    [.74,.41, 8, 72,244], // Kaleido
    [.82,.65, 9, 76,230], // Pendulum
    [.86,.73,10, 96,210], // Gravity
    [.82,.68, 9,110,192], // Rain
    [.82,.68,10, 96,205], // Horizon
    [.70,.28, 7,106,194], // Ember
    [.88,.88,11,129,165]  // Sanctum
];
var expression = 1, stageExpression = 1, motionExpression = 1;
// Velocidade relativa, mistura da cor, percurso dos pares e recuo dos painéis.
// Segundos musicais em Normal. Um conjunto de curvas por quadro, sem timers.
var organicProfiles = [
    [1.15,.64,.70,.46], // Rupture
    [1.32,.58,.62,.26], // Ignition
    [1.05,.57,.65,.44], // Echo
    [1,.76,.58,.32],    // Kaleido
    [.88,.54,.74,.34],  // Pendulum
    [.75,.65,.78,.50],  // Gravity
    [.97,.56,.54,.47],  // Rain
    [.58,.61,.60,.31],  // Horizon
    [.68,.52,.48,.36],  // Ember
    [.46,.38,.46,.22]   // Sanctum
];
// A última volta de cada arco recolhe o fundo e deixa um desenho de cor.
// Voltas, força do repouso e eixo do desenho (0 lateral, ±1 radial).
// Só o repouso parte da seleção. Não reiniciar a fase da luz ou dos eixos.
var depthStart = 0;
var depthProfiles = [
    [10,.92, 1],    // Rupture: fenda no centro
    [12,.88,-1],    // Ignition: brasa central
    [12,.84, 0],    // Echo: cauda lateral
    [ 9,.80, .75],  // Kaleido: leque deslocado
    [10,.78,-.25],  // Pendulum: retorno à esquerda
    [ 8,.83,-1],    // Gravity: núcleo
    [11,.74, .32],  // Rain: cortina assimétrica
    [ 7,.66, 0],    // Horizon: linha quente à direita
    [10,.60,-.72],  // Ember: calor recolhido
    [ 8,.54, 1]     // Sanctum: arco claro
];
function organicFlow(state,time) {
    var profile=organicProfiles[state-10], t=time/resonanceTempo*profile[0];
    var strength=stageExpression*resonanceSmooth(t/4);
    var depth=depthProfiles[state-10], cycle=(time-depthStart)/resonanceStates[state].period;
    var left=depth[0]-cycle%depth[0];
    var rest=left<1 ? strength*depth[1]*resonanceSmooth((1-left)/.42)*resonanceSmooth(left/.26) : 0;
    return {t:t, hue:strength*profile[1], motion:strength*profile[2],
        rest:rest, axis:depth[2], depth:strength*(.20+.18*stageContrast[state]),
        panel:strength*profile[3], sweep:resonanceBreath(t/7),
        reach:resonanceBreath(t/13), pair:resonanceBreath(t/19),
        space:resonanceBreath(t/23), turn:resonanceBreath(t/37)};
}

// Campo contínuo de distribuição da cor. Só mistura tons da receita vigente.
// O motivo rápido continua vindo da frase, inclusive quando sincronizado.
function organicColor(kind,f,x,i,r,hue) {
    var axis=x+(1-2*x)*f.turn;
    var radial=r+(1-2*r)*f.pair;
    var front=axis+(radial-axis)*f.space;
    var band, target;
    if (kind===rupture) {
        band=radial-f.sweep;
        target=Math.exp(-(6+32*f.reach)*band*band);
    } else if (kind===ignition) {
        // Frentes opostas, com a segunda onda crescendo entre as primeiras.
        var flame=resonanceBreath(f.t/4-front*(1+f.reach)+.24*f.sweep);
        target=flame+(1-flame)*f.pair*resonanceBreath(f.t/3+front*2);
    } else if (kind===echo) {
        var delay=axis*(.35+.6*f.reach), q=f.t/6-delay;
        target=.57*resonanceBreath(q)+.43*resonanceBreath(q*2-.35-f.space*.3);
    } else if (kind===kaleido) {
        // Interpolar os desenhos de 2, 4 e 8 setores evita trocar índices em degrau.
        var facet=r+.12*(2*x-1)*f.turn, rotation=f.t/9;
        var wide=resonanceBreath(rotation+facet);
        var mid=resonanceBreath(rotation+2*facet);
        var fine=resonanceBreath(rotation+4*facet);
        target=wide+(mid-wide)*f.reach;
        target+=(fine-target)*f.pair;
    } else if (kind===pendulum) {
        band=2*x-1-Math.sin(f.t*2*Math.PI/7)*(.35+.65*f.reach);
        target=Math.exp(-5*band*band);
    } else if (kind===gravity) {
        band=x-.5-.32*(2*f.turn-1);
        target=Math.exp(-(6+42*f.reach)*band*band);
    } else if (kind===rain) {
        // A fase por aparelho é determinística e não depende da taxa de quadros.
        var drop=resonanceBreath(i*.618+f.t/5+axis*.8);
        target=Math.pow(drop,2+6*f.space);
    } else if (kind===horizon) {
        target=resonanceSmooth(.5+(x-.15-.70*f.turn)*(1.6+4*f.reach));
    } else if (kind===ember) {
        var warmth=resonanceBreath(f.t/8-x*2+.15*resonanceBreath(i*.37+f.t/5));
        target=warmth*warmth;
    } else {
        target=.32+.36*resonanceBreath(f.t/24+r*.34);
    }
    return hue+f.hue*(target-hue);
}

function scoreLight(row,state,index,cycle,musical,amount,flow) {
    var preset = resonanceStates[state], energy = stageContrast[state];
    var balance = stageBalance[state-10];
    var panel = index>=20, par = index<16;
    // A frente e os painéis respondem aos centros dos quatro setores da fileira.
    var lane = index%4, i = par ? index : [1,5,10,14][lane];
    var x = i/15, radius = Math.abs(2*x-1);
    var layer = resonanceLayers[state];
    var lag = par ? 0 : panel ? layer.panel[lane] : layer.cob[lane];
    // A fase lenta acompanha o relógio de luz, inclusive na pausa.
    var drift = cycle*preset.period/(resonanceTempo*96);
    var spread = resonanceBreath(drift+state*.137);
    var direction = Math.cos(2*Math.PI*drift);
    var focus = spread*radius+(1-spread)*(.5+direction*(x-.5));
    lag += .055*(focus-.5);
    var values = preset.light((amount===1 ? musical : cycle)-lag,x,i,radius,par);
    if (amount>0 && amount<1) {
        var sync = preset.light(musical-lag,x,i,radius,par);
        for (var j=0;j<3;j++) values[j]+=amount*(sync[j]-values[j]);
    }
    var level = values[0]*(1-.12*focus), hue = values[1], white = panel ? values[2] : values[2]*(1-.06*focus);
    // Reserva faixas de cor plena nas pontas, sem degraus no meio.
    var separation = 1 + (.50+.16*spread)*energy;
    if (preset.light === kaleido) separation = par ? 1.2 : 2.8;
    hue = resonanceSmooth(.5+(hue-.5)*separation);
    flow=flow || organicFlow(state,cycle*preset.period);
    hue=organicColor(preset.light,flow,x,i,radius,hue);
    // A frente de fala continua na partitura. Nos PARs, repousam a cor e
    // o branco, mantendo o dimmer e o percurso cromático da paleta.
    if (flow.rest && (par || panel)) {
        var field=x+(radius-x)*Math.abs(flow.axis);
        if (flow.axis<0) field=1-field;
        hue+=flow.rest*(field-hue);
        white+=flow.rest*((preset.light===sanctum && par ? .77 : 0)-white);
    }
    hue = .5 + (hue-.5)*stageExpression;
    if (panel) {
        if (preset.light===echo) level *= .78+.22*hue;
        var density=1-flow.panel*(1-flow.space)*(.3+.7*(lane===0 || lane===3 ? flow.pair : 1-flow.pair));
        // O dimmer faz o contraponto sem cortar os picos do branco dedicado.
        level*=density*(1-flow.depth*flow.reach)*(1-flow.rest);
        white*=density;
    }
    if (!par && !panel) {
        var cold = preset.light===ember ? 10+14*hue : preset.light===ignition ? 25+24*hue : preset.light===rain ? 125+33*hue : 58+77*(1-hue);
        cold = Math.round(cold);
        var levelCOB = layer.base+(103+21*energy+34*level-layer.base)*layer.depth;
        resonanceOptics(row,0,[levelCOB*balance[0],200-cold,200-cold,cold,cold]);
        return;
    }
    var rgb = resonanceColor(preset.colors[0],preset.colors[1],hue);
    if (par) {
        resonanceOptics(row,0,[balance[3]+(balance[4]-balance[3])*level,rgb[0],rgb[1],rgb[2],
            (preset.light===sanctum ? 236 : 166+50*energy)*white*balance[1]]);
    } else {
        // O vermelho das brasas permanece entre acentos bem discretos.
        if (preset.light===gravity) white = Math.min(1,white*1.34);
        if (preset.light===ember) white *= 2.35;
        white *= stageExpression;
        rgb = resonanceColor(rgb,resonanceWhite,resonanceSmooth(white/.54));
        resonanceOptics(row,0,[balance[2]+(14+91*energy)*level,rgb[0],rgb[1],rgb[2],155*resonanceSmooth((white-.54)/.46)]);
    }
}

// Coordenadas relativas à memória individual. A saída passa pelo mesmo
// limitador de curso e pelo mesmo empacotamento de 16 bits da primeira série.
function scoreMotion(kind,z,i,outer,side) {
    var angle = z*2*Math.PI, swing = Math.sin(angle), depth = Math.cos(angle);
    if (kind===rupture) {
        var split = resonanceBreath(z/3);
        return [side*swing*(1-split)+split*Math.sin(angle*1.28+i*2),Math.cos(angle+i*1.7*split)];
    }
    if (kind===ignition) {
        // A frente ganha velocidade no ataque e desacelera no alto do arco.
        var sweep=angle-i*(.84+.26*resonanceBreath(z/4));
        sweep+=.21*Math.sin(sweep);
        return [Math.sin(sweep),Math.cos(sweep)];
    }
    if (kind===echo) {
        var lag = echoDelay(z,i), a = angle-lag*2*Math.PI;
        return [Math.sin(a)*(1-2*lag),Math.cos(a)*(1-2*lag)];
    }
    if (kind===kaleido) {
        // Leque e losango em contraponto, sem ampliar o curso calibrado.
        var pair = outer ? 1 : -1;
        return [side*(pair*.72*swing+.28*Math.sin(2*angle)),pair*Math.cos(2*angle)];
    }
    if (kind===pendulum) {
        var displacement = Math.sin(angle*(1+i*.04));
        return [.86*displacement,.74*(displacement*displacement-.5)];
    }
    if (kind===gravity) {
        var pull = resonanceBreath(z);
        return [side*(1-2*resonanceSmooth(pull*pull)),-.66*pull];
    }
    if (kind===rain) return [.4*Math.sin(angle+i),2*resonanceAccent(z,i*.73/3,.34,.15)-1];
    if (kind===horizon) return [Math.sin(angle*.6+i*.2),.28*swing];
    if (kind===ember) return [.52*Math.sin(angle+i*1.4),.4*Math.cos(angle*.82+i)];
    return [side*(outer?1:.4)*swing,0];
}

// Formações relativas. Cada eixo continua em [-1,1] antes de resonanceAim.
// A mistura varia continuamente e nunca troca a memória durante o percurso.
function stageFigure(name,z,i,outer,side) {
    var a = z*2*Math.PI, s = Math.sin(a), c = Math.cos(a);
    var pair = outer ? 1 : -1;
    switch (name) {
    case 'close': return [-side*resonanceBreath(z),.55*c];
    case 'open': return [side*resonanceBreath(z),-.48*c];
    case 'mirror': return [side*s,.65*c];
    case 'counter': return [pair*s,pair*.6*c];
    case 'cascade': return [Math.sin(a-i*.87),Math.cos(a-i*.87)];
    case 'scissors': return [side*pair*s,pair*.8*c];
    case 'orbit': return [side*Math.sin(a+pair*.74),Math.cos(a+pair*.74)];
    case 'crown': return [side*(outer ? .93 : .46)*s,0];
    case 'breath': return [side*.52*s,.32*c];
    case 'split': return [Math.sin(a+i*1.86),Math.cos(a+i*1.86)];
    }
}
function stageMotion(preset,z,i,outer,side,flow) {
    var base = scoreMotion(preset.light,z,i,outer,side);
    var shape = stageFigure(preset.figure,z,i,outer,side);
    // Variações dentro da memória individual, sem ampliar os limites de curso.
    var t = .18+.45*resonanceBreath(z/3);
    var kind = preset.light;
    if (kind===pendulum) t *= .45;
    if (kind===kaleido) t = .5+.4*resonanceBreath(z/2);
    if (kind===gravity) t *= .46;
    if (kind===rupture) t = .12+.33*resonanceBreath(z/2+i*.25);
    if (kind===ignition) t *= .54;
    if (kind===ember) { base[0]*=.65; base[1]*=.65; }
    if (kind===horizon && outer) t = .72+.21*resonanceBreath(z/3);
    if (kind===sanctum && !outer) base[0] = side*.55*Math.sin(2*Math.PI*z);
    var pan=base[0]+t*(shape[0]-base[0]), tilt=base[1]+t*(shape[1]-base[1]);
    // Echo conserva o atraso entre aparelhos, com a resposta cada vez menor.
    var echoGain=kind===echo ? .87-.17*echoDelay(z,i)*4 : 1;
    if (!flow || !flow.motion) return [pan*echoGain,tilt*echoGain];
    var pair=outer ? 1 : -1, reach=outer ? flow.reach : 1-flow.reach;
    var phase=2*Math.PI*(z+pair*.22*flow.pair);
    var u=Math.sin(phase), v=Math.cos(phase), strength=flow.motion;
    if (kind===rupture) {
        // A quebra alterna os pares sem anular o ataque da frase rápida.
        u=side*Math.sin(2*phase+Math.PI*flow.sweep)*(.54+.46*reach);
        v=side*Math.cos(phase+flow.space*Math.PI);
        strength*=.4;
    } else if (kind===ignition) {
        phase-=i*.91+pair*.6*flow.turn;
        u=Math.sin(phase);
        v=Math.cos(phase)*(.65+.35*reach);
        strength*=.62;
    } else if (kind===echo) {
        phase-=i*(.3+flow.turn);
        u=Math.sin(phase); v=Math.cos(phase);
    } else if (kind===kaleido) {
        u*=side*pair; v*=pair*(2*flow.space-1);
    } else if (kind===pendulum) {
        u*=.36+.64*reach; v=.6*(u*u-.5);
    } else if (kind===gravity) {
        u=.32*(2*flow.turn-1)+side*.68*(1-2*flow.reach);
        v=-.64*flow.sweep;
        strength*=.56;
    } else if (kind===rain) {
        u*=.38; v=Math.cos(phase+i*(.55+flow.turn));
    } else if (kind===horizon) {
        u=side*(.22+.78*flow.turn)*(.65+.35*reach); v*=.18;
        strength*=.58;
    } else if (kind===ember) {
        u*=.34*reach; v*=.28;
    } else {
        // Pausa suave dos feixes no Teto. Sem excursão de Tilt.
        u=side*(outer ? .76 : .34)*flow.sweep; v=0;
        var rest=resonanceSmooth((flow.turn-.72)/.20)*stageExpression;
        pan*=1-rest; u*=1-rest;
    }
    return [(pan+(u-pan)*strength)*echoGain,(tilt+(v-tilt)*strength)*echoGain];
}
