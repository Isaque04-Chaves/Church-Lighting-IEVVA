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
  let paint, readTechnical, lastSample=0, lastQuery=0, pendingAt=0, black=false;
  let request, visibleCard, observer, surface, lastRange=0;
  // Último canal em U1 necessário à faixa de PARs, ao editor de eixos e à mesa de cores.
  const parsEnd=155, axesEnd=264, stageEnd=376, mirrorEnd=332;
  const rgbw = ['0.#FF0000','0.#00FF00','0.#0000FF','0.#FFFFFF'];
  // Canais de visor em U5. Os recortes começam no primeiro R de cada grupo,
  // distinguíveis da leitura periódica e das respostas do Simple Desk.
  const mixes = [Array.from({length:16},(_,i)=>2+10*i),[284,299,314,329]].map(reds=>{
    const channels=reds.flatMap(r=>rgbw.map((_,i)=>r+i));
    return {channels,first:channels[0],size:channels.at(-1)-channels[0]+1,
      compatible:false,active:0,readSize:0,release:null};
  });
  let mirrorAt=0, lastMirrorQuery=0;
  const hasManualChannels = group => mixes[group].active>0;
  const manualActive = group => mixes[group].active===mixes[group].channels.length;
  // Mesma amostra do monitor de saída. Nenhum relógio ou pedido extra.
  const line = el('parLine');
  const lenses = Array.from({length:16}, () => line.appendChild(document.createElement('i')));
  const levels = [];
  let pendingLine=null;
  function renderLine() {
    if(!pendingLine || document.hidden || artePalco.scrolling())return;
    const frame=pendingLine;
    pendingLine=null;
    line.removeAttribute('data-stale');
    lenses.forEach((lens,i)=>{
      const a=10*i, white=frame[a+4];
      const rgb=[1,2,3].map(j=>Math.min(255,frame[a+j]+white));
      // Um único estilo por PAR. A intensidade modula o brilho sem mover a grade.
      const color=frame[a] && Math.max(...rgb) ? 'rgba('+rgb.join(',')+','+frame[a]/255+')' : '';
      if(levels[i]===color)return;
      levels[i]=color;
      lens.style.backgroundColor=color;
    });
  }
  // Símbolos distinguem comandos imediatos, destinos e óptica sem trocar os widgets.
  function moveControls(){
    const page=vcRoot.querySelector('[data-console="MOVIMENTOS"]');
    if(!page)return;
    const paths={
      258:'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 8a4 4 0 1 0 .01 0',
      259:'M12 2v10M7 5a9 9 0 1 0 10 0',
      908:'M12 2v6m0 8v6M2 12h6m8 0h6M12 5a7 7 0 1 0 .01 0',
      911:'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
      2724:'M5 5h14v14H5z',
      900:'M12 3a4 4 0 1 0 .01 0M4 21a8 7 0 0 1 16 0',
      901:icons[0],902:'M9 17V5l12-3v14M9 17a3 3 0 1 0 0 .1M21 16a3 3 0 1 0 0 .1M9 9l12-3',
      903:'M4 5h16l-2 5H6zM9 10l1 10m5-10-1 10M6 20h12',
      904:'M4 19 20 5h-6m6 0v6M20 19 4 5h6M4 5v6',905:'M2 12h20M8 6l-6 6 6 6m8-12 6 6-6 6',
      906:'M3 4h18M12 21V8m-6 6 6-6 6 6',907:'M3 20h18M12 3v13m-6-6 6 6 6-6',
      909:'M3 5h18M3 19h18M5 9l5 3-5 3m14-6-5 3 5 3',910:'M4 21 9 3m11 18L15 3m-3 3v3m0 4v6',
      2121:'M12 2 22 20H2zM12 2v12L2 20m10-6 10 6',2123:'M12 2 22 20H2zM12 10a3 3 0 1 0 .01 0',
      2124:'M12 3a9 9 0 1 0 .01 0M12 7a5 5 0 1 0 .01 0',2125:'M12 3a9 9 0 1 0 .01 0M12 5l6 11H6z',
      2725:'M9 12H2l4-4m-4 4 4 4m9-4h7l-4-4m4 4-4 4M12 4v16',
      2726:'M2 12h7L5 8m4 4-4 4m17-4h-7l4-4m-4 4 4 4M12 4v16',
      2103:'M4 12a8 8 0 1 1 3 6M4 5v7h7'
    };
    const tones=['#f8fbff','#5196ff','#ffb246','#ff485d'];
    const pairs=[[0,0],[1,1],[2,2],[3,3],[1,0],[2,0],[1,2],[3,1]];
    page.querySelectorAll('.vc-button').forEach(btn=>{
      const id=Number(btn.dataset.id);
      if(paths[id])btn.insertAdjacentHTML('afterbegin',icon(paths[id]));
      if(btn.closest('.operator-move-colors')){
        const [a,b]=pairs[id>=2170?id-2170+4:id-2160];
        btn.style.setProperty('--left',tones[a]);
        btn.style.setProperty('--right',tones[b]);
      }
    });
    // A escolha de painel sempre aparece antes da seção fixa de cores.
    const optics=page.querySelector('.operator-move-combinations:not(.operator-dances)');
    if(optics)page.querySelector('.operator-dances')?.after(optics);
    const nav=page.querySelector('.panel-switch');
    const stop=page.querySelector('[data-id="2724"]');
    if(nav && stop){
      const strip=document.createElement('div');
      strip.className='move-strip';
      nav.before(strip);
      strip.append(nav,stop);
    }
  }
  function stageControls() {
    moveControls();
    const cult=vcRoot.querySelector('.operator-cult-body');
    const all=vcRoot.querySelector('.operator-general-actions');
    if(cult && all)cult.prepend(all);
    const swatches={BRANCO:'#fff',AMBAR:'#ffb046',AZUL:'#448dff',ROXO:'#b16aff',
      VERMELHO:'#ff484f',VERDE:'#44df95',ROSA:'#ff76bf',CIANO:'#3bf0fb',
      AMARELO:'#ffdc54',LAVANDA:'#b2acff',TURQUESA:'#38ead4',
      QUENTE:'#ffbf81',NEUTRO:'#ffefda',FRIO:'#c8e5ff'};
    vcRoot.querySelectorAll('.operator-color').forEach(btn=>{
      btn.style.setProperty('--chip',swatches[widget(btn.dataset.id)?.caption] || 'var(--accent)');
    });
    const palette=vcRoot.querySelector('.palette-label');
    surface={
      cards:vcRoot.querySelector('.resonance-buttons'),
      expression:vcRoot.querySelector('.live-expression input'),
      drawer:vcRoot.querySelector('.smoke-drawer'),
      paletteName:palette?.querySelector('strong'),
      options:el('paletteOptions')
    };
    if(palette) {
      const samples=document.createElement('span');
      samples.className='current-samples';
      samples.setAttribute('aria-hidden','true');
      palette.append(samples);
      surface.samples=samples;
    }
  }
  function showPalette() {
    const samples=surface.samples;
    if(!samples || samples.dataset.index===String(resonanceStatus.palette))return;
    const option=surface.options?.children[resonanceStatus.palette];
    if(!option)return;
    samples.replaceChildren(...Array.from(option.querySelectorAll('i'),chip=>chip.cloneNode(false)));
    samples.dataset.index=resonanceStatus.palette;
    artePalco.spectrum(surface.cards,paletteSamples[resonanceStatus.palette-1]?.slice(1));
  }
  const strip=el('stageStrip');
  const cueSymbols=[icons[0],
    'M2 16h20M5 13a7 7 0 0 1 14 0M6 20h12',
    'M4 10v6m4-12v16m4-13v10m4-14v18m4-12v6',
    'M3 5h6l3 2 3-2h6v13h-6l-3 2-3-2H3zM12 7v13',
    'M12 3Q4 11 4 15a8 6 0 0 0 16 0q0-4-8-12ZM12 12v7',
    'M2 10h5l11-6v16L7 14H2ZM7 14l2 6',
    'M2 14h20M6 14a6 6 0 0 1 12 0M5 18h14M9 21h6',
    'M12 2v20M2 12h20M5 5l14 14M5 19 19 5',
    'M12 2v10M7 5a9 9 0 1 0 10 0'];
  const signatures={
    'Explosiva':'M2 13h4l3-7 3 14 3-17 3 10h4',
    'Cinética':'M2 12h3l4-8 6 16 4-8h3',
    'Fluida':'M1 12q6-14 11 0t11 0',
    'Atmosférica':'M2 10q6-5 10 0t10 0M2 16q6-5 10 0t10 0'
  };
  let surfaceKey='';
  function updateShield(value) {
    const shield=el('stageShield');
    if(shield.dataset.fixed===String(value))return;
    shield.dataset.fixed=String(value);
    shield.title=value===null?'Aguardando estado da proteção':value?'Ministração protegida':'Proteção desligada';
    shield.setAttribute('aria-label',shield.title);
  }
  function stageReadout(now,page,cue,current,live) {
    const {code,bpm,speed,palette,paused,pending}=resonanceStatus;
    const manual=!code && (hasManualChannels(0)||hasManualChannels(1));
    const level=Math.round((widget(page===2?2609:43)?.value??0)*100/255);
    updateShield(composicao.protection(now));
    const key=[cue,live,bpm,speed,palette,manual,level,black,request?.name].join('|');
    if(surfaceKey===key)return;
    surfaceKey=key;
    const score=resonancePresets[resonanceTarget(code)-1];
    const name=manual?'RGBW manual':surface.paletteName?.textContent || 'Original';
    const colors=!manual && paletteSamples[palette-1];
    const sent=request && widget(request.button.dataset.cultScene||request.button.dataset.id)?.functionId;
    const cueName=black?'BLACKOUT':sent>=192 && sent<=199?'Enviado · '+request.name:current || 'Culto · —';
    put(el('stageCue'),cueName);
    el('cueMark').setAttribute('d',cueSymbols[cue]||icons[0]);
    el('lookMark').setAttribute('d',signatures[score?.family]||'M3 12h18');
    strip.toggleAttribute('data-running',!!score && !black && !paused);
    const status=live==='Inativo'?'Cena estática':live || '—';
    put(el('stageLook'),score && !pending && code<resonanceStopCode && !paused?score.name:status);
    el('stageLook').title=status;
    const tempo=el('stageTempo');
    tempo.toggleAttribute('data-bpm',!!bpm);
    tempo.style.setProperty('--beat',60000/(bpm||100)+'ms');
    put(tempo,bpm ? bpm+' BPM':speed+'%');
    tempo.title=bpm?'Andamento pelo TAP':'Velocidade manual';
    put(el('stageColor'),name);
    el('stagePalette').title=name;
    strip.style.setProperty('--spectrum',colors?'linear-gradient(90deg,'+colors.slice(1).join(',')+')':'linear-gradient(90deg,var(--muted),var(--ink))');
    put(el('stageLevel'),level+'%');
    el('stageLevel').setAttribute('aria-label','Intensidade geral '+level+'%');
  }
  function disconnect() {
    pendingLine=null;
    line.dataset.stale='';
    lastSample=lastQuery=pendingAt=lastRange=lastMirrorQuery=0;
    mirrorAt=0;
    black=false;
    for(const mix of mixes) {
      mix.active=mix.readSize=0;
      mix.compatible=false;
      mix.release=null;
    }
    request=null;
    artePalco.mountAccents(null);
    paint?.clearSmoke();
    paint=readTechnical=surface=visibleCard=null;
    artePalco.play(null);
    observer?.disconnect();
    document.body.classList.remove('in-black');
    for(const item of el('stageStrip').querySelectorAll('span')) put(item,'');
    put(el('stageCue'),'Reconectando…');
    updateShield(null);
    strip.removeAttribute('data-running');
    strip.style.removeProperty('--spectrum');
    el('stageTempo').removeAttribute('data-bpm');
    surfaceKey='';
  }
  function showBlackout(active) {
    black=active;
    if (active) {releaseAccent();artePalco.clearAccents()}
    for (const button of document.querySelectorAll('.live-accents button')) button.disabled=active;
    document.body.classList.toggle('in-black',active);
    const title=active?'RETOMAR':'BLACKOUT';
    for(const button of document.querySelectorAll('.operator-danger')) {
      put(button,title);
      button.setAttribute('aria-label',title);
      button.setAttribute('aria-pressed',String(active));
      button.classList.toggle('operator-selected',active);
    }
  }
  function receive(fields) {
    const count=(fields.length-2)/4;
    const mix=mixes.find(item=>item.first===Number(fields[2]));
    if(mix) {
      finishRelease(mix,fields,count);
    } else if(fields[2]==='1' && count===mirrorEnd) {
      mirrorAt=performance.now();
      for(const group of mixes) readMix(group,fields,1);
    } else if(fields[2]==='1' && [parsEnd,axesEnd,stageEnd].includes(count)) {
      const values=[];
      for(let i=2;i<fields.length;i+=4) {
        values[Number(fields[i])-1]=Number(fields[i+1]);
      }
      pendingAt=0;
      lastSample=performance.now();
      pendingLine=values;
      renderLine();
      if(state.selectedPage===4 && count>=axesEnd)readTechnical?.(values);
      if(count===stageEnd)paint?.monitor(values);
    }
    return true;
  }
  function refresh() {
    if (!operatorReady() || document.hidden || !paint) return;
    const now=performance.now();
    const page=state.selectedPage;
    const fresh=Date.now()-operatorOutputAt<=3500;
    const cue=fresh && operatorSelectedGroups.get(0);
    const current=cue && widget(6+cue*3)?.caption;
    composicao.refresh(now,cue,current,black,readChannels);
    const live=resonanceView?.statusName.textContent;
    if(request && (request.button.getAttribute('aria-pressed')==='true'||now-request.time>3000)){
      request.button.classList.remove('sent');
      request=null;
    }
    stageReadout(now,page,cue,current,live);
    const card=page===2 && resonanceView?.cards.get(resonanceTarget(resonanceStatus.code));
    if((card || null)!==visibleCard){
      observer.disconnect();
      visibleCard?.classList.remove('flow');
      visibleCard=card || null;
      if(card)observer.observe(card);
    }
    const playing=visibleCard?.classList.contains('flow') && !black;
    const pace=resonanceStatus.bpm ? resonanceStatus.bpm/60 : resonanceStatus.speed/100;
    const expression=Number(surface.expression?.value??100)/100;
    const master=(widget(2609)?.value??255)/255;
    artePalco.play(playing ? visibleCard : null,resonanceStatus.paused ? 0 : pace,expression,master);
    if(!lastSample || now-lastSample>2500) {
      pendingLine=null;
      if(!line.hasAttribute('data-stale'))line.dataset.stale='';
    } else renderLine();
    showPalette();
    paint.status(now);
    if(now-pendingAt<1200 && pendingAt)return;
    const technical=page===4;
    const full=page===1 || (page===2 && surface.drawer?.open);
    const range=full?stageEnd:technical?axesEnd:parsEnd;
    if(range===lastRange && now-lastQuery<(technical?200:page===1?480:1500))return;
    lastRange=range;
    lastQuery=pendingAt=now;
    readChannels(1,1,range);
    // O espelho continua necessário em todas as abas para devolver o RGBW ao Culto.
    if(page===1 || now-lastMirrorQuery>=1500 || !mirrorAt) {
      readChannels(5,1,mirrorEnd);
      lastMirrorQuery=now;
    }
  }

  function readMix(mix,fields,first) {
    const active=[];
    for(const [i,channel] of mix.channels.entries()) {
      const offset=2+4*(channel-first);
      const override=fields[offset+3];
      if(Number(fields[offset])!==channel || fields[offset+2]!==rgbw[i%4] ||
         (override!=='0' && override!=='1')) {
        mix.compatible=false;
        mix.active=0;
        return null;
      }
      if(override==='1')active.push(channel);
    }
    mix.compatible=true;
    mix.active=active.length;
    return active;
  }
  function applyMix(group,rgba) {
    const mix=mixes[group];
    if(!operatorReady() || !mix.compatible || !mirrorAt || resonanceStatus.code || performance.now()-mirrorAt>2500)return;
    mix.release=null;
    writeMirror(mix.channels,rgba);
    mix.active=mix.channels.length;
    lastQuery=0;
  }
  // Outro operador pode ter aplicado ou liberado RGBW desde a última leitura.
  // Consulte só o grupo afetado, sem atrasar o disparo da cena.
  function releaseMix(group,explicit=false) {
    if(!operatorReady())return;
    const mix=mixes[group];
    // O WebAccess não ecoa um ID de pedido. Se ainda falta uma resposta,
    // varie o fim da leitura dentro de U5 para distinguir o novo recorte.
    // Os canais extras são somente leitura e nunca entram em readMix.
    const next=mix.readSize+1;
    mix.readSize=mix.readSize && mix.first+next-1<=512 ? next : mix.size;
    mix.release={at:performance.now(),explicit};
    readChannels(5,mix.first,mix.readSize);
  }
  function finishRelease(mix,fields,count) {
    // Uma resposta perdida ou atrasada não deve bloquear o próximo pedido.
    if(!mix.readSize || count!==mix.readSize)return;
    mix.readSize=0;
    const release=mix.release;
    mix.release=null;
    if(!release || !operatorReady() || performance.now()-release.at>1200)return;
    const active=readMix(mix,fields,mix.first);
    // Somente o comando explícito Usar cena libera uma edição parcial.
    if(!active?.length || (!release.explicit && active.length!==mix.channels.length))return;
    resetMirror(active);
    mix.active=0;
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
      <div class="mix-actions"><button>Aplicar RGBW</button><button>Usar cena</button></div></div>`;
    const [apply,reset]=editor.querySelectorAll('button');
    const wheel=editor.querySelector('.wheel');
    const output=editor.querySelector('output');
    let hue=0, saturation=100, peak=255, group=0;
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
      wheel.firstChild.style.setProperty('--hue',hue+'deg');
      wheel.firstChild.style.setProperty('--saturation',saturation/100);
    }
    function mix() {
      sliders[0].value=saturation;
      // HSV com vermelho no topo da roda. Mudar matiz ou saturação preserva
      // o pico RGB do ajuste manual e nunca escreve no canal W.
      [5,3,1].forEach((offset,i)=>{
        const k=(offset+hue/60)%6;
        sliders[i+1].value=Math.round(peak*(1-saturation/100*Math.max(0,Math.min(k,4-k,1))));
      });
      show();
    }
    function load(rgba) {
      rgba.forEach((v,i)=>sliders[i+1].value=v);
      const [r,g,b]=rgba;
      peak=Math.max(r,g,b);
      const diff=peak-Math.min(r,g,b);
      if(diff) hue=(360+60*(peak===r?(g-b)/diff:peak===g?2+(b-r)/diff:4+(r-g)/diff))%360;
      sliders[0].value=saturation=peak?100*diff/peak:0;
      show();
    }
    sliders.forEach((s,i)=>s.oninput=()=>{
      if(i===4)show();
      else if(i)load(read());
      else {saturation=Number(s.value);mix();}
    });
    function point(e){
      const rect=wheel.getBoundingClientRect();
      const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
      // O zoom da grade afeta a caixa visível, mas não o offsetWidth.
      const radius=rect.width/2*(1-wheel.firstChild.offsetWidth/wheel.offsetWidth);
      if(!(radius>0))return;
      if(x || y)hue=(Math.atan2(x,-y)*180/Math.PI+360)%360;
      saturation=Math.min(100,Math.hypot(x,y)*100/radius);
      mix();
    }
    wheel.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return;
      wheel.setPointerCapture(e.pointerId);
      point(e);
    };
    wheel.onpointermove=e=>{if(e.isPrimary && wheel.hasPointerCapture(e.pointerId))point(e)};
    wheel.onkeydown=e=>{
      if(e.key==='Home')hue=0;
      else if(e.key==='End')hue=359;
      else if(e.key==='ArrowLeft' || e.key==='ArrowDown')hue=(hue+359)%360;
      else if(e.key==='ArrowRight' || e.key==='ArrowUp')hue=(hue+1)%360;
      else return;
      e.preventDefault();
      mix();
    };
    mix();
    apply.onclick=()=>applyMix(group,read());
    reset.onclick=()=>releaseMix(group,true);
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
    samples.forEach(sample=>{sample.title='Amostra do primeiro aparelho';});
    const machines=operatorContainer(smoke,'machines','Saída das máquinas de fumaça');
    const readouts=[280,342].map((offset,i)=>{
      const row=document.createElement('div');
      row.innerHTML='<b>Máquina 0'+(i+1)+'</b><span>Ejeção <strong>—</strong></span><span>Ar <strong>—</strong></span>';
      machines.append(row);
      return {offset,values:row.querySelectorAll('strong')};
    });
    let smokeAt=0;
    function clearSmoke(){
      smokeAt=0;
      for (const {values} of readouts) values.forEach(node=>put(node,'—'));
    }
    return {
      clearSmoke,
      status(now){
        if(smokeAt && now-smokeAt>2500)clearSmoke();
        if(group>1)return;
        const active=hasManualChannels(group);
        const valid=mirrorAt && now-mirrorAt<2500 && mixes[group].compatible;
        put(output,!valid?'Aguardando RGBW compatível':active?(manualActive(group)?'Manual · Usar cena para liberar':'RGBW parcial · Usar cena para liberar'):
          resonanceStatus.code?'Pare a ressonância para aplicar':'');
        const disableReset=!valid || !active, disableApply=!valid || !!resonanceStatus.code;
        if(reset.disabled!==disableReset)reset.disabled=disableReset;
        if(apply.disabled!==disableApply)apply.disabled=disableApply;
        const title=!valid?'Aguardando RGBW compatível':disableApply?'Pare a ressonância para editar a base':'';
        if(apply.title!==title)apply.title=title;
      },
      monitor(frame){
        [0,282,344].forEach((a,i)=>{
          const rgb=i===2?[255,172+frame[a+3]*.32,103+frame[a+3]*.59]:[1,2,3].map(j=>Math.min(255,frame[a+j]+frame[a+4]));
          samples[i].style.background='rgb('+rgb.join(',')+')';
          put(samples[i],Math.round(frame[a]*100/255)+'%');
        });
        const moveColor=frame[207];
        moveSample.style.background=beamColor(moveColor);
        put(moveSample,Math.round(frame[205]/2.55)+'%');
        smokeAt=performance.now();
        for (const {offset,values} of readouts) {
          values.forEach((node,i)=>put(node,Math.round(frame[offset+i]*100/255)+'%'));
        }
      }
    };
  }

  function beamColor(value) {
    return ({20:'#ff4747',55:'#527aff',110:'#ffb537'})[value]||'#e7f4ff';
  }
  function technicalReadouts() {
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
    return frame=>technical.forEach(update=>update(frame));
  }
  // Durante um acento, o dedo secundário pode receber pointerup sem click.
  // Aceite o comando somente se o toque terminar dentro do mesmo botão.
  const safetyPress=new WeakMap();
  function bindSafety(button) {
    button.onpointerdown=event=>{
      safetyPress.delete(button);
      if (event.button!==0 || !operatorReady()) return;
      const secondary=event.pointerType==='touch' && !event.isPrimary;
      if (secondary && !(heldAccent || heldImpact)) return;
      if (secondary) event.preventDefault();
      safetyPress.set(button,{id:event.pointerId,secondary,black});
    };
    button.onpointercancel=()=>safetyPress.delete(button);
    button.onpointerup=event=>{
      const press=safetyPress.get(button);
      if (!press?.secondary || press.id!==event.pointerId) return;
      if (operatorReady() && press.black===black && (heldAccent || heldImpact) &&
          button.contains(document.elementFromPoint(event.clientX,event.clientY))) button.click();
    };
  }
  function mount(){
    request=null;
    artePalco.play(null);
    observer?.disconnect();
    observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('flow',e.isIntersecting)));
    visibleCard=null;
    showBlackout([1,2,127,255].includes(Number(widget(5)?.state)));
    document.querySelectorAll('.operator-safety .vc-button').forEach(bindSafety);
    if(operatorReady())readBlackout();
    document.querySelectorAll('.page-tab').forEach((tab,i)=>tab.insertAdjacentHTML('afterbegin',icon(icons[i])));
    document.querySelectorAll('.operator-scene .vc-button').forEach(btn=>{
      const index=widget(btn.dataset.id).functionId-192;
      artePalco.emblem(btn,index);
      btn.style.setProperty('--duration',([1250,880,1080,1650,920,1450][index]||500)+'ms');
    });
    document.querySelectorAll('.live-accents button').forEach((button,i)=>{
      button.insertAdjacentHTML('afterbegin',icon([scenePaths[18],icons[3],'M8 4v16M16 4v16','M3 18v-3m6 3V9m6 9V6m6 12V2'][i]));
    });
    artePalco.mountAccents(vcRoot.querySelector('.live-accents'));
    stageControls();
    paint=colors();
    readTechnical=technicalReadouts();
    refresh();
  }
  document.addEventListener('click',event=>{
    if(!operatorReady())return;
    const btn=event.target.closest('.vc-button,[data-cult-scene]');
    if(!btn)return;
    const id=Number(btn.dataset.cultScene||btn.dataset.id);
    const scene=widget(id)?.functionId;
    if (scene===967 || scene===377) {
      const press=safetyPress.get(btn);
      // Não duplique o toque secundário nem inverta uma decisão de outro
      // operador que chegou enquanto o primeiro dedo ainda estava na tela.
      if (event.detail && press && (press.secondary || (scene===967 && press.black!==black))) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      releaseAccent();
    }
    if (scene===967) {
      // Um botão de outra aba pode estar apenas monitorando (127).
      // O Toggle nativo o ligaria outra vez mesmo ao tocar em RETOMAR.
      event.preventDefault();
      event.stopImmediatePropagation();
      liveCommand(967,!black);
      return;
    }
    if(scene>=192 && scene<=199){
      for(const group of [0,1])releaseMix(group);
    } else {
      const group=operatorGroupByWidget.get(id)?.group;
      if(group===1 || group===3)releaseMix(group===1?0:1);
    }
    if((scene>=192 && scene<=199) || (id>=900 && id<=910)){
      request?.button.classList.remove('sent');
      request={button:btn,time:performance.now(),name:widget(id).caption};
      btn.classList.add('sent');
    }
  },true);
  return {mount,refresh,receive,disconnect,showBlackout};
})();
