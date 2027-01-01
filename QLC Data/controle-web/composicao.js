/* Retorno compartilhado da sessão e orientação local. Nenhuma sugestão
 * aciona a mesa. Só um clique explícito envia comandos. */
const composicao = (() => {
  const mark = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2C11 9 9 11 2 12c7 1 9 3 10 10 1-7 3-9 10-10-7-1-9-3-10-10Z"/></svg>';
  const scenes=['','Recepção','Louvor','Pregação','Oração','Avisos','Encerramento'];
  let view, previous=0, confirmedAt=0, pending=-1, nextRead=0, changedAt=0;

  function reset() {
    view=null;
    previous=confirmedAt=nextRead=changedAt=0;
    pending=-1;
  }
  function invalidate() {
    changedAt=performance.now();
    nextRead=0;
    // A leitura anterior deixou de ser válida. Não oferecer um toque que
    // seria recusado antes do próximo ciclo de atualização da superfície.
    if(view)renderMemory(changedAt);
  }
  function mount(page) {
    reset();
    const toolbar=page.querySelector('.resonance-toolbar');
    const guide=document.createElement('small');
    guide.className='stage-guide';
    guide.hidden=true;
    guide.innerHTML=mark+'<span></span><b></b>';
    toolbar.querySelector('.resonance-status').append(guide);
    const back=document.createElement('button');
    back.type='button';
    back.className='stage-return';
    back.hidden=back.disabled=true;
    back.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2"/></svg><span><small>Voltar</small><strong></strong></span><em></em>';
    toolbar.querySelector('.cult-picker').before(back);
    const front=document.createElement('button');
    front.type='button';
    front.className='front-lock';
    front.disabled=true;
    front.setAttribute('aria-label','Proteger ministração com COBs e MOVEs 2 e 3 em Ministro');
    front.title='Manter os COBs estáveis e focar os MOVEs 2 e 3 em Ministro';
    front.setAttribute('aria-pressed','false');
    front.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2 3 6v6q0 6 9 10 9-4 9-10V6Z"/><path d="m8 12 3 3 5-6"/></svg><span>Ministração<small>COBs + MOVE 02 e 03</small></span><b>—</b><i aria-hidden="true"></i>';
    front.onclick=()=>{
      if (front.disabled || !frontReady(performance.now()) || !liveCommand(view.fixed?1153:1152)) return;
      view.waitUntil=performance.now()+1800;
      invalidate();
    };
    page.append(front);
    view={front,frontLabel:front.querySelector('b'),fixed:false,waitUntil:0,back,guide,cards:resonanceView.cards,accents:page.querySelectorAll('.live-accents button'),
      speed:page.querySelector('.resonance-speeds'),palettes:page.querySelectorAll('.palette-option'),
      label:guide.querySelector('span'),action:guide.querySelector('b'),slot:0,marked:null,lock:0};
    // Se outro tablet mudou o destino entre o contato e a soltura, cancelar.
    let pressed;
    back.onpointerdown=()=>{pressed=previous;};
    back.onpointercancel=()=>{pressed=null;};
    back.onkeydown=event=>{
      if (event.repeat && (event.key==='Enter' || event.key===' ')) event.preventDefault();
    };
    back.onclick=event=>{
      const code=slotCode(), now=performance.now();
      if ((event.detail && pressed!==previous) || !available(now) || back.disabled) return;
      view.lock=now+550;
      back.disabled=true;
      requestResonance(1141+code-11,code);
    };
  }
  function frontReady(now) {
    return confirmedAt>0 && confirmedAt>=changedAt && now-confirmedAt<3200 && now>=view.waitUntil &&
      operatorReady() && !document.hidden && !document.body.classList.contains('in-black');
  }
  function renderFront(now) {
    const {front,fixed}=view;
    const disabled=!frontReady(now);
    if (front.disabled!==disabled) front.disabled=disabled;
    const label=now<view.waitUntil ? 'Enviando' : !confirmedAt || confirmedAt<changedAt || now-confirmedAt>=3200 ? '—' : fixed ? 'Ativa' : 'Inativa';
    if (view.frontLabel.textContent!==label) view.frontLabel.textContent=label;
    if (front.getAttribute('aria-pressed')!==String(fixed)) front.setAttribute('aria-pressed',String(fixed));
  }
  function slotCode() { return previous ? 11+Math.floor((previous-1)/9) : 0; }
  function available(now) {
    return previous && view && now>=view.lock && confirmedAt>=changedAt && now-confirmedAt<3200 && operatorConnected() &&
      operatorCompatible && !vcRoot.inert && !document.hidden && !document.body.classList.contains('in-black') &&
      !resonanceStatus.pending && slotCode()!==resonanceTarget(resonanceStatus.code);
  }
  // U3 247–248, banco 45. Recusar leituras parciais ou forçadas pelo Simple Desk.
  function receive(fields) {
    if (!view || pending<0) return;
    const requested=pending;
    pending=-1;
    if (requested<changedAt) return;
    const settings=Number(fields[3])-1, raw=Number(fields[7]), slot=raw%128;
    if (fields[5]!=='0' || fields[9]!=='0' || !Number.isInteger(settings) || settings<0 ||
        settings>=105 || !Number.isInteger(slot) || raw<0 || raw>218 || slot>90) {
      previous=confirmedAt=0;
      renderFront(performance.now());
      view.back.hidden=view.back.disabled=true;
      return;
    }
    if (view.fixed!==(raw>=128)) view.waitUntil=0;
    view.fixed=raw>=128;
    previous=slot;
    confirmedAt=performance.now();
    confirmPerformance(expressionSetting,settings%21);
    confirmPerformance(transitionSetting,Math.floor(settings/21));
    renderMemory(confirmedAt);
  }
  function renderMemory(now) {
    renderFront(now);
    const {back}=view;
    if (previous && view.slot!==previous) {
      const name=resonancePresets[slotCode()-1].name;
      const palette=(previous-1)%9;
      const color=view.palettes[palette]?.dataset.name || 'Original';
      back.querySelector('strong').textContent=name;
      back.querySelector('em').textContent=color;
      const title='Voltar para '+name+' com a paleta '+color;
      back.setAttribute('aria-label',title);
      back.title=title+'. Mantém o geral e o TAP em curso.';
      const samples=palette && paletteSamples[palette-1];
      back.style.setProperty('--recall',samples?'linear-gradient(90deg,'+samples.slice(1).join(',')+')':'var(--accent)');
      view.slot=previous;
    }
    if (back.hidden!==!previous) back.hidden=!previous;
    const disabled=!available(now);
    if (back.disabled!==disabled) back.disabled=disabled;
  }
  // Cenas confirmadas, na ordem do seletor de Culto. Na fala, só sugerir
  // redução de uma composição já ativa. Luz branca e Apagar não pedem efeitos.
  function suggestion(cue,code,bpm,paused) {
    if (!cue || cue>6 || code>=resonanceStopCode || resonanceStatus.pending) return null;
    if (!code) {
      const look=[0,18,bpm>=135?12:bpm>=95?13:bpm?17:14,0,20,0,18][cue];
      return look && view.cards.get(look);
    }
    if (code<11) return null;
    if (paused) return cue===2 ? view.speed : null;
    if (cue===3 || cue===4 || cue===5) return view.accents[2];
    if (cue===1 || cue===6) return code<16 ? view.accents[2] : view.accents[1];
    if (expressionSetting.known && expressionSetting.index<=8) return view.accents[3];
    if (code<=12 && bpm>=130) return view.accents[0];
    return view.accents[code>=16 ? 3 : 1];
  }
  function guide(cue,scene) {
    const {code,bpm,paused}=resonanceStatus;
    const current=suggestion(cue,code,bpm,paused) || null;
    if (view.marked===current && view.scene===scene) return;
    view.scene=scene;
    if (view.marked) {
      view.marked.removeAttribute('data-suggested');
      view.marked.removeAttribute('aria-description');
    }
    view.marked=current;
    view.guide.hidden=!current;
    if (!current) return;
    const title='Sugestão para '+scenes[cue];
    view.label.textContent=title;
    view.action.textContent=current===view.speed ? 'Velocidade' :
      current.querySelector('strong')?.textContent || current.textContent.trim();
    current.setAttribute('data-suggested','');
    current.setAttribute('aria-description',title);
  }
  function refresh(now,cue,scene,black,query) {
    if (!view) return;
    // Reutiliza o ciclo de atualização do palco. As abas em segundo plano
    // recebem os comandos pelo socket e consultam o banco ao reconectar.
    const upcoming=confirmedAt && state.selectedPage===2 && now-confirmedAt>=1500;
    if (!black && (upcoming || now>=nextRead) && now-changedAt>125 && (pending<0 || now-pending>1200)) {
      pending=now;
      nextRead=now+(state.selectedPage===2 ? 1500 : 5000);
      query(3,247,2);
    }
    if (state.selectedPage!==2) return;
    renderMemory(now);
    guide(black || !scene ? 0 : cue,scene);
  }
  // Fora da aba de performance a consulta normal ocorre a cada 5 segundos.
  function protection(now) {
    const ttl=state.selectedPage===2 ? 3200 : 6500;
    return view && confirmedAt && now-confirmedAt<ttl ? view.fixed : null;
  }
  return {mount,reset,invalidate,receive,refresh,protection};
})();
