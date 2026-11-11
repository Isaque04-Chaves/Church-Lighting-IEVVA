/* Apresentação para o projeto IEVVA no QLC+ 5.2.2.
 * Widgets vêm de /vc.json; limites gravados no projeto não são editáveis nesta interface.
 */
const nativeRenderPages = renderPages;
const nativeSetStatus = setStatus;
const nativeSelectPage = setSelectedPage;
const nativeApplyFramePage = applyFramePage;
const nativeSendMessage = sendMessage;
const nativeHandleSocketMessage = handleSocketMessage;
// VC_PAGE altera a página nativa e reconstrói seus itens QML. Cada navegador
// navega localmente; valores/comandos dos equipamentos continuam compartilhados.
sendMessage = function (message) {
  if (String(message).split('|', 1)[0] === 'VC_PAGE') return;
  return nativeSendMessage(message);
};
handleSocketMessage = function (event) {
  if (String(event.data).split('|', 1)[0] === 'VC_PAGE') return;
  operatorStatusMessage(event.data);
  return nativeHandleSocketMessage(event);
};
// A apresentação usa suas abas próprias para efeitos e posições.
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
  if (!connected) { operatorCompatible = false; operatorLastCulto=null; operatorOutputAt=0; operatorObservedFocus=null; operatorObservedStage=null; operatorOutput.clear(); }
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
  const previousPage = state.selectedPage;
  nativeSelectPage(index);
  operatorUpdateSafety();
  document.querySelectorAll('.page-tab').forEach((tab, i) => tab.setAttribute('aria-current', i === index ? 'page' : 'false'));
  if (previousPage !== index) window.scrollTo({ top: 0, behavior: 'instant' });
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

function operatorCompatibility(vcData) {
  const widgets = new Map();
  const collect = source => (source.children || []).forEach(widget => {
    widgets.set(widget.id, widget);
    collect(widget);
  });
  (vcData.pages || []).forEach(collect);
  const degreeControls = Array.from({length:33},(_,i)=>2004+i).every(id=>widgets.get(id)?.rangeHigh===255);
  const numericControls = widgets.get(277)?.caption.startsWith('Pan 50% = DMX 170 / Tilt 50% = DMX 72.') && degreeControls && [283,287,291,295].every(id=>widgets.get(id)?.type==='XY Pad') &&
    Array.from({length:80},(_,i)=>800+i).every(id=>widgets.get(id)?.rangeHigh===100) &&
    Array.from({length:10},(_,i)=>900+i).every((id,i)=>widgets.get(id)?.functionId===(i<8?855+i:874+i-8));
  const manualControls = widgets.get(258)?.functionId === 216 && widgets.get(259)?.functionId === 217;
  const brightnessControls = widgets.get(2290)?.functionId===880 && (vcData.pages?.[3]?.children || []).some(w=>w.id===503 && w.type==='Slider');
  const markingControls = Array.from({length:16},(_,i)=>2360+i).every(id=>widgets.get(id)?.rangeHigh===100) && widgets.get(2379)?.rangeLow===0 && widgets.get(2379)?.rangeHigh===120 && widgets.get(2380)?.functionId===888 && widgets.get(2381)?.functionId===889;
  const paletteControls = [2160,2161,2162,2163].every((id,i)=>widgets.get(id)?.functionId===876+i);
  const compatible = vcData.app?.version === '5.2.2' &&
    JSON.stringify((vcData.pages || []).map(p => p.caption)) === JSON.stringify(['CULTO', 'PAR LED', 'OUTRAS LUZES', 'MOVIMENTOS', 'MOVIMENTO AVANÇADO']) &&
    numericControls && manualControls && brightnessControls && paletteControls && markingControls;
  return {compatible, brightnessControls, paletteControls, markingControls};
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
    notice.textContent = 'Abra o projeto IEVVA atualizado no QLC+ 5.2.2. Confira o pacote completo de projeto e perfis e os arquivos web.' + (!compatibility.brightnessControls ? ' Os controles de intensidade máxima e brilho dos MOVEs não correspondem a esta interface.' : '') + (!compatibility.markingControls ? ' Faltam os controles atualizados de marcação de cena.' : '') + (!compatibility.paletteControls ? ' A paleta de cores dos MOVEs não corresponde a esta interface.' : '');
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
      details.open = operatorRhythmsOpen.has(key) ? operatorRhythmsOpen.get(key) : true;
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
      children.filter(w => w.type === 'Button' && (w.caption.startsWith('FADE ') || w.id===2290)).forEach(w => fades.appendChild(operatorEl(w)));
      const body = operatorContainer(pageEl, 'operator-cult-body');
      const scenes = operatorContainer(body, 'operator-scenes', 'Momentos do culto');
      children.filter(w => w.type === 'Frame' && w.caption !== 'MASTER').forEach(w => scenes.appendChild(operatorFrame(w, 'operator-scene')));
      const master = children.find(w => w.caption === 'MASTER');
      if (master) body.appendChild(operatorFrame(master, 'operator-master'));
      effects(pageEl, children);
    } else if (page.caption === 'PAR LED') {
      header.querySelectorAll('.vc-label')[1].textContent = 'Um único grupo: escolha a cor e ajuste o nível dos 16 PARs juntos.';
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
        if (pad) { installMoveNumbers(pad, card, i); }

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
        ['Comandos dos quatro MOVEs',[258,259],'operator-move-actions'],
        ['Cenas de posição',[900,901,902,903,904,905,906,907,908,909],'operator-scene-window operator-move-scene-buttons'],
        ['Cores dos quatro MOVEs',[2160,2161,2162,2163],'operator-move-strobes'],
        ['Pisca dos quatro MOVEs',[2130,2131,2132,2133],'operator-move-strobes'],
        ['Combinações ópticas',[2121,2123,2124,2125],'operator-move-combinations'],
        ['Marcação de cena',[2380,2381,2382],'operator-move-actions'],
        ['Brilho dos quatro MOVEs',[503],'operator-move-brightness']
      ]) {
        const titleEl=document.createElement('h2');titleEl.textContent=title;pageEl.appendChild(titleEl);
        const grid=operatorContainer(pageEl,classes,title);
        children.filter(w=>ids.includes(w.id)).sort((a,b)=>a.id-b.id).forEach(w=>{
          const el=operatorEl(w);grid.appendChild(el);
          if(w.id===2382){
            el.hidden=true;const stage=document.createElement('p');stage.className='marking-stage';stage.setAttribute('role','status');grid.appendChild(stage);
            const refresh=()=>{stage.textContent=['Parado','Indo para A','Em A · aguarde o sinal','Sinal de partida','Prepare-se para o percurso','Acompanhando A → B','Concluído · parado em B','Bloqueado · confira os tempos em Avançado → Marcação'][operatorObservedStage]||'Conferindo etapa';};refresh();
            const timer=setInterval(()=>{if(!stage.isConnected)clearInterval(timer);else refresh();},250);
          }
          if(w.type!=='Button')return;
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
    if (el.closest('.operator-par,.operator-border')) el.classList.add('operator-horizontal');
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
  const localPage = Number.isInteger(state.selectedPage) && state.selectedPage >= 0 && state.selectedPage < (vcData.pages || []).length ? state.selectedPage : 0;
  nativeRenderPages({ ...vcData, selectedPage: localPage });
  operatorReflow(vcData);
  configureMobileNavigation();
};

// Keep the five top-level destinations; controls remain together in each page.
function configureMobileNavigation() {
  const names = ['CULTO', 'PAR LED', 'OUTRAS LUZES', 'MOVIMENTOS', 'AVANÇADO'];
  document.querySelectorAll('.page-tab').forEach((tab, i) => {
    tab.title = tab.textContent;
    tab.setAttribute('aria-label', tab.textContent);
    tab.textContent = names[i] || tab.textContent;
  });
}

/* Resumo observado na mesa; não infere retorno físico dos aparelhos. */
let operatorLastCulto = null;
let operatorOutput = new Map();
let operatorOutputAt = 0;
let operatorObservedFocus = null;
let operatorObservedStage = null;

function operatorStatusMessage(message) {
  const parts = String(message).split('|');
  if(parts[0]==='FUNCTION'&&parts[2]==='Running') {
    const names={192:'Recepção',193:'Louvor',194:'Pregação',195:'Oração',196:'Avisos',197:'Encerramento',198:'Luz branca',199:'Apagar culto'};
    if(names[parts[1]])operatorLastCulto=names[parts[1]];
  }
  const id=Number(parts[0]);
  if(id>=2400&&id<=2429&&parts[1]==='SLIDER'){
    const channel=(id-2400)%6,range=[11,7,5,16,4,101][channel];
    const value=Math.round(Number(parts[2])*range/255);
    operatorOutput.set(channel,value);operatorOutputAt=Date.now();
    if(channel===0)operatorObservedFocus=value;
    if(channel===1)operatorObservedStage=value;
  }
}
function operatorRenderStatus() {
  const host=document.getElementById('operatorStatus');if(!host)return;
  if(!operatorConnected()||!operatorCompatible){host.textContent='Estado da iluminação indisponível · sem conexão confirmada';host.classList.remove('is-blackout');return;}
  if(!host.querySelector('[data-status]')){
    host.textContent='';
    for(const [key,label]of [['culto','Última cena de culto'],['focus','Posição dos MOVEs'],['optics','Cor e combinação'],['strobe','Luz e pisca'],['marking','Marcação'],['blackout','Blackout']]){
      const item=document.createElement('div'),title=document.createElement('span'),value=document.createElement('strong');title.textContent=label;value.dataset.status=key;item.append(title,value);host.appendChild(item);
    }
  }
  const pressed=(el,value)=>{const text=String(value);if(el.getAttribute('aria-pressed')!==text)el.setAttribute('aria-pressed',text);};
  const set=(key,value)=>{const el=host.querySelector(`[data-status="${key}"]`);if(el.textContent!==value)el.textContent=value;};
  const fresh=Date.now()-operatorOutputAt<=3500;
  const mode=fresh?operatorObservedFocus:null,stage=fresh?operatorObservedStage:null;
  const stageNames=['Parado','Indo para A','Em A · aguarde o sinal','Sinal de partida','Aguarde para caminhar','Acompanhando A → B','Concluído · parado em B','Bloqueado · confira os tempos'];
  set('culto',operatorLastCulto||'Não identificada nesta conexão');
  set('focus',mode>=1&&mode<=10?moveSceneNames[mode-1]:mode===11?'Marcação A/B':mode!==null&&Number.isFinite(mode)?'Manual / posição livre':'Sem leitura do foco');
  set('marking',stageNames[stage]||'Indisponível');
  const blackout=Object.values(state.widgets).some(w=>w.type==='button'&&Number(w.data.actionType)===2&&[2,255].includes(Number(w.data.state)));
  host.classList.toggle('is-blackout',blackout);set('blackout',blackout?'ATIVO · saída de luz suspensa':'Desativado');
  for(let scene=0;scene<10;scene++){
    const el=state.widgets[900+scene]?.el;if(!el)continue;
    el.classList.toggle('operator-selected',mode===scene+1);pressed(el,mode===scene+1);
  }
  for(const w of Object.values(state.widgets))if(w.type==='button'&&!(w.data.id>=900&&w.data.id<=909))pressed(w.el,[2,255].includes(Number(w.data.state)));
  if(Date.now()-operatorOutputAt>3500){set('optics','Conferindo saída da mesa…');set('strobe','Conferindo saída da mesa…');return;}
  const color=operatorOutput.get(2),optics=operatorOutput.get(3),strobe=operatorOutput.get(4),brightness=operatorOutput.get(5);
  const colors=['Branco','Azul','Âmbar','Vermelho','Outra posição da roda','Cores mistas'],effects=[];
  if(optics&1)effects.push('Gobo');if(optics&2)effects.push('Prisma');if(optics&4)effects.push('Uniforme');if(optics&8)effects.push('Colorido');
  set('optics',`${colors[color]||'Conferindo cor'} · ${optics===16?'Combinações mistas':effects.join(' + ')||'Sem combinação'}`);
  const pulse=['Luz contínua','Pisca lento','Pisca médio','Pisca rápido','Piscas individuais'][strobe]||'Conferindo pisca';
  set('strobe',`${brightness===101?'Brilhos individuais':brightness===0?'Apagado':`${brightness??'—'}%`} · ${pulse}`);
}
// Só atualiza texto/ARIA. O motor envia a telemetria por eventos dos monitores.
setInterval(operatorRenderStatus,250);
