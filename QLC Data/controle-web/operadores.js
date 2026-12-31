/* Apresentação para o projeto IEVVA no QLC+ 5.3.1.
 * Widgets vêm de /vc.json; limites gravados no projeto não são editáveis nesta interface.
 */
// Guia visual local. A mesa publica BPM, sem posição absoluta no compasso.
let lastLocalTap = -Infinity;
let beatIndex = 0;
function markLocalTap(dots) {
  const now = performance.now();
  beatIndex = now - lastLocalTap > 1800 ? 0 : (beatIndex + 1) % 4;
  lastLocalTap = now;
  updateBeatGuide(resonanceStatus.bpm, 1);
  // Reinicia a fase apenas no toque, nunca durante o feedback de canais.
  for (const dot of dots.children) dot.getAnimations?.().forEach(animation => animation.currentTime = 0);
}
function resetBeatGuide() {
  lastLocalTap = -Infinity;
  beatIndex = 0;
  updateBeatGuide(0, 0);
}
function updateBeatGuide(bpm, taps) {
  const dots = document.querySelector('.beat-dots');
  if (!dots) return;
  const running = bpm >= 45 && bpm <= 200;
  dots.classList.toggle('running', running);
  if (!running && !taps) {
    lastLocalTap = -Infinity;
  }
  const interval = running ? 60000 / bpm : 0;
  Array.from(dots.children).forEach((dot, i) => {
    const offset = (i - beatIndex + 4) % 4;
    dot.classList.toggle('marked', !running && !!taps && offset === 0);
    dot.style.animationDuration = interval * 4 + 'ms';
    dot.style.animationDelay = (offset - 4) * interval + 'ms';
  });
}

const nativeRenderPages = renderPages;
const nativeSetStatus = setStatus;
const nativeSelectPage = setSelectedPage;
const nativeApplyFramePage = applyFramePage;
const nativeSendMessage = sendMessage;
const nativeHandleSocketMessage = handleSocketMessage;
let lastResponseAt = 0;
// VC_PAGE altera a página nativa e reconstrói seus itens QML. Cada navegador
// navega localmente; valores/comandos dos equipamentos continuam compartilhados.
sendMessage = function (message) {
  if (message.startsWith('VC_PAGE|')) return;
  if ((!operatorCompatible || vcRoot.inert) && message !== 'QLC+API|isProjectLoaded') return;
  return nativeSendMessage(message);
};
handleSocketMessage = function (event) {
  if (event.currentTarget && event.currentTarget !== state.socket) return;
  const data = event.data;
  if (typeof data !== 'string') return;
  lastResponseAt = performance.now();
  // O monitor recebe quadros grandes. Decodifique-os uma única vez, no palco.
  if (data.startsWith('VC_PAGE|') || palco.receive(data)) return;
  const [source, command, raw] = data.split('|', 3);
  if (command === 'SLIDER') resonanceMessage(Number(source), raw);
  if (source==='FUNCTION' && raw==='Running') observePerformance(Number(command));
  if (operatorStatusMessage(source, command, raw)) return;
  return nativeHandleSocketMessage(event);
};
// A apresentação usa suas abas próprias para efeitos e posições.
applyFramePage = function (id, pageIndex) {
  nativeApplyFramePage(id, Number(id) === 500 ? 0 : pageIndex);
};
let operatorCompatible = false;
const operatorRhythmsOpen = new Map();
const operatorPatterns = ['PISCA LENTO', 'PISCA RAPIDO', 'PULSO SUAVE', 'ALTERNADO', 'DUPLO FLASH', 'VARREDURA', 'CAUDA', 'LUZ CONTINUA'];

// Início dos controles compartilhados com o simulador
let heldAccent=null, heldImpact=null;
function finishAccent(hold,completed=false) {
  const parallel=hold===heldImpact;
  if (parallel) heldImpact=null;
  else heldAccent=null;
  const {button,timer,send,index,started}=hold;
  clearInterval(timer);
  button.classList.remove('live-active');
  button.setAttribute('aria-pressed','false');
  const tap=completed && performance.now()-started<200;
  if (parallel) send(tap ? 1138 : 1139);
  else send(tap ? 1122+index : 1135);
}
function releaseAccent() {
  if (heldImpact) finishAccent(heldImpact);
  if (heldAccent) finishAccent(heldAccent);
}
function bindAccent(button,index,send) {
  function press(token) {
    // Só Impacto pode entrar como segunda voz. Cada dedo mantém seu próprio prazo.
    if (heldImpact || (heldAccent && (index!==0 || heldAccent.index===0))) return;
    const parallel=!!heldAccent;
    if (!send(parallel ? 1137 : 1131+index)) return;
    button.classList.add('live-active');
    button.setAttribute('aria-pressed','true');
    const hold={button,token,send,index,started:performance.now()};
    if (parallel) heldImpact=hold;
    else heldAccent=hold;
    hold.timer=setInterval(()=>{
      if (!button.isConnected || !button.getClientRects().length || !send(parallel ? 1140 : 1136)) finishAccent(hold);
    },300);
    return true;
  }
  function end(token,completed=false) {
    const hold=index===0 && heldImpact ? heldImpact : heldAccent;
    if (hold?.button===button && hold.token===token) finishAccent(hold,completed);
  }
  button.setAttribute('aria-pressed','false');
  button.oncontextmenu=e=>e.preventDefault();
  button.onpointerdown=e=>{
    if (e.button!==0 || !press(e.pointerId)) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
  };
  button.onpointerup=e=>end(e.pointerId,true);
  button.onpointercancel=button.onlostpointercapture=e=>end(e.pointerId);
  button.onkeydown=e=>{
    if (e.key===' ' || e.key==='Enter') {
      e.preventDefault();
      if (!e.repeat) press(e.key);
    }
  };
  button.onkeyup=e=>end(e.key,true);
  button.onblur=()=>{end(' ');end('Enter')};
}
window.addEventListener('blur',releaseAccent);
window.addEventListener('pagehide',releaseAccent);
document.addEventListener('visibilitychange',()=>{if(document.hidden) releaseAccent()});
// Fim dos controles compartilhados

function operatorConnected() {
  return state.socket?.readyState === WebSocket.OPEN;
}

// No celular, o range nativo pode disparar input antes que o navegador
// reconheça uma rolagem. Reserve a primeira leitura até conhecer o gesto.
const faderTouches = new Map();
function cancelFaderTouches() {
  faderTouches.clear();
}
vcRoot.addEventListener('pointerdown', event => {
  const input=event.target;
  if (event.pointerType!=='touch' || input.type!=='range' || event.button!==0) return;
  const rect=input.getBoundingClientRect();
  faderTouches.set(input, {id:event.pointerId, x:event.clientX, y:event.clientY,
    vertical:rect.height>rect.width, original:input.value});
}, true);
vcRoot.addEventListener('pointermove', event => {
  const gesture=faderTouches.get(event.target);
  if (!gesture || gesture.id!==event.pointerId || gesture.cancelled || gesture.drag) return;
  const dx=Math.abs(event.clientX-gesture.x), dy=Math.abs(event.clientY-gesture.y);
  if (Math.max(dx,dy)<8) return;
  gesture.drag=gesture.vertical ? dy>dx : dx>dy;
  gesture.cancelled=!gesture.drag;
}, true);
vcRoot.addEventListener('input', event => {
  const input=event.target, gesture=faderTouches.get(input);
  if (!gesture) return;
  if (gesture.drag && !gesture.cancelled) {
    faderTouches.delete(input);
    return; // O próprio range envia cada ajuste intencional.
  }
  event.stopImmediatePropagation();
  gesture.proposed=input.value;
  const slider=input.closest('.vc-slider');
  input.value=state.widgets[slider?.dataset.id]?.data.value ?? gesture.original;
}, true);
function finishFaderTouch(event) {
  const input=event.target, gesture=faderTouches.get(input);
  if (!gesture || gesture.id!==event.pointerId) return;
  faderTouches.delete(input);
  if (event.type!=='pointerup' || gesture.cancelled || gesture.proposed===undefined ||
      input.value===gesture.proposed || vcRoot.inert || !operatorConnected()) return;
  input.value=gesture.proposed;
  input.dispatchEvent(new Event('input',{bubbles:true}));
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) {
  vcRoot.addEventListener(type,finishFaderTouch,true);
}
window.addEventListener('blur',cancelFaderTouches);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelFaderTouches();});
// O WebAccess altera o nível com a roda mesmo sem foco no fader.
// Só repasse a roda para um controle que o operador selecionou.
vcRoot.addEventListener('wheel',event=>{
  if (!event.target.closest('.vc-slider')) return;
  if (event.ctrlKey || !event.deltaY || document.activeElement!==event.target) event.stopPropagation();
}, {capture:true,passive:true});

// O palco já consulta a mesa a cada 1,5 s ou menos. Quatro períodos sem
// nenhuma resposta indicam um socket travado, mesmo que ainda conste OPEN.
function checkOperatorLink() {
  if (document.hidden || !operatorCompatible || !operatorConnected()) return;
  if (performance.now() - lastResponseAt < 6000) return;
  const socket = state.socket;
  const reconnect = socket.onclose;
  // Não espere a confirmação de fechamento de uma rede sem resposta.
  // Preserve o único caminho de reconexão do WebAccess 5.3.1.
  socket.onmessage = socket.onerror = socket.onclose = null;
  socket.close();
  reconnect.call(socket);
  document.getElementById('connectionNotice').textContent = 'Sem resposta da mesa. Reconectando…';
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) lastResponseAt = performance.now();
});

// O JSON pode chegar depois de uma queda, quando outro socket já está aberto.
// Somente a leitura mais recente da conexão atual pode liberar os comandos.
let consoleRequest, consoleRetry, retryDelay = 1000;
function cancelConsoleRequest() {
  clearTimeout(consoleRetry);
  consoleRequest?.abort();
  consoleRequest = null;
}
fetchVC = async function () {
  cancelConsoleRequest();
  if (!operatorConnected()) return;
  const socket = state.socket;
  const request = consoleRequest = new AbortController();
  const current = () => consoleRequest === request && socket === state.socket && operatorConnected();
  const timeout = setTimeout(() => request.abort(), 8000);
  try {
    const response = await fetch('/vc.json?ts=' + Date.now(), {signal: request.signal});
    if (!response.ok) throw Error('HTTP ' + response.status);
    const data = await response.json();
    if (!current()) return;
    if (!Array.isArray(data?.pages)) throw Error('Console incompleta');
    renderVC(data);
    retryDelay = 1000;
  } catch (error) {
    if (!current()) return;
    operatorCompatible = false;
    setStatus(true);
    document.getElementById('connectionNotice').textContent = 'Falha ao carregar o painel. Tentando novamente…';
    consoleRetry = setTimeout(fetchVC, retryDelay);
    retryDelay = Math.min(10000, retryDelay * 2);
  } finally {
    clearTimeout(timeout);
    if (consoleRequest === request) consoleRequest = null;
  }
};

setStatus = function (connected) {
  // A conexão nova precisa carregar e conferir o projeto antes de liberar a UI.
  lastResponseAt = performance.now();
  if (!connected) { cancelConsoleRequest(); retryDelay = 1000; closePicker(); cancelFaderTouches(); }
  if (!connected) { releaseAccent(); resonanceReset(); operatorCompatible = false; operatorOutputAt=0; operatorObservedFocus=null; operatorMoveState.clear();operatorSelectedGroups.clear();operatorPulseUntil.clear(); }
  if (!connected) { feedbackDirty = true; palco.disconnect(); }
  nativeSetStatus(connected);
  wsStatus.textContent = connected ? 'Conectado' : 'Sem conexão';
  wsStatus.title = wsStatus.textContent;
  wsStatus.setAttribute('aria-label', wsStatus.textContent);
  document.getElementById('connectionNotice').hidden = connected && operatorCompatible;
  document.getElementById('connectionNotice').textContent = connected
    ? 'Conferindo o projeto da mesa…'
    : 'Sem conexão com a mesa. Reconectando…';
  vcRoot.inert = !connected || !operatorCompatible;
  const safety = document.querySelector('.operator-safety-host');
  if (safety) safety.inert = vcRoot.inert;
};

function operatorUpdateSafety() {
  document.querySelectorAll('.operator-safety-host > .operator-safety').forEach(el => {
    const hidden = Number(el.dataset.pageIndex) !== state.selectedPage;
    if (el.hidden !== hidden) el.hidden = hidden;
  });
}

// Os editores compartilham o ciclo de feedback e pertencem à montagem atual.
const moveEditors = [];
function refreshMoveEditors() {
  if (state.selectedPage !== 4 || document.hidden || !operatorConnected() || vcRoot.inert) return;
  for (const refresh of moveEditors) refresh();
}

setSelectedPage = function (index) {
  const previousPage = state.selectedPage;
  if (previousPage!==index) { releaseAccent(); closePicker(); cancelFaderTouches(); }
  nativeSelectPage(index);
  placeSmoke(index);
  operatorUpdateSafety();
  document.querySelectorAll('.page-tab').forEach((tab, i) => {
    const current = i === index ? 'page' : 'false';
    if (tab.getAttribute('aria-current') !== current) tab.setAttribute('aria-current', current);
  });
  if (previousPage !== index) {
    refreshMoveEditors();
    vcRoot.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
};

function operatorContainer(parent, className, label) {
  const el = document.createElement('section');
  el.className = className;
  if (label) el.setAttribute('aria-label', label);
  parent.appendChild(el);
  return el;
}

function operatorSort(children) {
  return [...(children || [])].sort((a, b) => a.geometry.y - b.geometry.y || a.geometry.x - b.geometry.x);
}

function operatorEl(widget) {
  return vcRoot.querySelector(`[data-id="${widget.id}"]`);
}

// Arte vetorial estática por cena. Os controles nativos conservam o nome e o alvo.
const scenePaths = {
  2720: 'M2 4l10 17L22 4 M7 4l5 17 5-17 M12 4v17',
  2721: 'M1 12Q6 1 12 12T23 12 M1 17Q6 6 12 17T23 17',
  2722: 'M3 18a11 5 -32 1 0 18-12 11 5 -32 1 0-18 12 M12 10a2 2 0 1 0 .01 0',
  2723: 'M3 4C10 4 14 20 21 20 M3 20C10 20 14 4 21 4 M17 4h4v4 M17 20h4v-4',
  9: 'M3 17h18 M6 20h12 M6 14a6 6 0 0 1 12 0 M12 2v3 M3 6l2 2 M21 6l-2 2',
  12: 'M2 10v4 M6 6v12 M10 2v20 M14 7v10 M18 4v16 M22 10v4',
  15: 'M12 7Q7 4 2 5v14q5-1 10 2 5-3 10-2V5Q17 4 12 7v14 M12 2v2',
  18: 'M12 2Q11 11 4 12q7 1 8 10 1-9 8-10-7-1-8-10 M4 3v4 M2 5h4 M20 17v4 M18 19h4',
  21: 'M3 10v5h5l10 5V5L8 10H3 M8 10v5 M5 15l2 6h3l-2-6 M21 10v5',
  24: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12 M17 3v6 M14 6h6',
  27: 'M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  30: 'M12 2v10 M6 5a9 9 0 1 0 12 0'
};
// Cenas são comandos de disparo. O estado visual do Toggle pode estar atrasado.
function bindSceneCommand(button, widget) {
  button.addEventListener('click', event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (operatorConnected() && !vcRoot.inert) {
      sendMessage(`QLC+API|setFunctionStatus|${widget.functionId}|1`);
    }
  }, true);
}

function decorateScene(frame) {
  const button = frame.matches('.vc-button,[data-cult-scene]') ? frame : frame.querySelector('.vc-button');
  const path = scenePaths[button?.dataset.cultScene ?? button?.dataset.id];
  if (!path || button.querySelector('.scene-symbol')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('class','scene-symbol');
  svg.setAttribute('aria-hidden','true');
  const line = document.createElementNS(ns,'path');
  line.setAttribute('d',path);
  svg.appendChild(line);
  button.prepend(svg);
}

function operatorFrame(widget, className) {
  const el = operatorEl(widget);
  el.classList.add(className);
  return el;
}

// As páginas internas da mesa são locais a cada operador. Entregamos os
// widgets originais ao renderizador, sem propagar trocas de painel via DMX.
function compactConsole(data) {
  const pages = data.pages.map(page => ({
    ...page,
    children:page.children.flatMap(w => [3000,3001,3002].includes(w.id)
      ? w.children.map(child=>({...child,page:0,visible:true})) : [w])
  }));
  return {...data,pages};
}

function switchPanels(parent, before, labels, groups) {
  const nav = document.createElement('div');
  nav.className = 'panel-switch';
  nav.setAttribute('role','group');
  nav.setAttribute('aria-label','Seções de '+parent.dataset.console);
  before.before(nav);
  const select = index => groups.forEach((group,i)=>{
    nav.children[i].setAttribute('aria-pressed',String(i===index));
    group.forEach(el=>el.hidden=i!==index);
  });
  labels.forEach((label,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.onclick=()=>select(i);
    nav.appendChild(button);
  });
  select(0);
}

function compactColors(page, children, effects) {
  const groups = [];
  for (const id of [56,236,216]) {
    const w=children.find(item=>item.id===id);
    const holder=operatorContainer(page,id===56?'operator-pars operator-pars-unified':'operator-panels');
    const card=operatorFrame(w,id===56?'operator-par':'operator-panel');
    holder.appendChild(card);
    if (id===56) {
      card.appendChild(operatorEl(w.children.find(item=>item.type==='Slider')));
      const details=document.createElement('details');
      details.className='operator-rhythms';
      const summary=document.createElement('summary');
      summary.textContent='Efeitos de borda';
      const border=operatorFrame(children.find(item=>item.id===476),'operator-panel');
      border.classList.add('operator-border');
      details.append(summary,border);
      holder.appendChild(details);
      effects(holder,children);
    } else {
      const content=card.querySelector(':scope > .vc-frame-content');
      const levels=content.querySelector('.vc-frame');
      const detail=document.createElement('details');
      detail.className='operator-rhythms';
      const title=document.createElement('summary');
      title.textContent='Intensidades individuais';
      detail.appendChild(title);
      const levelsBody=levels.querySelector('.vc-frame-content');
      const shared=operatorContainer(content,'shared-levels');
      levelsBody.querySelectorAll('.vc-slider').forEach(slider=>{
        if(![223,224,225,226,243,244,245,246].includes(+slider.dataset.id)) shared.appendChild(slider);
      });
      detail.appendChild(levels);
      content.appendChild(detail);
      effects(content,operatorSort(w.children));
    }
    groups.push([holder]);
  }
  switchPanels(page,groups[0][0],['PAR LED','Estrobos','COBs'],groups);
  const smoke=operatorFrame(children.find(w=>w.id===469),'operator-panel');
  smoke.classList.add('operator-smoke');
  page.appendChild(smoke);
  smoke.querySelectorAll('.vc-label').forEach(el=>{
    if (el.textContent.startsWith('BASE EMISSAO')) el.hidden=true;
  });
}

function compactMoves(page) {
  const panels=['.operator-move-scene-buttons','.operator-dances','.operator-move-combinations:not(.operator-dances)'].map(sel=>page.querySelector(sel));
  panels.forEach(el=>el.previousElementSibling.remove());
  const optics=panels[2];
  const reset=page.querySelector('[data-id="2103"]');
  optics.appendChild(reset);
  const stop=page.querySelector('[data-id="2724"]');
  panels[0].before(stop);
  switchPanels(page,stop,['Posições','Movimento','Efeitos'],panels.map(el=>[el]));
}

function operatorCompatibility(vcData) {
  const widgets = new Map();
  const collect = source => (source.children || []).forEach(widget => {
    widgets.set(widget.id, widget);
    collect(widget);
  });
  (vcData.pages || []).forEach(collect);
  const degreeControls = Array.from({length:33},(_,i)=>2004+i).every(id=>widgets.get(id)?.rangeHigh===255);
  const numericControls = widgets.get(277)?.caption.startsWith('Pan 50% = DMX 170 / Tilt 50% = DMX 72.') && degreeControls && [283,287,291,295].every(id=>widgets.get(id)?.type==='XY Pad') &&
    Array.from({length:88},(_,i)=>800+i).every(id=>widgets.get(id)?.rangeHigh===100) &&
    [855,856,857,858,859,860,861,862,874,875,891].every((fn,i)=>widgets.get(900+i)?.functionId===fn);
  const manualControls = widgets.get(258)?.functionId === 216 && widgets.get(259)?.functionId === 217;
  const safetyControls = (vcData.pages || []).every(page =>
    page.children?.some(w => w.caption === 'BLACKOUT' && w.functionId === 967) &&
    page.children?.some(w => w.caption === 'PARAR EFEITOS' && w.functionId === 377));
  const brightnessControls = widgets.get(2290)?.functionId===880 && (vcData.pages?.find(page => page.caption === 'MOVIMENTOS')?.children || []).some(w=>w.id===503 && w.type==='Slider');
  const paletteControls = [2160,2161,2162,2163].every((id,i)=>widgets.get(id)?.functionId===876+i);
  const originals = resonancePresets.slice(0, 10);
  const visiblePresets = originals.some(({id}) => widgets.has(id)) ? resonancePresets : resonancePresets.slice(10);
  const resonanceControls = visiblePresets.every(({id, fn}) => widgets.get(id)?.functionId === fn) &&
    resonanceSpeeds.every((_, i) => widgets.get(2680 + i)?.functionId === 976 + i) &&
    widgets.get(2700)?.functionId === 981 && widgets.get(2701)?.sliderMode === 'Adjust' &&
    widgets.get(2616)?.functionId === 377 && widgets.get(2610)?.rangeHigh === 41;
  const compatible = vcData.app?.version === '5.3.1' && safetyControls &&
    JSON.stringify((vcData.pages || []).map(p => p.caption)) === JSON.stringify(['CULTO', 'CORES', 'RESSONÂNCIA', 'MOVIMENTOS', 'MOVIMENTO AVANÇADO']) &&
    [56,216,236,469,471,473,475,476,3003].every(id=>widgets.has(id)) && numericControls && manualControls && brightnessControls && paletteControls;
  return {compatible, brightnessControls, paletteControls, resonanceControls};
}

function operatorReflow(vcData) {
  const compatibility = operatorCompatibility(vcData);
  operatorCompatible = compatibility.compatible;
  if (!operatorCompatible) {
    vcRoot.inert = true;
    const safetyHost = document.querySelector('.operator-safety-host');
    if (safetyHost) { safetyHost.inert = true; safetyHost.replaceChildren(); }
    const notice = document.getElementById('connectionNotice');
    notice.hidden = false;
    notice.textContent = 'Abra o projeto IEVVA atualizado no QLC+ 5.3.1. Confira o pacote completo de projeto e perfis e os arquivos web.' + (!compatibility.brightnessControls ? ' Os controles de intensidade máxima e brilho dos MOVEs não correspondem a esta interface.' : '') + (!compatibility.paletteControls ? ' A paleta de cores dos MOVEs não corresponde a esta interface.' : '');
    return;
  }
  let safetyHost = document.querySelector('.operator-safety-host');
  if (!safetyHost) safetyHost = operatorContainer(document.querySelector('.topbar'), 'operator-safety-host');
  safetyHost.replaceChildren();
  // QLC+ serializes children from a hash: restore visual order from geometry.
  const sortFrames = source => {
    (source.children || []).forEach(child => {
      if (child.children) {
        const content = operatorEl(child)?.querySelector(':scope > .vc-frame-content');
        if (content) operatorSort(child.children).forEach(w => content.appendChild(operatorEl(w)));
        sortFrames(child);
      }
    });
  };
  (vcData.pages || []).forEach((page, index) => {
    const pageEl = vcRoot.querySelector(`[data-page-index="${index}"]`);
    const children = operatorSort(page.children).filter(w=>w.id!==210);
    sortFrames(page);
    pageEl.classList.add('operator-page');
    pageEl.dataset.console = page.caption;
    const header = operatorContainer(pageEl, 'operator-heading');
    pageEl.prepend(header);
    const safety = operatorContainer(safetyHost, 'operator-safety', 'Controles gerais');
    safety.dataset.pageIndex = index;
    children.filter(w => w.type === 'Label').slice(0, 2).forEach(w => header.appendChild(operatorEl(w)));
    children.filter(w => w.caption === 'PARAR EFEITOS' || w.caption === 'PADRÃO' || w.caption === 'BLACKOUT').forEach(w => safety.appendChild(operatorEl(w)));
    const effects = (parent, source) => {
      const details = document.createElement('details');
      details.className = 'operator-rhythms';
      const key = source.filter(w => w.type === 'Button' && operatorPatterns.includes(w.caption)).map(w => w.id).join(',');
      details.open = operatorRhythmsOpen.has(key) ? operatorRhythmsOpen.get(key) : false;
      details.addEventListener('toggle', () => operatorRhythmsOpen.set(key, details.open));
      const summary = document.createElement('summary');
      summary.textContent = 'Ritmos · usar após liberação no local';
      details.appendChild(summary); parent.appendChild(details);
      const grid = operatorContainer(details, 'operator-effects', 'Ritmos — validar no local antes do uso');
      source.filter(w => w.type === 'Button' && operatorPatterns.includes(w.caption)).forEach(w => grid.appendChild(operatorEl(w)));
      return grid;
    };
    if (page.caption === 'CULTO') {
      const generalActions = operatorContainer(pageEl, 'operator-general-actions', 'Intensidade geral');
      children.filter(w => w.type === 'Button' && w.id===2290).forEach(w => {
        const button = operatorEl(w);
        generalActions.appendChild(button);
        // Na web a navegação não troca a aba nativa que recebe o Loopback.
        button.addEventListener('click', () => {
          if (!operatorConnected() || vcRoot.inert) return;
          for (const id of [43,2609,209,228,248,223,224,225,226,243,244,245,246]) sendWidgetValue(id,255);
          for (const id of [503,262,263,264,265]) sendWidgetValue(id,254);
        }, true);
      });
      const body = operatorContainer(pageEl, 'operator-cult-body');
      const scenes = operatorContainer(body, 'operator-scenes', 'Momentos do culto');
      children.filter(w => w.type === 'Frame' && w.caption !== 'MASTER').forEach(w => scenes.appendChild(operatorFrame(w, 'operator-scene')));
      scenes.querySelectorAll('.operator-scene').forEach(frame => {
        decorateScene(frame);
        const button = frame.querySelector('.vc-button');
        const widget = state.widgets[button?.dataset.id]?.data;
        if (widget?.functionId >= 192 && widget.functionId <= 199) bindSceneCommand(button, widget);
      });
      const master = children.find(w => w.caption === 'MASTER');
      if (master) body.appendChild(operatorFrame(master, 'operator-master'));
      effects(pageEl, children);
    } else if (page.caption === 'CORES') {
      compactColors(pageEl,children,effects);
    } else if (page.caption === 'MOVIMENTO AVANÇADO') {
      const topActions=operatorContainer(pageEl,'operator-move-actions','Comandos de movimento');
      [297,298].forEach(id=>{const w=children.find(w=>w.id===id);if(w)topActions.appendChild(operatorEl(w));});
      const moves = operatorContainer(pageEl, 'operator-moves', 'Direção dos moves');
      children.filter(w => w.type === 'Frame' && w.caption.startsWith('MOVE ')).forEach((w, i) => {
        const card = operatorFrame(w, 'operator-move'); moves.appendChild(card);
        // Preserve native position feedback as a compact, read-only pair.
        const readout = w.children.find(child => child.type === 'Frame' && child.caption === 'POSICAO ENVIADA');
        if (readout) {
          const output = operatorEl(readout);
          output.classList.add('operator-position-readout');
          output.inert = true;
        }
        const viewport = w.children.find(child => child.id === 2000 + i);
        const pad = (viewport?.children || w.children).find(child => (child.type === 'XY Pad' || child.type === 'XYPad'));
        if (viewport && pad) operatorEl(viewport).replaceWith(operatorEl(pad));
        if (pad) {
          const xy=operatorEl(pad);
          xy.querySelector('.xypad-slider-bottom input')?.setAttribute('aria-label',`MOVE ${i+1} Pan`);
          xy.querySelector('.xypad-slider-right input')?.setAttribute('aria-label',`MOVE ${i+1} Tilt`);
          moveEditors.push(installMoveNumbers(pad, card, i));
        }

        const home = children.find(c => c.caption === `CENTRALIZAR ${String(i + 1).padStart(2, '0')}`);
        if (home) card.appendChild(operatorEl(home));
      });
      for (let id=2004;id<=2036;id++) { const bank=operatorEl({id}); if(bank) bank.hidden=true; }
      const sync = children.find(w => w.caption === 'SINCRONIZAR MOVES');
      if (sync) { const el = operatorFrame(sync, 'operator-panel'); el.classList.add('operator-move-sync'); pageEl.appendChild(el); }
      const adjustments = children.find(w => w.caption === 'AJUSTES DOS MOVES');
      if (adjustments) {
        const el = operatorFrame(adjustments, 'operator-panel');
        el.classList.add('operator-move-adjustments');
        moveEditors.push(installMoveSceneEditor(adjustments, el));
        pageEl.appendChild(el);
      }
      const focus = children.find(w => w.caption === 'FOCOS - CALIBRAR');
      if (focus) {
        const el = operatorFrame(focus, 'operator-focus');
        el.inert = true;
        pageEl.appendChild(el);
      }
    } else if (page.caption === 'RESSONÂNCIA') {
      if (compatibility.resonanceControls) {
        resonancePanel(pageEl, children);
      } else {
        const notice = document.createElement('p');
        notice.className = 'resonance-status';
        notice.textContent = 'Atualize o arquivo do QLC+ para usar o Tap BPM e as cinco velocidades.';
        pageEl.replaceChildren(notice);
      }
    } else if (page.caption === 'MOVIMENTOS') {
      for (const [title,ids,classes] of [
        ['Comandos dos quatro MOVEs',[258,259,908,911],'operator-move-actions operator-move-actions-primary'],
        ['Cenas de posição',[900,901,902,903,904,905,906,907,910,909],'operator-scene-window operator-move-scene-buttons'],
        ['Coreografias contínuas',[2720,2721,2722,2723,2724],'operator-move-combinations operator-dances'],
        ['Cores dos quatro MOVEs',[2160,2161,2162,2163,2170,2171,2172,2173],'operator-move-colors'],
        ['Combinações ópticas',[2121,2123,2124,2125,2725,2726],'operator-move-combinations'],
        ['Brilho dos quatro MOVEs',[503],'operator-move-brightness']
      ]) {
        if(!children.some(w=>ids.includes(w.id)))continue;
        const titleEl=document.createElement('h2');titleEl.textContent=title;pageEl.appendChild(titleEl);
        const grid=operatorContainer(pageEl,classes,title);
        children.filter(w=>ids.includes(w.id)).sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)).forEach(w=>{
          const el=operatorEl(w);grid.appendChild(el);
          if (isDance(w.id)) decorateScene(el);
          if(w.type!=='Button'||w.id===911||isDance(w.id))return;
          bindSceneCommand(el, w);
        });
      }
      compactMoves(pageEl);
    }
    // These buttons exist only to preserve SoloFrame exclusivity; never expose them.
    pageEl.querySelectorAll('.vc-widget').forEach(el => {
      const w = state.widgets[el.dataset.id]?.data;
      if (w && (w.geometry.x < 0 || w.geometry.y < 0) && ![283,287,291,295].includes(w.id)) el.hidden = true;
    });
    // Hide decorative copy that does not participate in the new layout.
    [...pageEl.children].filter(el => el.classList.contains('vc-widget')).forEach(el => {
      if (el.classList.contains('vc-label')) el.hidden = true;
    });
  });
  // A posição do painel de fumaça segue a aba local. As leituras são da mesa.
  placeSmoke(state.selectedPage);
  resonanceLoad(vcData);
  const colorNames = new Set(['AMARELO', 'AMBAR', 'AZUL', 'BRANCO', 'CIANO', 'FRIO', 'LAVANDA', 'NEUTRO', 'QUENTE', 'ROSA', 'ROXO', 'TURQUESA', 'VERDE', 'VERMELHO']);
  document.querySelectorAll('.vc-button').forEach(el => {
    const caption = state.widgets[el.dataset.id]?.data?.caption || '';
    el.classList.toggle('operator-color', colorNames.has(caption));
    el.classList.toggle('operator-danger', state.widgets[el.dataset.id]?.data.functionId === 967);
    el.setAttribute('role', 'button'); el.tabIndex = 0;
    el.setAttribute('aria-label', el.dataset.id==='2700' ? 'TAP BPM' : el.textContent.trim());
  });
  vcRoot.querySelectorAll('.vc-slider').forEach(el => {
    const w = state.widgets[el.dataset.id];
    if (!el.closest('.operator-position-readout,.operator-master,.live-tools')) el.classList.add('operator-horizontal');
    const input = el.querySelector('input[type="range"]');
    if (input) {
      const caption = {'471':'Ventoinhas','473':'Ejeção de fumaça'}[el.dataset.id];
      input.setAttribute('aria-label', caption || w?.data?.caption || 'Nível');
    }
  });
  vcRoot.inert = !operatorConnected();
  safetyHost.inert = vcRoot.inert;
  document.getElementById('connectionNotice').hidden = operatorConnected();
  operatorUpdateSafety();
  document.querySelector('.brand-title').textContent = 'Iluminação IEVVA';
  document.querySelectorAll('.page-tab').forEach((tab, i) => tab.setAttribute('aria-current', i === state.selectedPage ? 'page' : 'false'));
}

renderPages = function (vcData) {
  closePicker();
  faderTouches.clear();
  moveEditors.length = 0;
  resonanceView = null;
  for (const setting of performanceSettings) setting.render=null;
  feedbackDirty = true;
  vcData = compactConsole(vcData);
  const localPage = Number.isInteger(state.selectedPage) && state.selectedPage >= 0 && state.selectedPage < (vcData.pages || []).length ? state.selectedPage : 0;
  nativeRenderPages({ ...vcData, selectedPage: localPage });
  // Só funções com botão no painel participam do destaque temporário.
  // O Blackout tem estado global próprio em palco.js.
  feedbackButtons = Object.values(state.widgets).filter(w => w.type === 'button' && w.data.functionId !== 967);
  feedbackFunctions = new Set(feedbackButtons.map(w => w.data.functionId));
  operatorPulseUntil.clear();
  operatorReflow(vcData);
  configureMobileNavigation();
  if (operatorCompatible) palco.mount();
};


function configureMobileNavigation() {
  const names = ['CULTO', 'CORES', 'RESSONÂNCIA', 'MOVIMENTOS', 'TÉCNICO'];
  document.querySelectorAll('.page-tab').forEach((tab, i) => {
    tab.title = tab.textContent;
    tab.tabIndex = 0;
    tab.setAttribute('role','button');
    tab.setAttribute('aria-label', tab.textContent);
    tab.textContent = names[i] || tab.textContent;
  });
}

// Um disparo por pressão. Campos, faders e os acentos têm tratamento próprio.
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || (event.key !== 'Enter' && event.key !== ' ')) return;
  const button = event.target.closest?.('.vc-button,.page-tab,button');
  if (!button) return;
  if (event.repeat) { event.preventDefault(); return; }
  if (button.tagName === 'BUTTON') return;
  event.preventDefault();
  if (button.classList.contains('page-tab') || (operatorConnected() && !vcRoot.inert)) button.click();
});

/* Seleções compartilhadas pelos monitores; ações momentâneas apenas confirmam o comando. */
const operatorSelectionGroups = [{"name":"culto","buttons":[{"widget":9,"function":192,"label":"RECEPCAO","value":1},{"widget":12,"function":193,"label":"LOUVOR","value":2},{"widget":15,"function":194,"label":"PREGACAO","value":3},{"widget":18,"function":195,"label":"ORACAO","value":4},{"widget":21,"function":196,"label":"AVISOS","value":5},{"widget":24,"function":197,"label":"ENCERRAMENTO","value":6},{"widget":27,"function":198,"label":"LUZ BRANCA","value":7},{"widget":30,"function":199,"label":"APAGAR CULTO","value":8}]},{"name":"cor-par","buttons":[{"widget":58,"function":200,"label":"BRANCO","value":1},{"widget":59,"function":201,"label":"AMBAR","value":2},{"widget":60,"function":202,"label":"AZUL","value":3},{"widget":61,"function":203,"label":"ROXO","value":4},{"widget":62,"function":204,"label":"VERMELHO","value":5},{"widget":63,"function":205,"label":"VERDE","value":6},{"widget":64,"function":206,"label":"ROSA","value":7},{"widget":65,"function":207,"label":"APAGAR","value":8}]},{"name":"temperatura-cob","buttons":[{"widget":218,"function":208,"label":"QUENTE","value":1},{"widget":219,"function":209,"label":"NEUTRO","value":2},{"widget":220,"function":210,"label":"FRIO","value":3},{"widget":221,"function":211,"label":"APAGAR","value":4}]},{"name":"cor-estrobo","buttons":[{"widget":238,"function":212,"label":"BRANCO","value":1},{"widget":239,"function":213,"label":"AZUL","value":2},{"widget":240,"function":214,"label":"ROXO","value":3},{"widget":241,"function":215,"label":"APAGAR","value":4},{"widget":524,"function":808,"label":"VERMELHO","value":5},{"widget":525,"function":813,"label":"VERDE","value":6},{"widget":526,"function":818,"label":"ROSA","value":7},{"widget":527,"function":823,"label":"CIANO","value":8},{"widget":528,"function":828,"label":"TURQUESA","value":9},{"widget":529,"function":833,"label":"LAVANDA","value":10},{"widget":530,"function":838,"label":"AMARELO","value":11},{"widget":531,"function":843,"label":"AMBAR","value":12}]},{"name":"ritmo-geral","buttons":[{"widget":33,"function":335,"label":"PISCA LENTO","value":1},{"widget":34,"function":337,"label":"PISCA RAPIDO","value":2},{"widget":35,"function":346,"label":"PULSO SUAVE","value":3},{"widget":36,"function":350,"label":"ALTERNADO","value":4},{"widget":37,"function":352,"label":"DUPLO FLASH","value":5},{"widget":38,"function":376,"label":"VARREDURA","value":6},{"widget":464,"function":617,"label":"CAUDA","value":7},{"widget":512,"function":377,"label":"LUZ CONTINUA","value":8}]},{"name":"ritmo-par","buttons":[{"widget":50,"function":221,"label":"PISCA LENTO","value":1},{"widget":51,"function":223,"label":"PISCA RAPIDO","value":2},{"widget":52,"function":232,"label":"PULSO SUAVE","value":3},{"widget":53,"function":236,"label":"ALTERNADO","value":4},{"widget":54,"function":238,"label":"DUPLO FLASH","value":5},{"widget":55,"function":250,"label":"VARREDURA","value":6},{"widget":465,"function":565,"label":"CAUDA","value":7}]},{"name":"ritmo-cob","buttons":[{"widget":230,"function":254,"label":"PISCA LENTO","value":1},{"widget":231,"function":256,"label":"PISCA RAPIDO","value":2},{"widget":232,"function":265,"label":"PULSO SUAVE","value":3},{"widget":233,"function":269,"label":"ALTERNADO","value":4},{"widget":234,"function":271,"label":"DUPLO FLASH","value":5},{"widget":235,"function":277,"label":"VARREDURA","value":6},{"widget":466,"function":571,"label":"CAUDA","value":7},{"widget":513,"function":377,"label":"LUZ CONTINUA","value":8}]},{"name":"ritmo-estrobo","buttons":[{"widget":250,"function":281,"label":"PISCA LENTO","value":1},{"widget":251,"function":283,"label":"PISCA RAPIDO","value":2},{"widget":252,"function":292,"label":"PULSO SUAVE","value":3},{"widget":253,"function":296,"label":"ALTERNADO","value":4},{"widget":254,"function":298,"label":"DUPLO FLASH","value":5},{"widget":255,"function":304,"label":"VARREDURA","value":6},{"widget":467,"function":577,"label":"CAUDA","value":7},{"widget":514,"function":377,"label":"LUZ CONTINUA","value":8}]},{"name":"borda-par","buttons":[{"widget":477,"function":627,"label":"BORDA OFF","value":1},{"widget":478,"function":628,"label":"BORDA 1","value":2},{"widget":479,"function":629,"label":"BORDA 2","value":3},{"widget":480,"function":630,"label":"BORDA 3","value":4},{"widget":481,"function":631,"label":"BORDA 4","value":5},{"widget":482,"function":632,"label":"BORDA 5","value":6}]}];
const operatorGroupByWidget=new Map(operatorSelectionGroups.flatMap((g,index)=>g.buttons.map(b=>[b.widget,{group:index,value:b.value}])));
let operatorOutputAt=0,operatorObservedFocus=null;
const operatorMoveState=new Map(),operatorSelectedGroups=new Map(),operatorPulseUntil=new Map();
let feedbackButtons=[], feedbackFunctions=new Set();
let feedbackDirty=true, feedbackFresh=false;
function operatorStatusMessage(source,command,raw) {
  if(source==='FUNCTION' && raw==='Running' && feedbackFunctions.has(Number(command))){
    const fn=Number(command);
    if (!operatorPulseUntil.has(fn)) feedbackDirty=true;
    operatorPulseUntil.set(fn,Date.now()+900);
  }
  if(command==='BUTTON'){
    const button=state.widgets[source];
    if(button?.type==='button' && button.data.functionId!==967 && Number(button.data.state)!==Number(raw)) feedbackDirty=true;
  }
  if(command!=='SLIDER') return false;
  const id=Number(source), level=Number(raw);
  let group, channel, value;
  if((id>=2400&&id<=2429)||(id>=2650&&id<=2655)){
    group=operatorMoveState;
    channel=id>=2650?id-2650:(id-2400)%6;
    value=Math.round(level*[12,7,8,16,4,101][channel]/255);
    if(channel===0)operatorObservedFocus=value;
  } else if((id>=2500&&id<=2544)||(id>=2640&&id<=2648)){
    group=operatorSelectedGroups;
    channel=id>=2640?id-2640:(id-2500)%9;
    value=Math.round(level*16/255);
  } else return false;
  // O bit de vida da mesa alterna o byte, sem alterar a seleção lógica.
  operatorOutputAt=Date.now();
  if(group.get(channel)!==value){
    group.set(channel,value);
    feedbackDirty=true;
  }
  // Somente seletores internos permanentemente ocultos. Os controles de
  // operação continuam pelo caminho nativo, inclusive nas abas em segundo plano.
  const widget=state.widgets[id];
  if(!widget?.el.hidden || !widget.knobState || widget.updateClickAndGo)return false;
  widget.data.value=widget.knobState.value=level;
  return true;
}
function isDance(id){return id>=2720 && id<=2723;}
function operatorRenderFeedback(){
 if(document.hidden)return;
 const now=Date.now();
 const fresh=operatorConnected()&&operatorCompatible&&now-operatorOutputAt<=3500;
 for(const [fn,until] of operatorPulseUntil){
  if(until<=now){operatorPulseUntil.delete(fn);feedbackDirty=true;}
 }
 if(!feedbackDirty&&fresh===feedbackFresh)return;
 feedbackDirty=false;
 feedbackFresh=fresh;
 const mode=fresh?operatorObservedFocus:null;
 const syncActive=[517,518,519].some(id=>[2,255].includes(Number(state.widgets[id]?.data.state)));
 for(const w of feedbackButtons){
  const id=w.data.id,fn=w.data.functionId,native=[2,255].includes(Number(w.data.state));let selected=false;
  const group=operatorGroupByWidget.get(id);
  if(group)selected=fresh&&operatorSelectedGroups.get(group.group)===group.value;
  else if(id>=900&&id<=910)selected=mode===(id===910?12:id-899);
  else if((id>=2160&&id<=2163)||(id>=2170&&id<=2173))selected=fresh&&operatorMoveState.get(2)===(id>=2170?id-2170+4:id-2160);
  else if([2121,2123,2124,2125,2725,2726].includes(id)){
   const expected={2121:[2],2123:[3],2124:[4],2125:[6,7],2725:[9],2726:[10]};selected=fresh&&expected[id].includes(operatorMoveState.get(3));
  }else if(id===258||id===259){const level=operatorMoveState.get(5);selected=fresh&&(id===259?level===0:level>0&&level<=100);}
  else if(id===522)selected=fresh&&!syncActive;
  else if(id===2700)selected=resonanceStatus.bpm>0;
  else if(id>=2680&&id<=2684)selected=!resonanceStatus.bpm&&resonanceStatus.speed===resonanceSpeeds[id-2680];
  else if(resonanceCodes.has(id))selected=resonanceCodes.get(id)===resonanceTarget(resonanceStatus.code);
  else if(isDance(id)||id===911||[517,518,519].includes(id)||Number(w.data.actionType)===2)selected=native;
  else selected=native||operatorPulseUntil.has(fn);
  w.el.classList.toggle('operator-selected',selected);
  const value=String(selected);if(w.el.getAttribute('aria-pressed')!==value)w.el.setAttribute('aria-pressed',value);
 }
 for (const button of vcRoot.querySelectorAll('.operator-page[data-console="RESSONÂNCIA"] [data-cult-scene]')) {
   const pressed=state.widgets[button.dataset.cultScene]?.el.getAttribute('aria-pressed') || 'false';
   if (button.getAttribute('aria-pressed')!==pressed) button.setAttribute('aria-pressed',pressed);
 }
 const current=vcRoot.querySelector('.operator-page[data-console="RESSONÂNCIA"] .cult-picker strong');
 if (current) {
   const label=vcRoot.querySelector('.operator-page[data-console="RESSONÂNCIA"] [data-cult-scene][aria-pressed=true]')?.textContent || 'Selecionar';
   if (current.textContent!==label) current.textContent=label;
 }
}
setInterval(() => {
  checkOperatorLink();
  for (const setting of performanceSettings) if (setting.dirty) syncPerformance(setting);
  operatorRenderFeedback();
  refreshMoveEditors();
  palco.refresh();
},250);

const resonancePresets = [
  {id:2660, fn:961, name:'Supernova', family:'Explosiva', activity:100},
  {id:2661, fn:962, name:'Voltage', family:'Explosiva', activity:90},
  {id:2668, fn:974, name:'Pulse', family:'Cinética', activity:83},
  {id:2662, fn:963, name:'Prisma', family:'Cinética', activity:76},
  {id:2663, fn:964, name:'Vortex', family:'Cinética', activity:65},
  {id:2664, fn:970, name:'Tidal', family:'Fluida', activity:50},
  {id:2665, fn:971, name:'Aurora', family:'Fluida', activity:40},
  {id:2669, fn:975, name:'Eden', family:'Fluida', activity:32},
  {id:2666, fn:972, name:'Nebula', family:'Fluida', activity:25},
  {id:2667, fn:973, name:'Glory', family:'Atmosférica', activity:10},
  {id:2740, fn:1060, name:'Rupture', family:'Explosiva', activity:100},
  {id:2741, fn:1061, name:'Ignition', family:'Explosiva', activity:90},
  {id:2742, fn:1062, name:'Echo', family:'Cinética', activity:82},
  {id:2743, fn:1063, name:'Kaleido', family:'Cinética', activity:76},
  {id:2744, fn:1064, name:'Pendulum', family:'Cinética', activity:65},
  {id:2745, fn:1065, name:'Gravity', family:'Fluida', activity:50},
  {id:2746, fn:1066, name:'Rain', family:'Fluida', activity:40},
  {id:2747, fn:1067, name:'Horizon', family:'Fluida', activity:32},
  {id:2748, fn:1068, name:'Ember', family:'Fluida', activity:25},
  {id:2749, fn:1069, name:'Sanctum', family:'Atmosférica', activity:10}
];
const resonanceSpeeds = [0, 40, 70, 100, 130];
const resonanceStopCode = resonancePresets.length + 1;
const resonanceCodes = new Map(resonancePresets.map(({id}, index) => [id, index + 1]));
let resonanceView = null;
const resonanceStatus = {code: 0, progress: 0, paused: false, palette: 0, speed: 100, bpm: 0, taps: 0, pending: null};

// Amostras geradas por ressonancia/paletas/gerar.py a partir dos PARs.
const paletteSamples = [["violeta real e ouro", "#450085", "#8900f3", "#a500fd", "#ce00e0", "#ffc500"], ["azul profundo e lavanda", "#0e0e6c", "#0a07dc", "#472bf3", "#966dff", "#b4c5ff"], ["champagne e âmbar", "#a74100", "#ffce5a", "#ffac0a", "#ff7b00", "#ffe99a"], ["rubi, fogo e magenta", "#94001a", "#ff0024", "#ff0050", "#ee0096", "#ff5f00"], ["azul elétrico e ciano", "#00377b", "#0081ff", "#00c4ff", "#00fff6", "#7bffff"], ["rosa, coral e lilás", "#a00e70", "#ff4b9b", "#fc50c6", "#de69ff", "#ff8967"], ["jade e turquesa", "#006f4f", "#00d858", "#00e889", "#00ceba", "#adf810"], ["pérola e azul glacial", "#4a6490", "#c5dbff", "#98c7dd", "#78a8cb", "#ffe5be"]];

// Fechar no clique evita deslocar o alvo entre pointerdown e pointerup.
let expandedPicker = null;
function closePicker(restoreFocus = false) {
  if (!expandedPicker) return;
  const {trigger, list} = expandedPicker;
  expandedPicker = null;
  list.hidden = true;
  trigger.setAttribute('aria-expanded','false');
  if (restoreFocus) trigger.focus({preventScroll:true});
}
function bindPicker(trigger, list) {
  list.hidden = true;
  trigger.setAttribute('aria-controls',list.id);
  trigger.setAttribute('aria-expanded','false');
  trigger.onclick = () => {
    const opening = list.hidden;
    closePicker();
    if (opening) {
      expandedPicker = {trigger,list};
      list.hidden = false;
      trigger.setAttribute('aria-expanded','true');
    }
  };
}
document.addEventListener('click', event => {
  if (!expandedPicker || expandedPicker.trigger.contains(event.target)) return;
  const inside = expandedPicker.list.contains(event.target);
  if (!inside || event.target.closest('button')) closePicker(inside);
}, true);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && expandedPicker) {
    event.preventDefault();
    closePicker(true);
  }
});

function palettePicker(toolbar, palettes) {
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'palette-label';
  const current = document.createElement('strong');
  trigger.append('Paleta', current);
  toolbar.appendChild(trigger);
  const list = operatorContainer(toolbar, 'palette-options', 'Paletas de cores');
  list.id = 'paletteOptions';
  bindPicker(trigger,list);
  palettes.forEach((widget,i) => {
    operatorEl(widget).hidden = true;
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'palette-option';
    const name = widget.caption.replace(/^\d+\s+/, '');
    option.dataset.name = name;
    const samples = document.createElement('span');
    samples.className = 'palette-strip';
    if (i === 0) samples.textContent = 'Cores do estado';
    else {
      const [description, ...colors] = paletteSamples[i-1];
      option.setAttribute('aria-label', name + ', ' + description);
      for (const color of colors) {
        const chip = document.createElement('i');
        chip.style.backgroundColor = color;
        samples.appendChild(chip);
      }
    }
    option.append(name, samples);
    option.onclick = () => {
      if (!operatorConnected() || vcRoot.inert) return;
      sendMessage('QLC+API|setFunctionStatus|' + widget.functionId + '|1');
    };
    list.appendChild(option);
  });
}

function resonancePanel(page, children) {
  const toolbar = operatorContainer(page, 'resonance-toolbar', 'Operação da Ressonância');
  const status = document.createElement('p');
  status.className = 'resonance-status';
  status.setAttribute('role', 'status');
  const statusName = document.createElement('span');
  const progressText = document.createElement('span');
  progressText.className = 'resonance-progress';
  progressText.setAttribute('aria-hidden', 'true');
  status.append(statusName, progressText);
  toolbar.appendChild(status);
  const cards = new Map();
  resonanceView = {statusName, progressText, cards};

  const palettes = children.filter(w => w.id >= 2710 && w.id <= 2718).sort((a,b) => a.id-b.id);
  const buttons = operatorContainer(page, 'resonance-buttons', 'Estados de ressonância por ordem de agitação');
  for (const [index, preset] of resonancePresets.entries()) {
    const widget = children.find(entry => entry.id === preset.id);
    if (!widget) continue;
    const element = operatorEl(widget);
    cards.set(index + 1, element);
    element.classList.add('resonance-card');
    element.style.setProperty('--energy', preset.activity + '%');
    element.dataset.resonance = preset.name.toLowerCase();
    const title = document.createElement('strong');
    title.textContent = preset.name;
    const info = document.createElement('span');
    info.textContent = `${preset.family} · ${preset.activity}%`;
    const energy = document.createElement('i');
    energy.className = 'energy-meter';
    energy.setAttribute('aria-hidden', 'true');
    element.replaceChildren(title, info, energy);
    // Mantém os códigos antigos e intercala os dois repertórios por energia.
    const original = index >= 10 && operatorEl(resonancePresets[index - 10]);
    if (original) original.after(element);
    else buttons.appendChild(element);
    resonanceBind(element, widget.functionId, index + 1);
  }

  buttons.classList.toggle('resonance-single', buttons.childElementCount === 10);
  const sliders = operatorContainer(page, 'resonance-sliders', 'Ajustes');
  if (palettes.length === 9 && palettes.every((w,i) => w.functionId === 983+i)) {
    palettePicker(sliders, palettes);
  }
  const speeds = operatorContainer(sliders, 'resonance-speeds', 'Velocidade');
  const label = document.createElement('h2');
  label.textContent = 'Velocidade';
  speeds.appendChild(label);
  const speedSelect = document.createElement('select');
  speedSelect.id='speedSelect';
  speedSelect.setAttribute('aria-label','Velocidade');
  speedSelect.add(new Option('TAP BPM','tap'));
  speedSelect.options[0].disabled=true;
  speeds.appendChild(speedSelect);
  speedSelect.onchange=()=>{
    if (!operatorConnected() || vcRoot.inert) return;
    const button=operatorEl(children.find(w=>w.id===Number(speedSelect.value)));
    if (button) button.click();
  };
  resonanceSpeeds.forEach((percent, i) => {
    const widget = children.find(entry => entry.id === 2680 + i);
    const element = operatorEl(widget);
    const name = document.createElement('span');
    name.textContent = ['Estático', 'Suave', 'Moderada', 'Normal', 'Intensa'][i];
    const value = document.createElement('strong');
    value.textContent = percent + '%';
    element.replaceChildren(name, value);
    speedSelect.add(new Option(name.textContent+' · '+value.textContent,widget.id));
    element.hidden=true;
    speeds.appendChild(element);
    element.addEventListener('click', event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (operatorConnected() && !vcRoot.inert) {
        sendMessage(`QLC+API|setFunctionStatus|${widget.functionId}|1`);
      }
    }, true);
  });
  const tempo = operatorContainer(sliders, 'resonance-tempo', 'Sincronizar com a música');
  const tapWidget = children.find(widget => widget.id === 2700);
  const tap = operatorEl(tapWidget);
  const pad = document.createElement('span');
  pad.className = 'tap-pad';
  pad.textContent = 'TAP BPM';
  const beats = document.createElement('span');
  beats.className = 'beat-dots';
  beats.setAttribute('aria-hidden','true');
  for (let i=0; i<4; i++) beats.appendChild(document.createElement('i'));
  pad.appendChild(beats);
  tap.replaceChildren(pad);
  tap.setAttribute('aria-describedby', 'tapReading');
  const hit = () => {
    if (operatorConnected() && !vcRoot.inert) {
      sendMessage(`QLC+API|setFunctionStatus|${tapWidget.functionId}|1`);
      markLocalTap(beats);
    }
  };
  // Marque o início do toque. A duração da pressão no tablet não altera o BPM.
  tap.addEventListener('pointerdown', event => {
    if (event.button === 0) hit();
  });
  tap.addEventListener('click', event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    // Teclado e tecnologias assistivas podem emitir apenas o clique.
    if (event.detail === 0 || !window.PointerEvent) hit();
  }, true);
  const reading = document.createElement('output');
  reading.id = 'tapReading';
  reading.setAttribute('aria-live', 'polite');
  reading.replaceChildren(document.createElement('strong'), document.createElement('span'));
  // A leitura faz parte do alvo. O mesmo pointerdown cobre toda a superfície.
  tap.appendChild(reading);
  tempo.appendChild(tap);
  const master = children.find(entry => entry.id === 2609);
  const intensity = operatorEl(master);
  intensity.querySelector('input[type=range]').setAttribute('aria-label', master.caption);
  performancePanel(page, sliders, intensity);

  for (const id of [2719, 2610, 2611, 2614, 2693, 2701, 2705, ...resonancePresets.map(preset => preset.id + 10)]) {
    const entry = children.find(widget => widget.id === id);
    if (entry) operatorEl(entry).hidden = true;
  }
}

function liveCommand(id) {
  if (!operatorConnected() || vcRoot.inert) return false;
  sendMessage('QLC+API|setFunctionStatus|' + id + '|1');
  return true;
}
function worshipShortcuts(page) {
  const toolbar = page.querySelector('.resonance-toolbar');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'cult-picker';
  trigger.innerHTML = 'Culto<strong>Selecionar</strong>';
  toolbar.append(trigger);
  const row = operatorContainer(toolbar,'live-scenes','Cenas de Culto');
  row.id = 'cultOptions';
  bindPicker(trigger,row);
  const titles = ['Recepção','Louvor','Pregação','Oração','Avisos','Encerramento','Luz branca','Apagar Culto'];
  for (const scene of operatorSelectionGroups.find(group=>group.name==='culto').buttons) {
    const widget = state.widgets[scene.widget]?.data;
    if (widget?.functionId !== scene.function) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.cultScene = scene.widget;
    button.textContent = titles[scene.value-1];
    decorateScene(button);
    bindSceneCommand(button,widget);
    row.append(button);
  }
}

// Os atributos do EFX 1100 não vêm em /vc.json. A mesa anuncia os
// comandos como FUNCTION em todos os clientes, inclusive em outras abas.
const expressionSetting={base:1101, index:20};
const transitionSetting={base:1126, index:0};
const performanceSettings=[expressionSetting,transitionSetting];
const referenceTip='* Referência local. Aguardando um comando desta conexão.';
function observePerformance(fn) {
  const setting=fn>=1101 && fn<=1121 ? expressionSetting :
    fn>=1126 && fn<=1130 ? transitionSetting : null;
  if (!setting) return;
  composicao.invalidate();
  confirmPerformance(setting,fn-setting.base);
}
function confirmPerformance(setting,index) {
  if (setting.known && setting.index===index && setting.pending==null) return;
  setting.index=index;
  setting.known=true;
  if (setting.index===setting.pending) setting.pending=null;
  setting.dirty=true;
  syncPerformance(setting);
}
function syncPerformance(setting) {
  // Um eco antigo não pode puxar o cursor de volta no meio do arraste.
  if (!setting.render || (setting.pending!=null && performance.now()<setting.until)) return;
  if (!setting.render(setting.index,setting.known)) return;
  setting.pending=null;
  setting.dirty=false;
}
function setPerformance(setting,index) {
  if (!liveCommand(setting.base+index)) return;
  setting.pending=index;
  setting.until=performance.now()+1200;
  setting.dirty=true;
}

function performancePanel(page, sliders, intensity) {
  worshipShortcuts(page);
  const bar = operatorContainer(page,'live-tools','Intensidade, transição e acentos');
  const expression = document.createElement('label');
  expression.className = 'live-expression';
  expression.innerHTML = 'Expressão <output>100%</output><input type="range" min="0" max="100" step="5" value="100" aria-label="Expressão">';
  sliders.append(expression);
  bar.append(intensity);
  const slider = expression.querySelector('input');
  const output = expression.querySelector('output');
  expressionSetting.render = (index,known) => {
    if (faderTouches.has(slider) || slider.matches(':active')) return false;
    const value=String(index*5);
    if (slider.value!==value) slider.value=value;
    const text=value+'%'+(known?'':'*');
    if (output.textContent!==text) output.textContent=text;
    if (!known) expression.title=referenceTip;
    else if (expression.title) expression.removeAttribute('title');
    const description=known?text:value+'% de referência';
    if (slider.getAttribute('aria-valuetext')!==description) slider.setAttribute('aria-valuetext',description);
    return true;
  };
  slider.oninput = () => {
    output.textContent=slider.value+'%';
    slider.setAttribute('aria-valuetext',output.textContent);
    if (expression.title) expression.removeAttribute('title');
    setPerformance(expressionSetting,Number(slider.value)/5);
  };
  const transition = document.createElement('select');
  transition.setAttribute('aria-label','Transição da próxima troca');
  const styles=['Suave','Direta','Imersiva','Suspensa','Expansiva'];
  styles.forEach(name=>transition.add(new Option(name)));
  // Permite escolher a própria referência, inclusive Suave na abertura.
  const reference=new Option('','');
  reference.hidden=reference.disabled=true;
  transition.add(reference);
  transitionSetting.render = (index,known) => {
    if (!known) reference.textContent=styles[index]+'*';
    if (!known) transition.title=referenceTip;
    else if (transition.title) transition.removeAttribute('title');
    const selected=known?index:reference.index;
    if (transition.selectedIndex!==selected) transition.selectedIndex=selected;
    return true;
  };
  transition.onchange = () => {
    if (transition.selectedIndex<0 || transition.selectedIndex>=styles.length) return;
    if (transition.title) transition.removeAttribute('title');
    setPerformance(transitionSetting,transition.selectedIndex);
  };
  for (const setting of performanceSettings) syncPerformance(setting);
  const styleLabel = document.createElement('label');
  styleLabel.append('Transição',transition);
  bar.append(styleLabel);
  const accents = ['Impacto','Expansão','Suspensão','Crescendo'];
  const group = operatorContainer(bar,'live-accents','Acentos · toque ou segure');
  accents.forEach((name,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    bindAccent(button,i,liveCommand);
    group.append(button);
  });
  composicao.mount(page);
  const drawer=document.createElement('details');
  drawer.className='smoke-drawer';
  drawer.innerHTML='<summary>Fumaça · duas máquinas <span></span></summary>';
  page.append(drawer);
}

// Um único conjunto de widgets preserva os valores e vínculos nativos.
function placeSmoke(index) {
  const drawer=vcRoot.querySelector('.smoke-drawer');
  const frame=vcRoot.querySelector('.operator-smoke');
  const colors=vcRoot.querySelector('[data-console="CORES"]');
  if (!drawer || !frame || !colors) return;
  const active=Number(drawer.closest('.operator-page').dataset.pageIndex)===Number(index);
  const host=active ? drawer : colors;
  if (frame.parentElement!==host) host.append(frame);
  if (!active) drawer.open=false;
  const value=frame.querySelector('[data-id="473"] .slider-value');
  if (value && !drawer.observer) {
    const update=()=>{drawer.querySelector('summary span').textContent='· Ejeção '+value.textContent};
    drawer.observer=new MutationObserver(update);
    drawer.observer.observe(value,{childList:true,characterData:true,subtree:true});
    update();
  }
}

function resonanceBind(element, fn, code) {
  element.addEventListener('click', event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!operatorConnected() || vcRoot.inert) return;
    requestResonance(fn,code);
  }, true);
}

// O diagnóstico só observa pedidos da mesma origem, nunca aceita comandos.
let cueMonitor;
function requestResonance(fn,code) {
  releaseAccent();
  if (!liveCommand(fn)) return;
  try {
    if (window.BroadcastChannel) {
      cueMonitor ??= new BroadcastChannel('ievva-cues');
      cueMonitor.postMessage({code,at:Date.now()});
    }
  } catch { /* O monitor opcional nunca interrompe a operação. */ }
  const pending = {code};
  resonanceStatus.pending = pending;
  resonanceRefresh();
  setTimeout(() => {
    if (resonanceStatus.pending !== pending) return;
    resonanceStatus.pending = null;
    resonanceRefresh();
  }, 1000);
}

function resonanceReset() {
  composicao.reset();
  resetBeatGuide();
  for (const setting of performanceSettings) {
    setting.pending=null;
    setting.known=setting.dirty=false;
    setting.render=null;
  }
  Object.assign(resonanceStatus, {code: 0, progress: 0, paused: false, palette: 0, speed: 100, bpm: 0, taps: 0, pending: null});
}
function resonanceLoad(consoleData) {
  for (const widget of consoleData.pages[consoleData.selectedPage]?.children || []) {
    const property = resonanceProperty(widget.id);
    if (property !== undefined) resonanceStatus[property] = resonanceValue(property, widget.value);
  }
  // O monitor de BPM é único, mesmo quando a mesa está em outra página.
  const controls = consoleData.pages.find(page => page.caption === 'RESSONÂNCIA')?.children;
  const monitor = controls?.find(entry => entry.id === 2701);
  resonanceStatus.palette = Number(controls?.find(entry => entry.id === 2719)?.value) || 0;
  resonancePaletteRefresh();
  resonanceStatus.bpm = Number(monitor?.value) || 0;
  resonanceTempoRefresh();
  resonanceRefresh();
}
function resonancePaletteRefresh() {
  const label = document.querySelector('.resonance-sliders .palette-label strong');
  if (!label) return;
  document.querySelectorAll('#paletteOptions .palette-option').forEach((option,i) => {
    const active = i === resonanceStatus.palette;
    option.setAttribute('aria-pressed', String(active));
    if (active) label.textContent = option.dataset.name;
  });
}
function resonanceTempoRefresh() {
  feedbackDirty = true;
  const output = document.getElementById('tapReading');
  if (!output) return;
  const {bpm, taps} = resonanceStatus;
  const tap = document.querySelector('.resonance-tempo .vc-button');
  if (tap) {
    tap.classList.toggle('pulsing',!!bpm);
    tap.style.setProperty('--beat',60000/(bpm||100)+'ms');
  }
  const speed = document.getElementById('speedSelect');
  const index = resonanceSpeeds.indexOf(resonanceStatus.speed);
  if (speed) speed.value = bpm ? 'tap' : String(2680+(index<0?3:index));
  updateBeatGuide(bpm, taps);
  const reading = bpm ? bpm + ' BPM' : '— BPM';
  const tip = taps === 1 ? 'Toque de novo' : !bpm ? 'Toque no ritmo' :
    taps > 1 && taps < 4 ? taps + ' de 4 toques' : 'Sincronizado';
  if (output.firstElementChild.textContent !== reading) output.firstElementChild.textContent = reading;
  if (output.lastElementChild.textContent !== tip) output.lastElementChild.textContent = tip;
  operatorRenderFeedback();
}
function resonanceTarget(code) {
  return code > resonanceStopCode ? code - resonanceStopCode : code;
}
function resonanceRefresh() {
  const {code, progress, paused, pending} = resonanceStatus;
  const target = resonanceTarget(code);
  if (pending && target === pending.code) resonanceStatus.pending = null;
  const view = resonanceView;
  if (!view) return;
  const requested = resonanceStatus.pending?.code;
  const changed = view.code !== code || view.requested !== requested;
  // Durante a entrada só variam o percentual e a barra do cartão de destino.
  if (changed || view.progress !== progress) {
    const percentage = code >= resonanceStopCode && !requested ? `${progress}%` : '';
    if (view.progressText.textContent !== percentage) view.progressText.textContent = percentage;
    if (changed || code > resonanceStopCode) {
      view.cards.get(target)?.style.setProperty('--entry', (code > resonanceStopCode ? progress : 100) + '%');
    }
    view.progress = progress;
  }
  if (!changed && view.paused === paused) return;
  view.paused = paused;
  const name = resonancePresets[target - 1]?.name;
  const text = requested ?
    (requested === resonanceStopCode ? 'Parar · Enviado' : `${resonancePresets[requested - 1].name} · Enviado`) :
    code === resonanceStopCode ? 'Parando' : code > resonanceStopCode ? `Entrando em ${name}` :
    name ? name + (paused ? ' · Em pausa' : ' · Ativo') : 'Inativo';
  if (view.statusName.textContent !== text) view.statusName.textContent = text;
  if (!changed) return;
  if (view.code!==code) composicao.invalidate();
  view.code = code;
  view.requested = requested;
  for (const [key, element] of view.cards) {
    const selected = target === key;
    element.classList.toggle('resonance-pending', requested === key);
    element.classList.toggle('resonance-transition', selected && code > resonanceStopCode);
    element.classList.toggle('operator-selected', selected);
    if (element.getAttribute('aria-pressed') !== String(selected)) {
      element.setAttribute('aria-pressed', String(selected));
    }
  }
}
function resonanceProperty(id) {
  if (id === 2719) return 'palette';
  if (id === 2701) return 'bpm';
  if (id >= 2702 && id <= 2707) return 'taps';
  if (id >= 2690 && id <= 2695) return 'speed';
  if (id >= 2620 && id <= 2634) return ['code', 'progress', 'paused'][(id - 2620) % 3];
  return {2610:'code',2611:'progress',2614:'paused'}[id];
}
function resonanceValue(property, value) {
  if (property === 'progress') return Math.round(Number(value) * 100 / 255);
  if (property === 'paused') return Number(value) !== 0;
  return Number(value);
}
function resonanceMessage(id, value) {
  const property = resonanceProperty(id);
  if (property === undefined) return;
  const next = resonanceValue(property, value);
  if (resonanceStatus[property] === next) return;
  resonanceStatus[property] = next;
  if (property === 'palette') return resonancePaletteRefresh();
  if (property === 'bpm' || property === 'taps' || property === 'speed') {
    resonanceTempoRefresh();
    return;
  }
  resonanceRefresh();
}

// Preferências de apresentação locais, sem comandos de rede.
(() => {
  const look = document.getElementById('look');
  const touch = document.getElementById('touchFeedback');
  if (!look || !touch) return;
  const supported = typeof navigator.vibrate === 'function';
  document.getElementById('touchSetting').hidden = !supported;
  try {
    const saved = localStorage.getItem('ievva.look');
    if (Array.from(look.options).some(o => o.value === saved)) look.value = saved;
    touch.checked = supported && localStorage.getItem('ievva.touch') === '1';
  } catch { /* Navegação privada permite a preferência só nesta sessão. */ }
  document.body.dataset.look = look.value;
  function save() {
    document.body.dataset.look = look.value;
    try {
      localStorage.setItem('ievva.look', look.value);
      localStorage.setItem('ievva.touch', touch.checked ? '1' : '0');
    } catch { /* Mantém a seleção na página. */ }
  }
  look.addEventListener('change',save);
  touch.addEventListener('change',save);
  document.addEventListener('pointerdown', e => {
    if (touch.checked && e.isPrimary && e.button === 0 && operatorConnected() && !vcRoot.inert &&
        e.target.closest('.vc-button,.palette-option,.page-tab')) navigator.vibrate(12);
  }, true);
})();
