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

  const canvas=document.createElement('canvas');
  canvas.className='light-field';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active, frame=0, time=0, last=0, rate=1;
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
    const tone=colors[id];
    if(!tone)return;
    const t=time, a=t*tau, w=canvas.width,h=canvas.height;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    const scale=Math.min(h/100,w/169);
    ctx.setTransform(scale,0,0,scale,w*.73,h*.49);
    ctx.globalCompositeOperation='lighter';
    glow(0,0,64,tone,.16+.045*sin(a));
    for(let i=0;i<seeds.length;i++){
      const [u,v,z]=seeds[i], f=(u+t*(.32+v*.38))%1, angle=tau*u;
      const light=i%5===0?'#ffffff':tone;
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
          ctx.globalAlpha=.18;ctx.fillStyle=['#ffa842',tone,'#ff4764','#fff6ba'][ring];ctx.fill();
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
          ctx.lineWidth=.7;ctx.globalAlpha=.4;ctx.strokeStyle=i%3?tone:'#52caff';ctx.stroke();break;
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
    time+=Math.min(64,now-last)*rate/1000;
    last=now;
    paint();
    frame=requestAnimationFrame(draw);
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
    if(rate && !reduced.matches){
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
  function play(card,speed=0){
    if(!ctx || (active===card && rate===speed))return;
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
  reduced.addEventListener('change',resume);
  return {emblem,play,scrolling:()=>performance.now()-lastScroll<140};
})();
