/* Posições percentuais dos pads e memórias gravadas no próprio QXW. */
const moveSceneNames = ['MINISTRO','IGREJA','MUSICOS','PULPITO','LATERAIS CRUZADAS','LATERAIS','TETO','FRENTE DO ALTAR','CENTRALIZAR OS QUATRO','FUNDO DA IGREJA','CORREDOR CENTRAL'];
/* Evita reenviar campos alheios e detecta edição concorrente já recebida da mesa.
 * O protocolo QLC+ não oferece compare-and-swap: não há transação atômica entre clientes.
 */
function installSharedEditor(form, inputs, status) {
  const edits = new Map();
  const read = input => Number(state.widgets[input.dataset.widgetId]?.data.value ?? 0);
  const discard = document.createElement('button');
  discard.type = 'button'; discard.textContent = 'DESCARTAR E RECARREGAR';
  discard.className = 'editor-discard'; form.appendChild(discard);
  function notify(message) {
    if (status.textContent !== message) status.textContent = message;
  }
  function load() {
    discard.disabled=false; edits.clear();
    inputs.forEach(input => { const value = read(input); input.value = String(value); edits.set(input, {base:value, dirty:false, pending:null}); input.removeAttribute('aria-invalid'); input.disabled=false; });
  }
  function sync() {
    if (!operatorConnected()) return;
    const wasPending=discard.disabled;
    let conflicts = 0, pending = 0;
    inputs.forEach(input => {
      const edit = edits.get(input), value = read(input);
      if (!edit) return;
      if (edit.pending !== null) {
        if (value === edit.pending) { edit.base=value; edit.dirty=false; edit.pending=null; input.disabled=false; }
        else if (Date.now()-edit.sentAt > 5000) { edit.pending=null; edit.conflict=true; input.disabled=false; }
        else pending++;
      }
      if (edit.pending === null) {
        if (edit.dirty) edit.conflict = edit.conflict || (value !== edit.base && value !== Number(input.value));
        else {
          if (edit.base !== value) input.value=String(value);
          edit.base=value;
          edit.conflict=false;
        }
      }
      const invalid=String(!!edit.conflict);
      if (input.getAttribute('aria-invalid') !== invalid) input.setAttribute('aria-invalid', invalid);
      if (edit.conflict) conflicts++;
    });
    if (wasPending !== !!pending) discard.disabled=!!pending;
    if (conflicts) notify('Conflito: houve outra alteração ou a mesa não confirmou o envio. Descarte e recarregue antes de editar novamente.');
    else if (pending) notify('Aguardando confirmação da mesa…');
    else if (wasPending && !busy()) notify('Valores confirmados pela mesa. Use Salvar no QLC+ para manter após fechar.');
    return conflicts;
  }
  function busy() { return [...edits.values()].some(edit => edit.dirty || edit.pending !== null); }
  function apply() {
    if (!operatorConnected() || vcRoot.inert) { status.textContent='Sem conexão com a mesa.'; return false; }
    if (sync() || [...edits.values()].some(edit => edit.pending !== null)) return false;
    if (!form.reportValidity()) return false;
    inputs.forEach(input=>{const edit=edits.get(input);if(edit.dirty&&read(input)===Number(input.value)){edit.dirty=false;edit.base=read(input);}});
    const changed = inputs.filter(input => edits.get(input).dirty && read(input) !== Number(input.value));
    for (const input of changed) {
      const edit=edits.get(input); edit.pending=Number(input.value); edit.sentAt=Date.now(); input.disabled=true;
      sendWidgetCommand(Number(input.dataset.widgetId), String(edit.pending));
    }
    discard.disabled=changed.length>0;
    status.textContent=changed.length ? 'Campos alterados enviados. Use Salvar no QLC+ para manter após fechar.' : 'Nenhuma alteração para enviar.';
    return true;
  }
  form.addEventListener('input', event => {
    const edit=edits.get(event.target); if (!edit) return;
    edit.dirty=!event.target.validity.valid || Number(event.target.value)!==edit.base;
    status.textContent='Alterações pendentes. Atualize ou descarte antes de trocar a seleção.'; sync();
  });
  discard.addEventListener('click', () => {
    if (!operatorConnected()) { status.textContent='Reconecte à mesa antes de recarregar.'; return; }
    load(); status.textContent='Valores atuais da mesa recarregados.';
  });
  load(); return {load, sync, busy, apply};
}

function installMoveNumbers(widget, card, index) {
  const box = document.createElement('form'); box.className = 'move-numbers';
  box.setAttribute('aria-label', `Posição MOVE ${index + 1}`);
  const fields = {};
  for (const [name,label] of [['pan','Pan (%)'],['tilt','Tilt (%)']]) {
    const wrapper=document.createElement('label');wrapper.textContent=label;
    const input=document.createElement('input');Object.assign(input,{type:'number',min:'0',max:'100',step:'0.1',required:true,name});input.setAttribute('aria-label',label);
    fields[name]=input;wrapper.appendChild(input);box.appendChild(wrapper);
  }
  const button=document.createElement('button');button.type='submit';button.textContent='APLICAR POSIÇÃO';box.appendChild(button);
  const status=document.createElement('p');status.className='move-number-status';status.setAttribute('role','status');box.appendChild(status);
  const native=state.widgets[widget.id];
  if(native?.setHandle&&!native.positionTracked){const original=native.setHandle;native.setHandle=function(x,y){native.data.position={x,y};original(x,y);};native.positionTracked=true;}
  // Barras de limites permanecem ocultas; a posição pode ser digitada em porcentagem.
  native?.el.querySelectorAll('.xypad-range-top,.xypad-range-left').forEach(el=>{el.hidden=true;});
  let dirty=false;box.addEventListener('input',()=>{dirty=true;});
  let lastOutput;
  let homeWasRunning = false;
  const feedbackIds = [701 + index * 3, 702 + index * 3];
  function refresh() {
    const homeRunning = [284 + index * 4, 297].some(id => Number(state.widgets[id]?.data.state) === 255);
    const homeCompleted = homeWasRunning && !homeRunning;
    homeWasRunning = homeRunning;
    const output = feedbackIds.map(id => state.widgets[id]?.data.value);
    let pos = native?.data.position || {x:127.5,y:127.5};
    // O pad salvo no projeto pode divergir da posição publicada já na
    // abertura. Cada fader envia os dois eixos, então sincronize o par antes
    // do primeiro toque. Depois, aguarde uma nova leitura ou a centralização.
    const first = !lastOutput;
    if (output.every(Number.isFinite) && (first || homeCompleted || output.some((value, axis) => value !== lastOutput[axis]))) {
      lastOutput = output;
      const applied = output.map(value => value === 128 ? 127.5 : value);
      if (first || homeCompleted || Math.abs(applied[0] - pos.x) > 1 || Math.abs(applied[1] - pos.y) > 1) {
        native?.setHandle(...applied);
        pos = {x:applied[0],y:applied[1]};
      }
    }
    if (dirty || box.contains(document.activeElement)) return;
    const pan = (pos.x * 100 / 255).toFixed(1);
    const tilt = (pos.y * 100 / 255).toFixed(1);
    if (fields.pan.value !== pan) fields.pan.value = pan;
    if (fields.tilt.value !== tilt) fields.tilt.value = tilt;
  }
  box.addEventListener('submit',event=>{event.preventDefault();if(!operatorConnected()||vcRoot.inert){status.textContent='Sem conexão com a mesa.';return;}
    const p=Number(fields.pan.value),t=Number(fields.tilt.value);if(!box.reportValidity()||![p,t].every(v=>Number.isFinite(v)&&v>=0&&v<=100)){status.textContent='Use posições de 0 a 100%.';return;}
    sendWidgetCommand(widget.id,'XYPAD',(p*2.55).toFixed(3),(t*2.55).toFixed(3));status.textContent='Posição enviada.';dirty=false;
  });
  card.appendChild(box);
  return refresh;
}

function installMoveSceneEditor(frame, panel) {
  const content=panel.querySelector(':scope > .vc-frame-content');
  panel.querySelector(':scope > .vc-frame-header')?.remove();
  const nativeEditor=frame.children.find(w=>w.id===720);
  if(nativeEditor)operatorEl(nativeEditor)?.remove();
  const tabs=document.createElement('div');tabs.className='operator-move-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Ajustes dos MOVEs');
  const effects=document.createElement('div');effects.className='operator-move-effects';
  [...frame.children.filter(w=>w.type==='Slider')].sort((a,b)=>a.id-b.id).forEach(w=>effects.appendChild(operatorEl(w)));
  const form=document.createElement('form');form.className='move-scene-editor';
  const selectLabel=document.createElement('label');selectLabel.textContent='Cena para editar';
  const select=document.createElement('select');select.setAttribute('aria-label','Cena para editar');moveSceneNames.forEach((name,i)=>select.add(new Option(name,String(i))));selectLabel.appendChild(select);form.appendChild(selectLabel);
  const grid=document.createElement('div');grid.className='move-scene-fields';const inputs=[];
  for(let move=0;move<4;move++){
    const card=document.createElement('fieldset');const legend=document.createElement('legend');legend.textContent=`MOVE ${move+1}`;card.appendChild(legend);
    for(let axis=0;axis<2;axis++){const label=document.createElement('label');label.textContent=['Pan (%)','Tilt (%)'][axis];const input=document.createElement('input');Object.assign(input,{type:'number',min:'0',max:'100',step:'1',required:true});input.setAttribute('aria-label',`MOVE ${move+1} ${['Pan','Tilt'][axis]} (%)`);inputs.push(input);label.appendChild(input);card.appendChild(label);}grid.appendChild(card);
  }form.appendChild(grid);
  const save=document.createElement('button');save.type='submit';save.textContent='ATUALIZAR POSIÇÕES';form.appendChild(save);
  const status=document.createElement('p');status.setAttribute('role','status');status.textContent='A referência das dez cenas foi validada pelo operador. Confira novos ajustes no local e use Salvar no QLC+. Editar não move os aparelhos.';form.appendChild(status);
  let selected=0;
  function bind(){inputs.forEach((input,i)=>input.dataset.widgetId=String(800+selected*8+i));}
  bind(); const shared=installSharedEditor(form,inputs,status);
  function refresh(){if(!form.hidden)shared.sync();}
  select.addEventListener('change',()=>{
    if(shared.busy()){select.value=String(selected);status.textContent='Atualize ou descarte as alterações antes de trocar de cena.';return;}
    selected=Number(select.value);bind();shared.load();
  });
  form.addEventListener('submit',e=>{e.preventDefault();shared.apply();});
  const panes=[effects,form];
  const buttons=['EFEITOS','EDITAR POSIÇÕES'].map((title,index)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.setAttribute('role','tab');b.addEventListener('click',()=>show(index));tabs.appendChild(b);return b;});
  function show(index){panes.forEach((pane,i)=>{pane.hidden=i!==index;});buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));});if(index===1)refresh();}
  content.append(tabs,...panes);show(0);
  return refresh;
}
