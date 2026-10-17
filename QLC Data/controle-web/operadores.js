/* Apresentação para o projeto IEVVA no QLC+ 5.2.2.
 * Widgets vêm de /vc.json; os campos de limites usam os IDs internos do projeto.
 */
const nativeRenderPages = renderPages;
const nativeSetStatus = setStatus;
const nativeSelectPage = setSelectedPage;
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
  const numericControls = [283, 287, 291, 295].every(id => widgets.get(id)?.type === 'XY Pad') &&
    Array.from({length: 16}, (_, i) => 600 + i).every(id => widgets.get(id)?.type === 'Slider');
  const manualControls = widgets.get(258)?.functionId === 216 && widgets.get(259)?.functionId === 217;
  operatorCompatible = vcData.app?.version === '5.2.2' &&
    JSON.stringify((vcData.pages || []).map(p => p.caption)) === JSON.stringify(['CULTO', 'PAR LED', 'OUTRAS LUZES', 'MOVIMENTO']) &&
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
    children.filter(w => w.caption === 'PARAR EFEITOS' || w.caption === 'BLACKOUT').forEach(w => safety.appendChild(operatorEl(w)));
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
    } else if (page.caption === 'MOVIMENTO') {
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
        const pad = w.children.find(child => (child.type === 'XY Pad' || child.type === 'XYPad'));
        if (pad) {
          installMoveNumbers(pad, card, i);
          const numbers = card.querySelector('.move-numbers');
          if (numbers) {
            const details = document.createElement('details');
            details.className = 'operator-precision';
            details.open = window.matchMedia('(min-width: 1101px)').matches;
            const summary = document.createElement('summary');
            summary.textContent = 'Posição e limites';
            details.append(summary, numbers);
            card.appendChild(details);
          }
        }
        const home = children.find(c => c.caption === `CENTRALIZAR ${String(i + 1).padStart(2, '0')}`);
        if (home) card.appendChild(operatorEl(home));
      });
      const actions = operatorContainer(pageEl, 'operator-move-actions');
      children.filter(w => w.caption === 'CENTRALIZAR OS QUATRO' || w.caption.startsWith('CONTROLE MANUAL') || w.caption === 'ACENDER MOVES' || w.caption === 'APAGAR MOVES').forEach(w => actions.appendChild(operatorEl(w)));
      const sync = children.find(w => w.caption === 'SINCRONIZAR MOVES');
      if (sync) { const el = operatorFrame(sync, 'operator-panel'); el.classList.add('operator-move-sync'); pageEl.appendChild(el); }
      const adjustments = children.find(w => w.caption === 'AJUSTES DOS MOVES');
      if (adjustments) { const el = operatorFrame(adjustments, 'operator-panel'); el.classList.add('operator-move-adjustments'); pageEl.appendChild(el); }
      const focus = children.find(w => w.caption === 'FOCOS - CALIBRAR');
      if (focus) {
        const el = operatorFrame(focus, 'operator-focus');
        el.inert = true;
        pageEl.appendChild(el);
      }
    }
    // These buttons exist only to preserve SoloFrame exclusivity; never expose them.
    pageEl.querySelectorAll('.vc-widget').forEach(el => {
      const w = state.widgets[el.dataset.id]?.data;
      if (w && (w.geometry.x < 0 || w.geometry.y < 0)) el.hidden = true;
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
};
