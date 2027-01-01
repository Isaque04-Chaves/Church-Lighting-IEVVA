// Apresentação local. Uma única superfície animada acompanha o cartão selecionado.
const artePalco = (() => {
  const tau = Math.PI * 2;
  const {sin,cos} = Math;
  const marks = [
    // Acolhimento, música, livro, oração, anúncio, horizonte, luz e desligamento.
    ['#ffb675','M12 54V32a20 20 0 0 1 40 0v22M21 54V32a11 11 0 0 1 22 0v22M32 48V29m-7 7 7-7 7 7'],
    ['#b497ff','M6 29v6m8-15v24m9-34v44m9-30v16m9-27v38m9-32v26m8-17v8'],
    ['#6ecfff','M32 25Q23 16 8 17v26q15-1 24 8 9-9 24-8V17q-15-1-24 8v26M15 25l10 3m-10 6 10 3m14-9 10-3m-10 12 10-3'],
    ['#ef92c6','M32 9Q11 29 13 40a19 16 0 0 0 38 0Q53 29 32 9ZM32 55Q17 44 32 25q15 19 0 30M10 11l5 6m39-6-5 6'],
    ['#60dcca','M10 26v13h10l19 10V15L20 26Zm10 0v13l5 13h-8l-4-13m33-15q7 8 0 16m6-22q12 14 0 28'],
    ['#ff9161','M6 39h52M13 33a20 20 0 0 1 38 0M14 46h36m-29 7h22M32 5v4M9 14l4 4m42-4-4 4'],
    ['#e9f6ff','M32 4v12m0 32v12M4 32h12m32 0h12M12 12l8 8m24 24 8 8m0-40-8 8M20 44l-8 8M32 21a11 11 0 1 0 .01 0'],
    ['#a0b4ce','M32 6v24m-12-16a22 22 0 1 0 24 0']
  ];
  function emblem(btn,index) {
    const [tone,path]=marks[index];
    btn.style.setProperty('--tone',tone);
    // Camadas de curvas fechadas formam um relevo óptico diferente em cada cena.
    let contours='';
    for(let j=0;j<19;j++){
      const r=41+j*1.7;
      let d='';
      for(let k=0;k<=120;k++){
        const angle=tau*k/120;
        const radius=r+(2+j*.36)*sin((3+index%5)*angle+j*.21+index);
        d+=(k?'L':'M')+(radius*cos(angle)).toFixed(1)+' '+(radius*sin(angle)).toFixed(1);
      }
      contours+='<path d="'+d+'Z" opacity="'+(.52-j*.024)+'"/>';
    }
    btn.insertAdjacentHTML('afterbegin','<svg class="emblem" viewBox="-80 -80 160 160" aria-hidden="true" fill="none"><g stroke="currentColor" stroke-width=".75">'+contours+'</g><path transform="translate(-32 -32)" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" d="'+path+'"/></svg>');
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

  // A animação observa o estado dos botões após o envio aceito. A comunicação
  // de toque, pressão simultânea e cancelamento permanece em bindAccent.
  const effects=new Map();
  const tapMs=[620,2200,2600,4200], tailMs=[850,1450,1650,1800];
  const accentObserver=new MutationObserver(changes=>{
    const now=performance.now();
    for(const {target} of changes) {
      const fx=effects.get(target);
      if(!fx)continue;
      fx.fade?.cancel();
      if(target.getAttribute('aria-pressed')==='true'){
        fx.start=now;
        fx.until=Infinity;
        target.classList.add('sounding');
        if(active && !rate)resume();
        continue;
      }
      const age=now-fx.start;
      const short=age<200 && !fx.cancelled;
      const length=short ? tapMs[fx.index]-age : tailMs[fx.index];
      fx.cancelled=false;
      fx.until=now+length;
      fx.tail=short ? Math.min(length,[420,600,680,850][fx.index]) : length;
      if(reduced.matches || document.hidden || !target.getClientRects().length || document.body.classList.contains('in-black')){
        target.classList.remove('sounding');
        fx.until=0;
        continue;
      }
      fx.fade=fx.art.animate([{opacity:1},{opacity:1,offset:1-fx.tail/length},{opacity:0}],
        {duration:length,easing:'ease-in-out'});
      fx.fade.onfinish=()=>target.classList.remove('sounding');
    }
  });
  function clearAccents(){
    for(const [btn,fx] of effects){
      fx.fade?.cancel();
      fx.until=0;
      btn.classList.remove('sounding');
    }
  }
  function mountAccents(group){
    accentObserver.disconnect();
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
      const fx={art,index,until:0};
      effects.set(btn,fx);
      btn.addEventListener('pointercancel',()=>{fx.cancelled=true});
      accentObserver.observe(btn,{attributes:true,attributeFilter:['aria-pressed']});
    });
  }

  let palette=null, strength=1, intensity=1;
  function spectrum(group,tones){
    palette=tones;
    group.toggleAttribute('data-graded',!!tones);
    if(tones)group.style.setProperty('--grade','linear-gradient(124deg,'+tones.join(',')+')');
    else group.style.removeProperty('--grade');
    if(active)resume();
  }
  const canvas=document.createElement('canvas');
  canvas.className='light-field';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active, beatAt=0, frame=0, time=0, last=0, rate=1;
  const colors={rupture:'#ff355e',ignition:'#ff8723',echo:'#ff6adb',kaleido:'#30e7df',
    pendulum:'#2effcb',gravity:'#996aff',rain:'#1fbdff',horizon:'#fea967',ember:'#ff6024',sanctum:'#ffe7af'};
  // Distribuição estável para não introduzir cintilações entre quadros.
  const seeds=Array.from({length:88},(_,i)=>[(i*.618034)%1,(i*.37271)%1,(i*.73913)%1]);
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
      const weight=fx.until===Infinity?1:Math.min(1,(fx.until-now)/fx.tail);
      const age=(now-fx.start)/1000;
      if(fx.index===0)burst=weight;
      if(fx.index===1)width=weight*(.7+.3*sin(age*4));
      if(fx.index===2)still=weight;
      if(fx.index===3)rise=weight*Math.min(1,age*.8);
    }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    const scale=Math.min(h/100,w/169)*(.76+.24*strength+.33*width+.12*rise);
    ctx.setTransform(scale,0,0,scale,w*.73,h*.49);
    ctx.globalCompositeOperation='lighter';
    const pulse=Math.pow(.5+.5*cos(tau*(now-beatAt)*rate/1000),4);
    glow(0,0,75,tone,.08+.18*pulse+.18*rise);
    if(burst)glow(0,0,95,'#ffffff',.85*burst);
    if(still)glow(0,0,50,'#defaff',.24*still);
    if(rise)for(let i=0;i<12;i++){
      const x=(i-6)*9;
      line(x,55,x,42-90*rise*(.62+.36*sin(a+i)),2,.28*rise,palette?.[4] || tone);
    }

    for(let i=0;i<seeds.length;i++){
      const [u,v,z]=seeds[i], f=(u+t*(.32+v*.38))%1, angle=tau*u;
      const light=i%7===0?'#ffffff':palette?.[i%5] || tone;
      switch(id){
        case 'rupture': {
          const r=3+74*f*f, b=angle+.09*sin(a+z);
          line(r*cos(b),r*sin(b),r*1.48*cos(b),r*1.48*sin(b),.25+z,1-f,light);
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
          if(i>=26)break;
          const r=(i/26+t*.48)%1;
          ctx.beginPath();ctx.ellipse(0,0,1+36*r,1+65*r,.15*sin(t),0,tau);
          ctx.strokeStyle=light;ctx.lineWidth=.5+u;ctx.globalAlpha=(1-r)*(.5+.42*cos(24*r));ctx.stroke();
          break;
        }
        case 'kaleido': {
          if(i>=48)break;
          const ring=i%4,b=Math.floor(i/4)*tau/12+sin(t*.9+ring)*.36;
          const r=14+ring*14+6*sin(a*.5+ring);
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(r*cos(b),r*sin(b));ctx.lineTo(r*1.4*cos(b+.24),r*1.4*sin(b+.24));ctx.closePath();
          ctx.globalAlpha=.18;ctx.fillStyle=palette?.[[0,3,1,4][ring]] || ['#ffa842',tone,'#ff4764','#fff6ba'][ring];ctx.fill();
          break;
        }
        case 'pendulum': {
          if(i>=36)break;
          const b=.66*sin(a*.42-i*.035),x=68*sin(b),y=68*cos(b)-43;
          line(0,-43,x,y,.38,(1-i/36)*.65,light);
          glow(x,y,i?2:8,light,.85*(1-i/36));break;
        }
        case 'gravity': {
          const b=angle+t*(.5+2*v),r=13+z*52;
          const x=r*cos(b),y=r*.32*sin(b)-x*.32;
          line(x,y,x+sin(b)*6,y-cos(b)*2-sin(b)*2,.4+v,.3+z*.5,light);break;
        }
        case 'rain': {
          const y=f*160-82,x=115*z-62-y*.23;
          line(x,y,x+v*4,y-v*18,.3+v,.7*sin(f*Math.PI),light);break;
        }
        case 'horizon': {
          if(i>=28)break;
          ctx.beginPath();
          for(let x=-125;x<=70;x+=3){
            const y=14*sin(x*.055+t*2+i*.14)+6*cos(x*.11-t+i*.1)+i*.85-9;
            ctx.lineTo(x,y);
          }
          ctx.lineWidth=.7;ctx.globalAlpha=.4;ctx.strokeStyle=palette?.[Math.floor(i/6)] || (i%3?tone:'#52caff');ctx.stroke();break;
        }
        case 'ember': {
          const x=z*100-56+9*sin(t+v*8+f*4),y=65-f*135;
          glow(x,y,.65+v*v*4,light,sin(f*Math.PI)*.9);break;
        }
        case 'sanctum': {
          const x=(u-.5)*138+19*sin(t*.8+z);
          line(0,-51,x,65,.5+v*3,.06+z*.14,light);
          glow(x*f,116*f-51,1+v,light,.6);break;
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
      const weight=fx.until===Infinity?1:Math.min(1,(fx.until-now)/fx.tail);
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
    canvas.style.opacity=.23+.77*intensity;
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
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',()=>{
    if(reduced.matches)clearAccents();
    resume();
  });
  function beat(){
    beatAt=performance.now();
  }
  return {emblem,movement,play,spectrum,beat,mountAccents,clearAccents,scrolling:()=>performance.now()-lastScroll<140};
})();
