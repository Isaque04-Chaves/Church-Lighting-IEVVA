// Apresentação local. Uma única superfície animada acompanha o cartão selecionado.
const artePalco = (() => {
  const tau = Math.PI * 2;
  const {sin,cos} = Math;
  // Marcas de culto. O brilho pertence à cena. A composição do palco vem do QLC+.
  const marks=[
    ['#ffb155','<path d="M12 56H116M24 64H104M42 72H86M34 51a30 30 0 0 1 60 0M42 51a22 22 0 0 1 44 0"/><path class="lit" d="M47 51a17 17 0 0 1 34 0Z"/>'],
    ['#b891ff','<path d="M16 15 64 74 112 15M35 11 64 57 93 11M54 11 64 38 74 11"/><path class="lit" d="M18 14 51 27 64 73ZM110 14 77 27 64 73Z"/>'],
    ['#ffebcd','<path class="lit" d="M61 8h6l23 60H38Z"/><path d="M56 10H72M44 42H84L79 50H49ZM54 50 57 69H71L74 50M46 70H82"/>'],
    ['#69b4ff','<circle cx="64" cy="42" r="32" opacity=".35"/><circle cx="64" cy="42" r="24"/><path class="lit" d="M64 22Q66 40 80 42Q66 44 64 62Q62 44 48 42Q62 40 64 22"/>'],
    ['#ecf7ff','<path class="lit" d="M38 14H45L53 64H19ZM83 14H90L109 64H75Z"/><path d="M32 13H49M79 13H96M30 21 16 66H55L47 21M81 21 73 66H112L98 21M64 28V54M64 62V64"/>'],
    ['#f9c166','<path d="M11 43H117M27 51H101M41 59H87M53 67H75M36 37A29 29 0 0 1 92 37"/><path class="lit" d="M46 38A19 19 0 0 1 82 38Z"/>'],
    ['#f3f9ff','<path d="M12 62 49 43 64 14 88 62H29L45 53M50 43 77 43"/><path d="M78 42 116 24M82 48 118 41M85 54 118 58" stroke="url(#cult-spectrum)" stroke-width="5"/>'],
    ['#ff7182','<circle cx="64" cy="42" r="30" stroke-width="4"/><circle cx="71" cy="37" r="27" fill="#300f1b" stroke="none"/><path d="M64 14V39M51 28a19 19 0 1 0 26 0" stroke="#fff"/>']
  ];
  function emblem(btn,index) {
    const [tone,path]=marks[index];
    btn.style.setProperty('--tone',tone);
    const key='light-'+index;
    const spectrum=index===6?'<linearGradient id="cult-spectrum"><stop stop-color="#59b7ff"/><stop offset=".45" stop-color="#67ffd2"/><stop offset=".7" stop-color="#ffe174"/><stop offset="1" stop-color="#ff7c9a"/></linearGradient>':'';
    const halo='<radialGradient id="'+key+'"><stop stop-color="currentColor" stop-opacity=".42"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>';
    const beams=index===0?Array.from({length:9},(_,k)=>'<path transform="rotate('+(k*20-80)+' 64 51)" d="M64 16V9"/>').join(''):'';
    btn.insertAdjacentHTML('afterbegin','<svg class="emblem" viewBox="0 0 128 84" aria-hidden="true" fill="none">'+
      '<defs>'+halo+spectrum+'</defs><ellipse class="aura" cx="64" cy="42" rx="64" ry="42" fill="url(#'+key+')"/>'+
      '<g class="signature" stroke="currentColor" stroke-linejoin="round" stroke-width="2.6" stroke-linecap="round">'+beams+path+'</g></svg>');
  }

  // Símbolos de intenção, sem mapa nem inferência da posição física dos fachos.
  const focusTips={
    900:[[54,31],[57,32],[63,32],[66,31]],901:[[10,34],[42,34],[78,34],[110,34]],
    902:[[30,30],[39,29],[81,29],[90,30]],903:[[58,28],[60,30],[60,30],[62,28]],
    904:[[108,32],[99,28],[21,28],[12,32]],905:[[4,33],[18,32],[102,32],[116,33]],
    906:[[18,4],[45,4],[75,4],[102,4]],907:[[29,35],[49,35],[71,35],[91,35]],
    909:[[18,19],[46,19],[74,19],[102,19]],910:[[44,33],[55,33],[65,33],[76,33]]
  };
  function focusGlyph(id) {
    const top=id===906?33:5;
    const beam=focusTips[id].map(([x,y],i)=>{
      const start=21+26*i;
      return '<path d="M'+start+' '+top+'L'+(x-6)+' '+y+'h12Z" fill="currentColor" opacity=".17"/>'+
        '<path d="M'+start+' '+top+'L'+x+' '+y+'" opacity=".72" stroke="currentColor"/>'+
        '<circle cx="'+start+'" cy="'+top+'" r="2.4"/><ellipse cx="'+x+'" cy="'+y+'" rx="4" ry="1.5"/>';
    }).join('');
    const mark={
      900:'M57 28a3 3 0 1 0 6 0 3 3 0 1 0 -6 0M54 38q6-11 12 0',
      903:'M51 29h18l-4 4H55ZM60 33v5m-5 0h10',906:'M8 2h104',
      909:'M8 24h104M10 29h100',910:'M25 38l25-21m45 21L70 17'
    }[id];
    const target=mark?'<path d="'+mark+'" fill="none" stroke="currentColor" stroke-width="1.6"/>':'';
    return '<svg class="focus-glyph" aria-hidden="true" viewBox="0 0 120 40" fill="currentColor">'+beam+target+'</svg>';
  }
  // No mesmo período das coreografias do QLC+. O traço pontilhado corre localmente.
  const dancePaths=[
    [6.4,['M11 12Q32 36 60 36','M109 12Q88 36 60 36','M36 8Q47 25 60 25','M84 8Q73 25 60 25']],
    [5.6,['M6 20C24 -16 42 56 60 20C78 -16 96 56 114 20','M6 31C24 -5 42 67 60 31C78 -5 96 67 114 31']],
    [7.2,['M15 25a45 14 -6 1 0 90 -10 45 14 -6 1 0 -90 10','M38 19a22 8 6 1 0 44 2 22 8 6 1 0 -44 -2']],
    [8,['M12 4C63 4 59 36 108 36','M108 4C59 4 63 36 12 36','M31 4L89 36','M89 4L31 36']]
  ];
  function danceGlyph(id) {
    const [period,paths]=dancePaths[id-2720];
    const strokes=paths.map((d,i)=>'<path d="'+d+'" opacity=".3"/><path class="tracer" d="'+d+
      '" pathLength="100" style="--lag:'+(-period*i/paths.length)+'s"/>').join('');
    return '<svg class="dance-glyph" aria-hidden="true" viewBox="0 -8 120 60" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6" style="--period:'+period+'s">'+strokes+'</svg>';
  }
  function opticGlyph(id) {
    // Esquerda para direita, MOVEs 01 a 04. A difusão é indicada pelo disco maior.
    const lights=[12,40,68,96].map((x,i)=>{
      const pair=id===2725 || id===2726;
      const gobo=pair ? (id===2725)===(i===0 || i===3) : id===2123 || id===2125;
      const diffuse=pair ? !gobo : id===2124 || id===2125;
      const split=id!==2124;
      return '<g transform="translate('+x+' 13)">'+
       (diffuse?'<circle r="12" opacity=".18"/><circle r="9" opacity=".26"/>':'')+
       (split?Array.from({length:6},(_,k)=>'<circle r="2.2" cy="-7" transform="rotate('+k*60+')"/>').join(''):'')+
       (gobo?'<path d="M0-5 1-1 5 0 1 1 0 5 -1 1 -5 0 -1 -1Z"/>':'<circle r="2.5"/>')+'</g>';
    }).join('');
    return '<svg class="optic-glyph" aria-hidden="true" viewBox="0 0 108 26" fill="currentColor">'+lights+'</svg>';
  }
  function movement(id){
    if (focusTips[id])return focusGlyph(id);
    if (id>=2720 && id<=2723)return danceGlyph(id);
    if ([2121,2123,2124,2125,2725,2726].includes(id))return opticGlyph(id);
    return '';
  }

  // A decisão de toque ou pressão é a mesma que disparou o comando.
  // Tempos locais em ms de updateAccent (motor.js), sem inferir a saída física.
  const effects=new Map();
  const attackMs=[100,180,420,180], tapMs=[620,2200,2600,4200];
  const releaseMs=[420,600,680,850], tailMs=[850,1450,1650,1800];
  function envelope(t){
    const x=Math.min(1,Math.max(0,t));
    return x*x*(3-2*x);
  }
  function accentGain(fx,now){
    const attack=envelope((now-fx.start)/attackMs[fx.index]);
    return fx.until===Infinity ? attack : (fx.releaseGain ?? attack)*envelope((fx.until-now)/fx.tail);
  }
  function clearAccent(button,fx){
    fx.level?.cancel();
    if(fx.fade){
      fx.fade.onfinish=null;
      fx.fade.cancel();
    }
    fx.level=fx.fade=null;
    fx.until=0;
    button.classList.remove('sounding');
  }
  function accent(button,event,start,parallel){
    const fx=effects.get(button);
    if(!fx || reduced.matches || document.hidden || document.body.classList.contains('in-black'))return;
    const now=performance.now(), age=now-start;
    const attack=attackMs[fx.index];
    const key=(gain,offset)=>({transform:'scaleX('+gain+')',offset,easing:'ease-in-out'});
    if(event==='press'){
      // Impacto simultâneo tem sua própria curva. Uma nova pressão na mesma
      // voz interrompe a cauda anterior, como no motor.
      for(const [other,old] of effects){
        if(old.until && (other===button || old.parallel===parallel))clearAccent(other,old);
      }
      fx.start=start;
      fx.parallel=parallel;
      fx.until=Infinity;
      button.classList.add('sounding');
      fx.level=fx.rail.animate([key(0,0),key(1,1)],{duration:attack,fill:'forwards'});
      if(active && !rate)resume();
      return;
    }
    if(!fx.until)return;
    fx.level.cancel();
    const tap=event==='tap', full=tapMs[fx.index];
    const length=tap ? Math.max(1,full-age) : tailMs[fx.index];
    fx.tail=tap ? Math.min(length,releaseMs[fx.index]) : length;
    fx.until=now+length;
    // O toque completa o ataque desde o primeiro contato. Soltar durante o
    // ataque devolve a luz a partir do ganho já atingido, sem saltar ao pico.
    const gain=envelope(age/attack);
    fx.releaseGain=tap ? null : gain;
    const keys=tap ? [key(0,0),key(1,attack/full),key(1,1-fx.tail/full),key(0,1)] :
      [key(gain,0),key(0,1)];
    fx.level=fx.rail.animate(keys,{duration:tap ? full : length});
    if(tap)fx.level.currentTime=age;
    fx.fade=fx.art.animate([{opacity:1},{opacity:1,offset:1-fx.tail/length},{opacity:0}],
      {duration:length,easing:'ease-in-out'});
    fx.fade.onfinish=()=>clearAccent(button,fx);
  }
  function clearAccents(){
    for(const [btn,fx] of effects)clearAccent(btn,fx);
  }
  function mountAccents(group){
    clearAccents();
    effects.clear();
    if(!group)return;
    const repeat=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
    const patterns=[
      repeat(18,i=>'<path transform="rotate('+20*i+')" d="M0 -4V-'+(i%2?25:42)+'"/>'),
      repeat(4,i=>'<circle r="24" style="--i:'+i+'"/>'),
      repeat(15,i=>'<circle cx="'+(i%5*21-42)+'" cy="'+(i%3*10-10)+'" r="'+(1+i%3)+'" style="--i:'+i+'"/>'),
      repeat(11,i=>'<rect x="'+(i*9-47)+'" y="'+(12-i*3)+'" width="5" height="'+(i*3+6)+'" rx="2" style="--i:'+i+'"/>')
    ];
    group.querySelectorAll('button').forEach((btn,index)=>{
      const art=document.createElement('span');
      art.className='accent-art';
      art.setAttribute('aria-hidden','true');
      art.innerHTML='<svg viewBox="-50 -22 100 44">'+patterns[index]+'</svg>';
      btn.append(art);
      const rail=document.createElement('span');
      rail.className='accent-level';
      rail.setAttribute('aria-hidden','true');
      btn.append(rail);
      effects.set(btn,{art,rail,index,until:0});
    });
  }

  let palette=null, strength=1, intensity=1;
  function spectrum(group,tones){
    palette=tones;
    group.toggleAttribute('data-graded',!!tones);
    if(tones){
      group.style.setProperty('--palette-tone',tones[2]);
      const stops=tones.map((tone,i)=>'color-mix(in srgb,'+tone+' 56%,var(--ink)) '+(16+i*17)+'%');
      group.style.setProperty('--grade','linear-gradient(128deg,'+stops.join(',')+')');
    }else{
      group.style.removeProperty('--palette-tone');
      group.style.removeProperty('--grade');
    }
    if(active)resume();
  }
  const canvas=document.createElement('canvas');
  canvas.className='light-field';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active, beatAt=0, frame=0, time=0, last=0, rate=1;
  const colors={rupture:'#ff5772',ignition:'#ff9136',echo:'#ef7dd9',kaleido:'#40d8e0',
    pendulum:'#35dbad',gravity:'#ab84ff',rain:'#48b7ff',horizon:'#ffb061',ember:'#ff754c',sanctum:'#ffe1aa',
    supernova:'#ff587c',voltage:'#ffc05c',pulse:'#3ad9e6',prisma:'#e78dfa',vortex:'#9387ff',
    tidal:'#58aaff',aurora:'#45dfb8',eden:'#9bdb6c',nebula:'#bc93f7',glory:'#ffe4b9'};
  function signature(card){
    card.style.setProperty('--res-color',colors[card.dataset.resonance]);
  }
  // Distribuição estável para não introduzir cintilações entre quadros.
  const samples={rupture:46,ignition:36,echo:7,kaleido:18,pendulum:18,
    gravity:44,rain:38,horizon:10,ember:34,sanctum:32};
  const seeds=Array.from({length:Math.max(...Object.values(samples))},(_,i)=>[(i*.618034)%1,(i*.37271)%1,(i*.73913)%1]);
  function glow(x,y,r,color,alpha){
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,color+'00');
    ctx.globalAlpha=alpha;
    ctx.fillStyle=gradient;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function line(x,y,u,v,width,alpha,color){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=alpha;ctx.stroke();
  }
  function paint(){
    const id=active.dataset.resonance;
    const tone=palette?.[2] || colors[id];
    if(!tone)return;
    const now=performance.now();
    const t=time, a=t*tau, w=canvas.width,h=canvas.height;
    let burst=0, width=0, still=0, rise=0;
    for(const fx of effects.values()){
      if(fx.until<=now)continue;
      const weight=accentGain(fx,now);
      const age=(now-fx.start)/1000;
      if(fx.index===0)burst=weight;
      if(fx.index===1)width=weight*(.7+.3*sin(age*4));
      if(fx.index===2)still=weight;
      if(fx.index===3)rise=weight*Math.min(1,age*.8);
    }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    // Mesmo centro e escala "contain" das assinaturas (112 × 88). Cada
    // acento abre ou fecha a luz em torno do desenho sem mover o texto.
    const scale=Math.min(h*.84/88,w*.42/112)*(.8+.2*strength+.33*width+.12*rise);
    ctx.setTransform(scale,0,0,scale,w*.74,h*.5);
    ctx.globalCompositeOperation='lighter';
    const pulse=Math.pow(.5+.5*cos(tau*(now-beatAt)*rate/1000),4);
    glow(0,0,75,tone,.08+.18*pulse+.18*rise);
    if(burst)glow(0,0,95,'#ffffff',.85*burst);
    if(still)glow(0,0,50,'#defaff',.24*still);
    if(rise)for(let i=0;i<12;i++){
      const x=(i-6)*9;
      line(x,55,x,42-90*rise*(.62+.36*sin(a+i)),2,.28*rise,palette?.[4] || tone);
    }

    for(let i=0;i<(samples[id] || 0);i++){
      const [u,v,z]=seeds[i], f=(u+t*(.32+v*.38))%1, angle=tau*u;
      const light=i%7===0?'#ffffff':palette?.[i%5] || tone;
      switch(id){
        case 'rupture': {
          const r=10+63*f*f, b=angle+.09*sin(a+z);
          line(r*cos(b),r*sin(b),r*1.48*cos(b),r*1.48*sin(b),.5+z*1.3,1-f,light);
          break;
        }
        case 'ignition': {
          const y=62-f*135,x=(z-.5)*(78-38*f)+12*sin(f*6+t*3+v*4);
          ctx.globalAlpha=sin(f*Math.PI)*.73;
          ctx.strokeStyle=light;ctx.lineWidth=.25+v;
          ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-4,y+7,x+7*sin(f*5+t*3),y+v*24);ctx.stroke();
          break;
        }
        case 'echo': {
          const phase=(i/7+t*.34)%1, r=7+phase*65;
          ctx.strokeStyle=light;
          ctx.globalAlpha=(1-phase)*.74;
          ctx.lineWidth=2.5*(1-phase)+.45;
          for(const axis of [0,Math.PI]){
            ctx.beginPath();
            ctx.arc(0,0,r,axis-.82,axis+.82);ctx.stroke();
          }
          break;
        }
        case 'kaleido': {
          const ring=i%3,b=Math.floor(i/3)*tau/6+t*.65-ring*.16;
          const r=24+ring*13+5*sin(a*.5+ring);
          ctx.beginPath();
          ctx.moveTo(r*cos(b),r*sin(b));
          ctx.lineTo((r+15)*cos(b+.34),(r+15)*sin(b+.34));
          ctx.lineTo(r*cos(b+tau/6),r*sin(b+tau/6));ctx.closePath();
          ctx.fillStyle=palette?.[ring+1] || tone;
          ctx.globalAlpha=.15;ctx.fill();
          ctx.globalAlpha=.38;ctx.lineWidth=1;ctx.strokeStyle=light;ctx.stroke();
          break;
        }
        case 'pendulum': {
          const b=.64*sin(a*.42-i*.046),x=56*sin(b),y=56*cos(b)-31;
          line(0,-31,x,y,i ? .8 : 2.5,(1-i/18)*.65,light);
          glow(x,y,i?3:11,light,.9*(1-i/18));break;
        }
        case 'gravity': {
          const b=angle+t*(.5+2*v),r=22+z*42;
          const x=r*cos(b),y=r*.29*sin(b)-x*.424;
          line(x,y,x+sin(b)*9,y-cos(b)*2.6-sin(b)*3.8,.7+v,.38+z*.42,light);break;
        }
        case 'rain': {
          const y=f*102-76,x=98*z-50-y*.42;
          if(i<4){
            ctx.beginPath();ctx.ellipse(0,25,f*53,f*10,0,0,tau);
            ctx.lineWidth=1.6;ctx.globalAlpha=.68*(1-f);ctx.strokeStyle=light;ctx.stroke();
          }else line(x,y,x+v*7,y-v*17,.6+v,.78*sin(f*Math.PI),light);
          break;
        }
        case 'horizon': {
          ctx.beginPath();
          for(let x=-82;x<=82;x+=4){
            const y=10*sin(x*.055+t*2+i*.28)+4*cos(x*.11-t+i*.24)+i*2.6;
            ctx.lineTo(x,y);
          }
          ctx.lineWidth=1;ctx.globalAlpha=.46;ctx.strokeStyle=palette?.[i%5] || tone;ctx.stroke();break;
        }
        case 'ember': {
          const x=z*84-42+7*sin(t+v*8+f*4),y=52-f*114;
          const size=1.2+v*v*4;
          line(x,y,x-1,y+size*2,size*.7,sin(f*Math.PI)*.67,light);
          glow(x,y,size,light,sin(f*Math.PI)*.88);break;
        }
        case 'sanctum': {
          const x=(u-.5)*122+16*sin(t*.8+z);
          line(0,-36,x,52,.6+v*3,.07+z*.16,light);
          glow(x*f,88*f-36,1+v,light,.68);break;
        }
      }
    }
  }
  function draw(now){
    if(!active || document.hidden || reduced.matches || scrollTimer)return;
    if(now-last<30){frame=requestAnimationFrame(draw);return}
    let speed=rate, envelope=false;
    for(const fx of effects.values()){
      if(fx.until<=now)continue;
      envelope=true;
      const weight=accentGain(fx,now);
      if(fx.index===2)speed*=1-.91*weight;
      if(fx.index===3)speed*=1+.65*weight;
    }
    time+=Math.min(75,now-last)*speed/1000;
    last=now;
    paint();
    if(rate || envelope)frame=requestAnimationFrame(draw);
  }
  // Mantém o último quadro durante a rolagem inercial, sem remover o canvas.
  let scrollTimer=0, lastScroll=-Infinity;
  if(CSS.supports('-webkit-touch-callout','none')){
    document.getElementById('vcRoot').addEventListener('scroll',()=>{
      lastScroll=performance.now();
      if(!active && !scrollTimer)return;
      cancelAnimationFrame(frame);
      clearTimeout(scrollTimer);
      scrollTimer=setTimeout(()=>{
        scrollTimer=0;
        resume();
      },140);
    },{passive:true});
  }
  function resume(){
    cancelAnimationFrame(frame);
    if(!active || document.hidden || scrollTimer)return;
    paint();
    if(!reduced.matches && (rate || Array.from(effects.values()).some(f=>f.until>performance.now()))){
      last=performance.now();
      frame=requestAnimationFrame(draw);
    }
  }
  const resize=new ResizeObserver(()=>{
    if(!active)return;
    const rect=active.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio);
    canvas.width=Math.max(1,Math.round(rect.width*dpr));
    canvas.height=Math.max(1,Math.round(rect.height*dpr));
    paint();
  });
  function play(card,speed=0,expression=1,master=1){
    if(!ctx || (active===card && rate===speed && strength===expression && intensity===master))return;
    strength=expression;
    intensity=master;
    canvas.style.opacity=.18+.56*intensity;
    if(active!==card){
      resize.disconnect();
      canvas.remove();
      active=card;
      time=0;
      if(active){active.append(canvas);resize.observe(active)}
    }
    rate=speed;
    resume();
  }
  function visibility(){
    document.body.classList.toggle('resting',document.hidden);
    if(document.hidden){
      clearTimeout(scrollTimer);
      scrollTimer=0;
      clearAccents();
    }
    resume();
  }
  document.addEventListener('visibilitychange',visibility);
  visibility();
  reduced.addEventListener('change',()=>{
    if(reduced.matches)clearAccents();
    resume();
  });
  function beat(){
    beatAt=performance.now();
  }
  return {emblem,movement,signature,play,spectrum,beat,accent,mountAccents,clearAccents,scrolling:()=>performance.now()-lastScroll<140};
})();
