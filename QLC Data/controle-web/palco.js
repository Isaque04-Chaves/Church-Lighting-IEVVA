// A mesa é a fonte de estado. A animação só consome amostras já recebidas.
const palco = (() => {
  const el = id => document.getElementById(id);
  const widget = id => state.widgets[id]?.data;
  const put = (node, value) => {
    if (node && node.textContent !== value) node.textContent = value;
  };
  const icons = [
    'M3 20V9l9-6 9 6v11H3m9-12v9m-3-6h6',
    'M12 3C9 8 5 11 5 15a7 7 0 0 0 14 0c0-4-4-7-7-12Z M9 15q0 2 2 3',
    'M2 12h3l2-6 4 14 4-17 3 9h4',
    'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
    'M3 7h18M3 17h18M8 4v6m8 4v6'
  ];
  function icon(path) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>';
  }
  let paint, plan, lastSample=0, lastQuery=0, pendingAt=0, black=false;
  let request, visibleCard, observer;
  const fixtureGroups = [Array.from({length:16},(_,i)=>10*i),[282,297,312,327]];
  const overrides = new Set();
  const rgbw = ['0.#FF0000','0.#00FF00','0.#0000FF','0.#FFFFFF'];
  let compatibleGroups=[], mirrorAt=0, lastMirrorQuery=0;
  function hasManualChannels(group) {
    return fixtureGroups[group].some(a=>rgbw.some((_,i)=>overrides.has(a+i+1)));
  }
  function manualActive(group) {
    return fixtureGroups[group].every(a=>rgbw.every((_,i)=>overrides.has(a+i+1)));
  }
  const ready = () => operatorConnected() && operatorCompatible && !vcRoot.inert;
  const query = (universe,start,count) => sendMessage(['QLC+API','getChannelsValues',universe,start,count].join('|'));
  function disconnect() {
    lastSample=lastQuery=pendingAt=0;
    mirrorAt=0;
    black=false;
    overrides.clear();
    request=null;
    observer?.disconnect();
    document.body.classList.remove('in-black');
    for(const item of el('stageStrip').children) put(item,'');
    put(el('stageCue'),'Reconectando…');
  }
  function receive(message) {
    if (typeof message!=='string') return false;
    if(message.startsWith('QLC+API|getFunctionStatus|')) {
      black=message.endsWith('|Running');
      return true;
    }
    if (message.startsWith('FUNCTION|967|')) black=message.split('|')[2]==='Running';
    if (!message.startsWith('QLC+API|getChannelsValues|')) return false;
    const fields=message.split('|');
    const count=(fields.length-2)/4;
    // Respostas do Simple Desk ao liberar um canal têm comprimentos próprios.
    if (count===376 || count===332) {
      const values=[];
      if(count===332) {
        overrides.clear();
        mirrorAt=performance.now();
        compatibleGroups=fixtureGroups.map(addresses=>addresses.every(a=>
          rgbw.every((type,i)=>fields[4*(a+i+1)+4]===type)));
      }
      for(let i=2;i<fields.length;i+=4) {
        const channel=Number(fields[i])-1;
        values[channel]=Number(fields[i+1]);
        if(count===332 && fields[i+3]==='1') overrides.add(channel);
      }
      if(count===376) {

        lastSample=performance.now();
        plan?.draw(values);
        paint?.monitor(values);
      }
      pendingAt=0;
    }
    return true;
  }
  function refresh() {
    if (!ready() || document.hidden || !paint) return;
    const now=performance.now();
    const page=state.selectedPage;
    const fresh=Date.now()-operatorOutputAt<=3500;
    const cue=fresh && operatorSelectedGroups.get(0);
    const current=cue && widget(6+cue*3)?.caption;
    const live=document.querySelector('.resonance-status span')?.textContent;
    const activeBlack=black;
    document.body.classList.toggle('in-black',activeBlack);
    for(const button of document.querySelectorAll('.operator-danger')) {
      const title=activeBlack?'RETOMAR':'BLACKOUT';
      put(button,title);
      if(button.getAttribute('aria-label')!==title)button.setAttribute('aria-label',title);
    }
    if(request && (request.button.getAttribute('aria-pressed')==='true'||now-request.time>3000)){
      request.button.classList.remove('sent');
      request=null;
    }
    put(el('stageCue'),activeBlack?'BLACKOUT':request?'Enviado · '+request.name:current || 'Culto · —');
    put(el('stageLook'),live==='Inativo'?'Cena estática':live || '—');
    put(el('stageTempo'),resonanceStatus.bpm ? resonanceStatus.bpm+' BPM':resonanceStatus.speed+'%');
    put(el('stageColor'),!resonanceStatus.code && (hasManualChannels(0)||hasManualChannels(1))?'RGBW manual':document.querySelector('.palette-label strong')?.textContent || 'Original');
    put(el('stageLevel'),'Master '+Math.round((widget(page===2?2609:43)?.value??0)*100/255)+'%');
    const tap=document.querySelector('.resonance-tempo .vc-button');
    if(tap) {
      tap.classList.toggle('pulsing',!!resonanceStatus.bpm);
      tap.style.setProperty('--beat',60000/(resonanceStatus.bpm||100)+'ms');
    }
    const card=page===2 && document.querySelector('.resonance-card.operator-selected');
    if((card || null)!==visibleCard){
      observer.disconnect();
      visibleCard?.classList.remove('flow');
      visibleCard=card || null;
      if(card)observer.observe(card);
    }
    if(now-lastSample>2500)plan?.stale();
    paint.status();
    if(now-pendingAt<1200 && pendingAt)return;
    const map=page===3 || page===4;
    if(now-lastQuery<(map?200:page===1?480:1500))return;
    lastQuery=pendingAt=now;
    query(1,1,376);
    if(page===1 || now-lastMirrorQuery>1500 || !mirrorAt) {
      query(5,1,332);
      lastMirrorQuery=now;
    }
  }

  // U5 é a base interna lida pelo motor. Os índices começam em zero.
  function manual(group,rgba,explicitRelease=false) {
    if(!ready() || !compatibleGroups[group] || !mirrorAt) return;
    if(rgba && (resonanceStatus.code || performance.now()-mirrorAt>2500))return;
    // Uma seleção automática não deve apagar edições parciais externas.
    if(!rgba && !explicitRelease && !manualActive(group))return;
    for(const address of fixtureGroups[group]) {
      for(let i=0;i<4;i++){
        const channel=address+1+i;
        const absolute=2049+channel;
        if(rgba){
          sendMessage('CH|'+absolute+'|'+rgba[i]);
          overrides.add(channel);
        } else if(overrides.delete(channel))sendMessage('QLC+API|sdResetChannel|'+absolute);
      }
    }
    lastQuery=0;
  }
  function colors() {
    const holders=[...vcRoot.querySelectorAll('[data-console="CORES"] > :is(.operator-pars,.operator-panels)')];
    const nav=holders[0].previousElementSibling;
    const samples=[...nav.children].map((btn,i)=>{
      btn.setAttribute("aria-label",btn.textContent);
      btn.insertAdjacentHTML('afterbegin',icon([scenePaths[9],scenePaths[27],scenePaths[15]][i]));
      return btn.appendChild(document.createElement('i'));
    });
    const moves=document.createElement('button');
    moves.textContent='MOVEs ↗';
    moves.onclick=()=>setSelectedPage(3);
    moves.setAttribute('aria-label','MOVEs');
    const moveSample=moves.appendChild(document.createElement('i'));
    nav.append(moves);
    const editor=document.createElement('details');
    editor.className='paint';
    editor.innerHTML=`<summary>Cor personalizada <output></output></summary>
      <div class="mix"><div class="wheel" role="slider" aria-label="Matiz" tabindex="0" aria-valuemin="0" aria-valuemax="359"><i></i></div>
      <div class="components"></div>
      <div class="mix-actions"><button>Aplicar RGBW</button><button>Usar cena</button><button>☆ Favoritar</button></div>
      <div class="favorites"></div></div>`;
    const [apply,reset,save]=editor.querySelectorAll('button');
    const wheel=editor.querySelector('.wheel'), favorites=editor.querySelector('.favorites');
    const output=editor.querySelector('output');
    let hue=0, saturation=100, group=0;
    const sliders=['Saturação','R','G','B','W'].map((label,i)=>{
      const row=document.createElement('label');
      row.innerHTML=label+'<input aria-label="'+label+'" type="range" max="'+(i?255:100)+'" value="0"><output></output>';
      editor.querySelector('.components').append(row);
      return row.querySelector('input');
    });
    const read=()=>sliders.slice(1).map(s=>Number(s.value));
    function show() {
      const [r,g,b,w]=read();
      const rgb=[r,g,b].map(v=>Math.min(255,v+w));
      apply.style.setProperty('--sample','rgb('+rgb.join(',')+')');
      sliders.forEach(s=>put(s.nextElementSibling,s.value));
      wheel.setAttribute('aria-valuenow',Math.round(hue)%360);
      wheel.firstChild.style.transform='rotate('+hue+'deg) translateY('+(-saturation*.63)+'px)';
    }
    function mix() {
      sliders[0].value=saturation;
      [0,4,2].forEach((offset,i)=>{
        const k=(offset+hue/60)%6;
        sliders[i+1].value=Math.round(255*(1-saturation/100*Math.max(0,Math.min(k,4-k,1))));
      });
      show();
    }
    function load(rgba) {
      rgba.forEach((v,i)=>sliders[i+1].value=v);
      const [r,g,b]=rgba, high=Math.max(r,g,b), diff=high-Math.min(r,g,b);
      if(diff) hue=(360+60*(high===r?(g-b)/diff:high===g?2+(b-r)/diff:4+(r-g)/diff))%360;
      sliders[0].value=saturation=high?100*diff/high:0;
      show();
    }
    sliders.forEach((s,i)=>s.oninput=()=>{
      if(i)load(read());
      else {saturation=Number(s.value);mix();}
    });
    function point(e){
      const rect=wheel.getBoundingClientRect();
      const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
      hue=(Math.atan2(x,-y)*180/Math.PI+360)%360;
      saturation=Math.min(100,Math.hypot(x,y)*200/rect.width);
      mix();
    }
    wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);point(e)};
    wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId))point(e)};
    wheel.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();hue=(hue+(e.key==='ArrowLeft'?359:1))%360;mix();
    };
    let saved=[];
    try{saved=JSON.parse(localStorage.getItem('ievva.rgbw')||'[]').filter(a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite)).slice(0,8)}catch{}
    function drawSaved(){
      favorites.replaceChildren();
      for(const color of saved){
        const button=document.createElement('button');
        button.setAttribute('aria-label','RGBW '+color.join(' '));
        button.style.background='rgb('+color.slice(0,3).map(v=>Math.min(255,v+color[3])).join(',')+')';
        button.onclick=()=>load(color);
        favorites.append(button);
      }
    }
    save.onclick=()=>{
      const color=read();
      saved=[color,...saved.filter(a=>String(a)!==String(color))].slice(0,8);
      try{localStorage.setItem('ievva.rgbw',JSON.stringify(saved))}catch{}
      drawSaved();
    };
    drawSaved();mix();
    apply.onclick=()=>manual(group,read());
    reset.onclick=()=>manual(group,null,true);
    function choose(index){
      group=index;
      editor.hidden=index>1;
      if(!editor.hidden)holders[index].after(editor);
    }
    nav.addEventListener('click',e=>{
      const index=[...nav.children].indexOf(e.target.closest('button'));
      if(index>=0 && index<3) choose(index);
    });
    choose(0);
    const smoke=document.querySelector('.operator-smoke');
    const machines=operatorContainer(smoke,'machines');
    machines.innerHTML='<span></span><span></span>';
    return {
      status(){
        if(group>1)return;
        const active=hasManualChannels(group);
        const valid=mirrorAt && performance.now()-mirrorAt<2500 && compatibleGroups[group];
        put(output,!valid?'Aguardando RGBW compatível':active?(manualActive(group)?'Manual · Usar cena para liberar':'RGBW parcial · Usar cena para liberar'):
          resonanceStatus.code?'Pare a ressonância para aplicar':'');
        reset.disabled=!valid || !active;
        apply.disabled=!valid || !!resonanceStatus.code;
        apply.title=apply.disabled?'Pare a ressonância para editar a base':'';
      },
      monitor(frame){
        [0,282,344].forEach((a,i)=>{
          const rgb=i===2?[255,172+frame[a+3]*.32,103+frame[a+3]*.59]:[1,2,3].map(j=>Math.min(255,frame[a+j]+frame[a+4]));
          samples[i].style.background='rgb('+rgb.join(',')+')';
          samples[i].title='Amostra do primeiro aparelho';
          put(samples[i],Math.round(frame[a]*100/255)+'%');
        });
        const moveColor=frame[207];
        moveSample.style.background=beamColor(moveColor);
        put(moveSample,Math.round(frame[205]/2.55)+'%');
        [280,342].forEach((a,i)=>put(machines.children[i],'Máquina 0'+(i+1)+'  ·  Ejeção '+Math.round(frame[a]/2.55)+'%  ·  Ar '+Math.round(frame[a+1]/2.55)+'%'));
      }
    };
  }

  function beamColor(value) {
    return ({20:'#ff4747',55:'#527aff',110:'#ffb537'})[value]||'#e7f4ff';
  }
  function spatial() {
    const grid=document.querySelector('.operator-move-scene-buttons');
    const map=document.createElement('div');
    map.className='floor';
    grid.before(map);
    const svgNS='http://www.w3.org/2000/svg';
    const points=[[50,26],[50,65],[20,12],[50,9],[72,46],[15,47],[83,14],[50,43],[50,87],[82,84],[20,84]];
    map.innerHTML=`<div class="hall"><svg viewBox="0 0 140 180" preserveAspectRatio="none" aria-hidden="true">
      <defs><pattern id="seats" width="9" height="10" patternUnits="userSpaceOnUse"><rect width="6" height="6" rx="1" fill="#91aecb" opacity=".22"/></pattern></defs>
      <rect width="140" height="40" fill="#4ce0db" opacity=".11"/>
      <path d="M0 40H140M0 90H140" stroke="#8eacc1" stroke-width=".5"/>
      <path d="M6 90H59V180H6Z M81 90H134V180H81Z" fill="url(#seats)"/>
      </svg></div><div class="beam-readout"><b>Projeção estimada</b><small>Saída QLC+ · aguardando</small></div>`;
    const hall=map.firstChild, svg=hall.firstChild, info=map.lastChild;
    points.forEach(([x,y],i)=>{
      const button=document.createElement('button');
      button.style.left=x+'%';button.style.top=y+'%';
      button.textContent=['Ministro','Igreja','Músicos','Púlpito','Cruzados','Laterais','Teto','Altar','Centro','Fundo','Corredor'][i];
      button.onclick=()=>{if(ready())operatorEl({id:900+i}).click()};
      hall.append(button);
    });
    const beams=[-4.17,-3.18,3.18,4.17].map((x,i)=>{
      const source={x,y:3.75,z:.87};
      const group=document.createElementNS(svgNS,'g');
      const report=document.createElement('output');
      info.append(report);
      svg.append(group);
      const rays=Array.from({length:5},()=>{
        const line=document.createElementNS(svgNS,'line');
        line.setAttribute('x1',70+x*10);line.setAttribute('y1',8.7);
        line.setAttribute('stroke-width','1.5');
        group.append(line);
        return line;
      });
      return frame=>{
        const a=200+i*20;
        const pan=256*frame[a]+frame[a+1],tilt=256*frame[a+2]+frame[a+3];
        const dim=frame[a+5],color=frame[a+7],prism=frame[a+9]>=8;
        const rgb=beamColor(color);
        const axis=hallProjection(i,source,operatorObservedFocus);
        const effects=[prism?'Prisma':'',frame[a+8]?'Gobo '+frame[a+8]:'',frame[a+11]?'Uniforme':''].filter(Boolean);
        put(report,'M'+(i+1)+'   '+Math.round(dim/2.55)+'%   ·   Cor '+color+'\nP '+((43520-pan)*90/10240).toFixed(1)+'°   T '+((tilt-32512)*100/28160).toFixed(1)+'°  '+effects.join(' '));
        report.style.borderLeftColor=rgb;
        group.style.opacity=dim/255;
        rays.forEach((line,j)=>{
          line.style.display=j && !prism?'none':'';
          if(j&&!prism)return;
          const [dx,dy,dz]=axis.direction(pan,tilt,j*Math.PI/2,j>0);
          const reach=Math.min(dy>0?.85/dy:-3.75/dy,dz>0?24.13/dz:-.87/dz,dx>0?(7-x)/dx:(-7-x)/dx);
          const endX=70+10*(x+reach*dx),endY=Math.min(179,8.7+reach*dz*10);
          line.setAttribute('stroke',rgb);
          const point=[endX,endY];
          if (!point.every(Number.isFinite)) { line.style.display='none'; return; }
          const previous=line.targetPoint || point;
          if(previous[0]===point[0] && previous[1]===point[1] && line.targetPoint)return;
          line.targetPoint=point;
          line.setAttribute('x2',endX);
          line.setAttribute('y2',endY);
          if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            for(const [axis,k] of [['x2',0],['y2',1]]){
              const anim=line.querySelector('[attributeName="'+axis+'"]') || document.createElementNS(svgNS,'animate');
              anim.setAttribute('attributeName',axis);
              anim.setAttribute('from',previous[k]);
              anim.setAttribute('to',point[k]);
              anim.setAttribute('dur','.24s');
              if(!anim.parentNode)line.append(anim);
              anim.beginElement();
            }
          }
        });
      };
    });
    const status=info.querySelector('small');
    const technical=[...document.querySelectorAll('.move-numbers')].map((box,i)=>{
      const limits=document.createElement('small');
      limits.className='axis-limits';
      box.append(limits);
      return frame=>{
        const range=Array.from({length:4},(_,k)=>{
          const id=2004+8*i+k*2;
          return widget(id).value+256*widget(id+1).value-180;
        });
        const a=200+i*20;
        const pan=(43520-256*frame[a]-frame[a+1])*90/10240;
        const tilt=(256*frame[a+2]+frame[a+3]-32512)*100/28160;
        put(limits,`QLC+  P ${pan.toFixed(1)}°  T ${tilt.toFixed(1)}°\nLimites P ${range[0]}…${range[1]}° · T ${range[2]}…${range[3]}°`);
      };
    });
    const editor=document.querySelector('.move-scene-editor select');
    if(editor) {
      const memory=document.createElement('output');
      editor.after(memory);
      const label=()=>put(memory,'Editando memória '+(editor.selectedIndex+1)+' · '+editor.selectedOptions[0].textContent);
      editor.addEventListener('change',label);
      label();
    }
    return {
      draw(frame) {
        if(state.selectedPage===4)technical.forEach(update=>update(frame));
        if(state.selectedPage!==3 || !map.offsetWidth)return;
        put(status,'DMX da mesa · Pan / Tilt');
        beams.forEach(update=>update(frame));
        [...hall.querySelectorAll('button')].forEach((btn,i)=>btn.setAttribute('aria-pressed',operatorEl({id:900+i}).getAttribute('aria-pressed')||'false'));
      },
      stale(){put(status,'Aguardando dados da mesa')}
    };
  }
  function mount(){
    request=null;
    observer?.disconnect();
    observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('flow',e.isIntersecting)));
    visibleCard=null;
    black=[127,255,2].includes(Number(widget(5)?.state));
    if(ready())sendMessage('QLC+API|getFunctionStatus|967');
    document.querySelectorAll('.page-tab').forEach((tab,i)=>tab.insertAdjacentHTML('afterbegin',icon(icons[i])));
    document.querySelectorAll('.operator-scene .vc-button').forEach(btn=>{
      const index=widget(btn.dataset.id).functionId-192;
      btn.style.setProperty('--duration',([1250,880,1080,1650,920,1450][index]||500)+'ms');
    });
    document.querySelectorAll('.live-accents button').forEach((button,i)=>{
      button.insertAdjacentHTML('afterbegin',icon([scenePaths[18],icons[3],'M8 4v16M16 4v16','M3 18v-3m6 3V9m6 9V6m6 12V2'][i]));
    });
    paint=colors();
    plan=spatial();
    refresh();
  }
  document.addEventListener('click',event=>{
    if(!ready())return;
    const btn=event.target.closest('.vc-button,[data-cult-scene]');
    if(!btn)return;
    const id=Number(btn.dataset.cultScene||btn.dataset.id);
    const scene=widget(id)?.functionId;
    if(scene>=192 && scene<=199){
      for(const group of [0,1])manual(group);
    } else {
      const group=operatorGroupByWidget.get(id)?.group;
      if(group===1 || group===3)manual(group===1?0:1);
    }
    if((scene>=192 && scene<=199) || (id>=900 && id<=910)){
      request?.button.classList.remove('sent');
      request={button:btn,time:performance.now(),name:widget(id).caption};
      btn.classList.add('sent');
    }
  },true);
  // Geometria do simulador sala3d e referências calibradas da função 960.
// Curva de Hermite monotônica. Não ultrapassa os pontos de referência.
function pitchAt(points,t){
 const slopes=points.slice(1).map(([x,y],i)=>(y-points[i][1])/(x-points[i][0]));
 function tangent(i){
  if(i===0)return slopes[0];
  if(i===slopes.length)return slopes[i-1];
  const a=slopes[i-1],b=slopes[i];
  return a*b<=0?0:2*a*b/(a+b);
 }
 for(let i=0;i<slopes.length;i++){
  const [x,y]=points[i],[next,to]=points[i+1];
  if(t>next)continue;
  const h=next-x,u=Math.max(0,(t-x)/h);
  return y+(to-y)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1));
 }
 return points[points.length-1][1];
}
// Semiabertura estimada. Na seção circular, (acos(k)-k*sqrt(1-k²))/π = 0,15.
const beamSlope=.085, segmentCut=.58513742;
function hallProjection(index,src,focus){
 const depth=6.5, resonanceRoof=6, resonanceAltar=7;
 const roof=resonancePosition(resonanceRoof,index);
 const front=resonancePosition(resonanceAltar,index);
 const church=resonancePosition(1,index);
 const yaw=pan=>(43520-pan)*2*Math.PI/65536;
 // Ângulos inferidos pela altura e pela distância horizontal até cada alvo.
 const elevation=(pose,y,z)=>Math.atan2((y-src.y)*Math.cos(yaw(pose.pan)),z-src.z);
 const floor=z=>elevation(front,.02,z);
 const points=[
  [roof.tilt,elevation(roof,4.6,25)+Math.atan(segmentCut*beamSlope)],
  [church.tilt,elevation(church,.02,14)],
  [front.tilt-2816,floor(depth+1.32)],
  [front.tilt,floor(depth)],
  [front.tilt+2816,floor(depth-1.32)],
  [32512,-Math.PI/2]
 ];
 // Os pares de palco têm Pan e Tilt próximos mas destinos distintos.
 // Correções locais, contínuas e sem sobreposição na trajetória entre as memórias.
 const targets=[{pose:resonancePosition(0,index),z:3.52},{pose:resonancePosition(3,index),z:2.65}];
 const separation=Math.hypot(targets[0].pose.pan-targets[1].pose.pan,
  targets[0].pose.tilt-targets[1].pose.tilt);
 for(const target of targets){
  const dz=target.z-src.z;
  target.yaw=Math.atan2(-src.x,dz);
  target.pitch=Math.atan2(.615-src.y,Math.hypot(src.x,dz));
 }
 return {roof,front,direction(pan,tilt,theta,prism){
  let a=yaw(pan),b=pitchAt(points,tilt);
  if(focus===1 || focus===4)for(const target of targets){
   const {pose}=target;
   const d=Math.hypot(pan-pose.pan,tilt-pose.tilt);
   const weight=1-resonanceSmooth(d/Math.max(1,Math.min(separation,1200)));
   a+=weight*(target.yaw-yaw(pose.pan));
   b+=weight*(target.pitch-pitchAt(points,pose.tilt));
  }
  const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
  // Deslocamentos ortogonais ao eixo óptico, inclusive perto da vertical.
  const radius=prism?Math.tan(.045):0;
  const dx=radius*Math.cos(theta),dy=radius*Math.sin(theta);
  return [sa*cb+ca*dx-sa*sb*dy,sb+cb*dy,ca*cb-sa*dx-ca*sb*dy];
 }};
}

var resonancePanSnapshots = [[[39, 45696], [68, 39821], [100, 33280], [100, 33280]], [[100, 33280], [100, 33280], [100, 33280], [100, 33280]], [[100, 33280], [100, 33280], [100, 33280], [100, 33280]], [[55, 42432], [81, 37210], [100, 33280], [100, 33280]], [[71, 39168], [52, 43085], [100, 33280], [100, 33280]], [[100, 33280], [100, 33280], [52, 43085], [74, 38515]], [[100, 33280], [97, 33946], [100, 33280], [97, 33946]], [[100, 33280], [100, 33280], [100, 33280], [100, 33280]]];
var resonanceTiltSnapshots = [[[47, 17626], [61, 21542], [61, 21542], [47, 17626]], [[31, 13056], [31, 13056], [31, 13056], [31, 13056]], [[96, 31334], [96, 31334], [96, 31334], [96, 31334]], [[43, 16320], [54, 19584], [54, 19584], [43, 16320]], [[22, 10445], [22, 10445], [22, 10445], [22, 10445]], [[19, 9792], [22, 10445], [22, 10445], [22, 10445]], [[12, 7834], [12, 7834], [12, 7834], [12, 7834]], [[70, 24154], [70, 24154], [70, 24154], [70, 24154]]];
function resonanceSmooth(value) {
  const t=Math.min(1,Math.max(0,value));
  return t*t*(3-2*t);
}
function resonancePosition(scene,index) {
  const id=800+8*scene+2*index;
  const pan=state.widgets[id].data.value, tilt=state.widgets[id+1].data.value;
  const x=resonancePanSnapshots[scene][index],y=resonanceTiltSnapshots[scene][index];
  return {
    pan:pan===50?43520:pan===x[0]?x[1]:Math.round(53760-pan*204.8),
    tilt:tilt===y[0]?y[1]:Math.round(4352+tilt*281.6)
  };
}
  return {mount,refresh,receive,disconnect};
})();
