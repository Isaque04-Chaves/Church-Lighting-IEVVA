/* Apresentação para o projeto IEVVA no QLC+ 5.2.2.
 * Widgets vêm de /vc.json; os campos de limites usam os IDs internos do projeto.
 */
const nativeRenderPages = renderPages;
const nativeSetStatus = setStatus;
const nativeSelectPage = setSelectedPage;
const nativeApplyFramePage = applyFramePage;
// Os limites nativos ficam na segunda página; a web usa os campos de cada pad.
applyFramePage = function (id, pageIndex) {
  nativeApplyFramePage(id, Number(id) === 500 ? 0 : pageIndex);
};
let operatorCompatible = false;
const operatorRhythmsOpen = new Map();
const operatorPatterns = ['PISCA LENTO', 'PISCA RAPIDO', 'PULSO SUAVE', 'ALTERNADO', 'DUPLO FLASH', 'VARREDURA', 'CAUDA', 'LUZ CONTINUA'];

function operatorConnected() {
  return state.socket?.readyState === WebSocket.OPEN;
}

setStatus = function (connected) {
  // A conexão nova precisa carregar e conferir o projeto antes de liberar a UI.
  if (!connected) operatorCompatible = false;
  nativeSetStatus(connected);
  wsStatus.textContent = connected ? 'Conectado' : 'Sem conexão';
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
    el.hidden = Number(el.dataset.pageIndex) !== state.selectedPage;
  });
}

setSelectedPage = function (index) {
  nativeSelectPage(index);
  operatorUpdateSafety();
  document.querySelectorAll('.page-tab').forEach((tab, i) => tab.setAttribute('aria-current', i === index ? 'page' : 'false'));
  window.scrollTo({ top: 0, behavior: 'instant' });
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

function operatorFrame(widget, className) {
  const el = operatorEl(widget);
  el.classList.add(className);
  return el;
}

function operatorReflow(vcData) {
  const widgets = new Map();
  const collect = source => (source.children || []).forEach(widget => {
    widgets.set(widget.id, widget);
    collect(widget);
  });
  (vcData.pages || []).forEach(collect);
  const degreeControls = Array.from({length:33},(_,i)=>2004+i).every(id=>widgets.get(id)?.rangeHigh===255);
  const numericControls = degreeControls && [283,287,291,295].every(id=>widgets.get(id)?.type==='XY Pad') &&
    Array.from({length:64},(_,i)=>800+i).every(id=>widgets.get(id)?.rangeHigh===100) &&
    Array.from({length:8},(_,i)=>900+i).every((id,i)=>widgets.get(id)?.functionId===855+i);
  const manualControls = widgets.get(258)?.functionId === 216 && widgets.get(259)?.functionId === 217;
  operatorCompatible = vcData.app?.version === '5.2.2' &&
    JSON.stringify((vcData.pages || []).map(p => p.caption)) === JSON.stringify(['CULTO', 'PAR LED', 'OUTRAS LUZES', 'MOVIMENTOS', 'MOVIMENTO AVANÇADO']) &&
    numericControls && manualControls;
  if (!operatorCompatible) {
    vcRoot.inert = true;
    const safetyHost = document.querySelector('.operator-safety-host');
    if (safetyHost) { safetyHost.inert = true; safetyHost.replaceChildren(); }
    const notice = document.getElementById('connectionNotice');
    notice.hidden = false;
    notice.textContent = 'Abra o projeto IEVVA atualizado, com os controles manuais dos MOVEs, no QLC+ 5.2.2.';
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
    const children = operatorSort(page.children);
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
      details.open = operatorRhythmsOpen.has(key) ? operatorRhythmsOpen.get(key) : document.documentElement.clientWidth > 700;
      details.addEventListener('toggle', () => operatorRhythmsOpen.set(key, details.open));
      const summary = document.createElement('summary');
      summary.textContent = 'Ritmos · usar após liberação no local';
      details.appendChild(summary); parent.appendChild(details);
      const grid = operatorContainer(details, 'operator-effects', 'Ritmos — validar no local antes do uso');
      source.filter(w => w.type === 'Button' && operatorPatterns.includes(w.caption)).forEach(w => grid.appendChild(operatorEl(w)));
      return grid;
    };
    if (page.caption === 'CULTO') {
      const fades = operatorContainer(pageEl, 'operator-fades', 'Tempo das transições');
      children.filter(w => w.type === 'Button' && w.caption.startsWith('FADE ')).forEach(w => fades.appendChild(operatorEl(w)));
      const body = operatorContainer(pageEl, 'operator-cult-body');
      const scenes = operatorContainer(body, 'operator-scenes', 'Momentos do culto');
      children.filter(w => w.type === 'Frame' && w.caption !== 'MASTER').forEach(w => scenes.appendChild(operatorFrame(w, 'operator-scene')));
      const master = children.find(w => w.caption === 'MASTER');
      if (master) body.appendChild(operatorFrame(master, 'operator-master'));
      effects(pageEl, children);
    } else if (page.caption === 'PAR LED') {
      header.querySelectorAll('.vc-label')[1].textContent = 'Um único grupo: escolha a cor e ajuste o nível dos 20 PARs juntos.';
      effects(pageEl, children);
      const cards = operatorContainer(pageEl, 'operator-pars operator-pars-unified', 'Grupo de todos os PARs');
      const group = children.find(w => w.type === 'Frame' && w.caption === 'TODOS OS PAR');
      if (group) {
        const card = operatorFrame(group, 'operator-par'); cards.appendChild(card);
        const slider = group.children.find(w => w.type === 'Slider');
        if (slider) card.appendChild(operatorEl(slider));
      }
      const border = children.find(w => w.caption === 'BORDA DOS PAR');
      if (border) { const el = operatorFrame(border, 'operator-panel'); el.classList.add('operator-border'); pageEl.appendChild(el); }
    } else if (page.caption === 'OUTRAS LUZES') {
      const panels = operatorContainer(pageEl, 'operator-panels');
      children.filter(w => w.type === 'Frame').forEach(w => {
        const panel = operatorFrame(w, 'operator-panel'); panels.appendChild(panel);
        if (w.caption === 'FUMACA') { panel.classList.add('operator-smoke'); w.children.filter(c => c.caption.startsWith('BASE EMISSAO')).forEach(c => operatorEl(c)?.remove()); }
        if (w.caption !== 'FUMACA') effects(panel.querySelector(':scope > .vc-frame-content'), operatorSort(w.children));
      });
    } else if (page.caption === 'MOVIMENTO AVANÇADO') {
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
        if (pad) { installMoveNumbers(pad, card, i); installMoveDegreeLimits(card, i); }

        const home = children.find(c => c.caption === `CENTRALIZAR ${String(i + 1).padStart(2, '0')}`);
        if (home) card.appendChild(operatorEl(home));
      });
      for (let id=2004;id<=2036;id++) { const bank=operatorEl({id}); if(bank) bank.hidden=true; }
      const actions = operatorContainer(pageEl, 'operator-move-actions');
      children.filter(w => w.caption === 'CENTRALIZAR OS QUATRO' || w.caption.startsWith('CONTROLE MANUAL')).forEach(w => actions.appendChild(operatorEl(w)));
      const sync = children.find(w => w.caption === 'SINCRONIZAR MOVES');
      if (sync) { const el = operatorFrame(sync, 'operator-panel'); el.classList.add('operator-move-sync'); pageEl.appendChild(el); }
      const adjustments = children.find(w => w.caption === 'AJUSTES DOS MOVES');
      if (adjustments) {
        const el = operatorFrame(adjustments, 'operator-panel');
        el.classList.add('operator-move-adjustments');
        installMoveSceneEditor(adjustments, el);
        pageEl.appendChild(el);
      }
      const focus = children.find(w => w.caption === 'FOCOS - CALIBRAR');
      if (focus) {
        const el = operatorFrame(focus, 'operator-focus');
        el.inert = true;
        pageEl.appendChild(el);
      }
    } else if (page.caption === 'MOVIMENTOS') {
      for (const [title,ids,classes] of [
        ['Luz dos quatro MOVEs',[258,259],'operator-move-actions'],
        ['Cenas de posição',[900,901,902,903,904,905,906,907],'operator-scene-window operator-move-scene-buttons'],
        ['Pisca dos quatro MOVEs',[2130,2131,2132,2133],'operator-move-strobes'],
        ['Combinações ópticas',[2120,2121,2122,2123,2124,2125],'operator-move-combinations']
      ]) {
        const titleEl=document.createElement('h2');titleEl.textContent=title;pageEl.appendChild(titleEl);
        const grid=operatorContainer(pageEl,classes,title);
        children.filter(w=>ids.includes(w.id)).sort((a,b)=>a.id-b.id).forEach(w=>{
          const el=operatorEl(w);grid.appendChild(el);
          el.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();if(operatorConnected()&&!vcRoot.inert)state.socket.send(`QLC+API|setFunctionStatus|${w.functionId}|1`);},true);
        });
      }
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
  const colorNames = new Set(['AMARELO', 'AMBAR', 'AZUL', 'BRANCO', 'CIANO', 'FRIO', 'LAVANDA', 'NEUTRO', 'QUENTE', 'ROSA', 'ROXO', 'TURQUESA', 'VERDE', 'VERMELHO']);
  document.querySelectorAll('.vc-button').forEach(el => {
    const caption = state.widgets[el.dataset.id]?.data?.caption || '';
    el.classList.toggle('operator-color', colorNames.has(caption));
    el.classList.toggle('operator-danger', caption === 'BLACKOUT');
    el.setAttribute('role', 'button'); el.tabIndex = 0;
    el.setAttribute('aria-label', el.textContent.trim());
    el.addEventListener('keydown', ev => {
      if ((ev.key === 'Enter' || ev.key === ' ') && operatorConnected()) { ev.preventDefault(); el.click(); }
    });
  });
  vcRoot.querySelectorAll('.vc-slider').forEach(el => {
    const w = state.widgets[el.dataset.id];
    const input = el.querySelector('input[type="range"]');
    if (input) input.setAttribute('aria-label', w?.data?.caption || 'Nível');
  });
  vcRoot.inert = !operatorConnected();
  safetyHost.inert = vcRoot.inert;
  document.getElementById('connectionNotice').hidden = operatorConnected();
  operatorUpdateSafety();
  document.querySelector('.brand-title').textContent = 'Iluminação IEVVA';
  document.querySelectorAll('.page-tab').forEach((tab, i) => tab.setAttribute('aria-current', i === state.selectedPage ? 'page' : 'false'));
}

renderPages = function (vcData) {
  nativeRenderPages(vcData);
  operatorReflow(vcData);
  installMobilePanels();
};

// Fixed mobile pages: move existing nodes with their listeners, never clone commands.
function installMobilePanels() {
  installMobilePanels.cleanup?.();
  const media = window.matchMedia('(max-width: 1100px)');
  const controllers = [];
  const shortNames = ['CULTO', 'PAR LED', 'OUTRAS LUZES', 'MOVIMENTOS', 'AVANÇADO'];
  document.querySelectorAll('.page-tab').forEach((tab, i) => {
    tab.setAttribute('aria-label', state.vcData?.pages?.[i]?.caption || tab.textContent);
    tab.title = tab.textContent;
    if (shortNames[i]) tab.textContent = shortNames[i];
  });
  document.querySelectorAll('.operator-page').forEach(page => {
    const original = document.createElement('div'); original.className = 'mobile-original';
    while (page.firstChild) original.appendChild(page.firstChild);
    page.appendChild(original);
    const deck = document.createElement('section'); deck.className = 'mobile-deck';
    const nav = document.createElement('nav'); nav.className = 'mobile-panel-nav'; nav.setAttribute('aria-label', 'Painéis desta tela');
    const prev = document.createElement('button'); prev.textContent = '‹'; prev.setAttribute('aria-label', 'Painel anterior');
    const select = document.createElement('select'); select.setAttribute('aria-label', 'Escolher painel');
    const next = document.createElement('button'); next.textContent = '›'; next.setAttribute('aria-label', 'Próximo painel');
    nav.append(prev, select, next); deck.appendChild(nav);
    const stage = document.createElement('div'); stage.className = 'mobile-panel-stage';deck.appendChild(stage);page.appendChild(deck);
    const groups = [];
    function titleFor(el) {
      if (el.closest('.operator-scene')) return 'Cenas do culto';
      if (el.closest('.operator-fades')) return 'Tempo das transições';
      let p = el.parentElement;
      while (p && p !== original) {
        const w = state.widgets[p.dataset.id]?.data;
        if (w?.caption && !['Frame','MASTER'].includes(w.caption)) return w.caption;
        if (p.getAttribute('aria-label')) return p.getAttribute('aria-label');
        p = p.parentElement;
      }
      return page.dataset.console;
    }
    const all = [...original.querySelectorAll('.vc-button,.vc-slider,.vc-xypad,form')].filter(el => {
      if (el.closest('form') && el.tagName !== 'FORM') return false;
      if (el.tagName === 'FORM') return true;
      const w = state.widgets[el.dataset.id]?.data;
      if (!w || w.visible === false) return false;
      if ((w.geometry.x < 0 || w.geometry.y < 0) && ![283,287,291,295].includes(w.id)) return false;
      // Internal degree-limit banks are not operator-facing widgets.
      if (w.id >= 2004 && w.id <= 2036) return false;
      return true;
    });
    for (const el of all) {
      if (el.closest('[inert]')) el.inert = true;
      const type = el.tagName === 'FORM' ? 'form' : el.classList.contains('vc-button') ? 'buttons' : el.classList.contains('vc-xypad') ? 'pad' : 'sliders';
      const title = el.getAttribute('aria-label') && type === 'form' ? el.getAttribute('aria-label') : titleFor(el);
      let group = groups.at(-1);
      const capacity = type === 'buttons' ? 4 : type === 'sliders' ? 2 : 1;
      if (!group || group.title !== title || group.type !== type || group.nodes.length >= capacity) {
        group = { title, type, nodes: [], anchors: [] };groups.push(group);
      }
      group.nodes.push(el);
      const marker = document.createComment('mobile-position');el.before(marker);group.anchors.push(marker);
    }
    let selected = 0;
    for (const [i, g] of groups.entries()) {
      const panel = document.createElement('section');panel.className = `mobile-panel mobile-panel-${g.type}`;panel.dataset.panel = i;panel.setAttribute('aria-label',g.title);g.panel=panel;stage.appendChild(panel);
      select.add(new Option(`${i + 1}/${groups.length} · ${g.title}`, String(i)));
      for(const el of g.nodes) if(el.tagName==='FORM') prepareForm(el);
    }
    function prepareForm(form) {
      if(form.classList.contains('move-scene-editor')) {
        const sets=[...form.querySelectorAll('fieldset')];
        const row=document.createElement('div');row.className='mobile-scene-navigation';
        const label=form.querySelector(':scope > label');const choice=document.createElement('select');choice.setAttribute('aria-label','MOVE a editar');
        sets.forEach((set,i)=>choice.add(new Option(`MOVE ${i+1}`,String(i))));
        const show=()=>sets.forEach((set,i)=>set.hidden=i!==Number(choice.value));choice.onchange=show;row.append(label,choice);form.prepend(row);show();return;
      }
      const fields = [...form.querySelectorAll(':scope > label, :scope > .move-scene-fields > fieldset')];
      if(fields.length<=2)return;
      const tools=document.createElement('div');tools.className='mobile-form-nav';
      const choice=document.createElement('select');choice.setAttribute('aria-label','Campos do ajuste');
      const count=Math.ceil(fields.length/2);
      for(let i=0;i<count;i++)choice.add(new Option(`Campos ${i*2+1}–${Math.min(fields.length,i*2+2)}`,String(i)));
      const show=()=>fields.forEach((f,i)=>f.hidden=Math.floor(i/2)!==Number(choice.value));choice.addEventListener('change',show);tools.appendChild(choice);form.prepend(tools);show();
    }
    function show(i) { selected=Math.max(0,Math.min(groups.length-1,i));select.value=String(selected);groups.forEach((g,n)=>g.panel.hidden=n!==selected);prev.disabled=selected===0;next.disabled=selected===groups.length-1; }
    prev.onclick=()=>show(selected-1);next.onclick=()=>show(selected+1);select.onchange=()=>show(Number(select.value));show(0);
    function adapt() {
      if(media.matches){groups.forEach(g=>g.nodes.forEach(el=>{el.hidden=false;g.panel.appendChild(el);}));original.hidden=true;deck.hidden=false;}
      else{groups.forEach(g=>g.nodes.forEach((el,i)=>{g.anchors[i].after(el);}));original.hidden=false;deck.hidden=true;}
    }
    controllers.push(adapt);adapt();
  });
  const adapt=()=>controllers.forEach(fn=>fn());media.addEventListener('change',adapt);
  installMobilePanels.cleanup=()=>media.removeEventListener('change',adapt);
}
