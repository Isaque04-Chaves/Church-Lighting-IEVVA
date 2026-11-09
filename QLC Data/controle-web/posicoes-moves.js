/* Posições percentuais dos pads e memórias gravadas no próprio QXW. */
const moveSceneNames = ['MINISTRO','IGREJA','MUSICOS','PULPITO','LATERAIS CRUZADAS','LATERAIS','TETO','FRENTE DO ALTAR','CENTRALIZAR OS QUATRO','FUNDO DA IGREJA'];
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
  function refresh(){if(dirty||!operatorConnected()||!box.getClientRects().length||box.contains(document.activeElement))return;const pos=state.widgets[widget.id]?.data.position||{x:127,y:127};fields.pan.value=(pos.x*100/255).toFixed(1);fields.tilt.value=(pos.y*100/255).toFixed(1);}
  box.addEventListener('submit',event=>{event.preventDefault();if(!operatorConnected()||vcRoot.inert){status.textContent='Sem conexão com a mesa.';return;}
    const p=Number(fields.pan.value),t=Number(fields.tilt.value);if(!box.reportValidity()||![p,t].every(v=>Number.isFinite(v)&&v>=0&&v<=100)){status.textContent='Use posições de 0 a 100%.';return;}
    sendWidgetCommand(widget.id,'XYPAD',(p*2.55).toFixed(3),(t*2.55).toFixed(3));status.textContent='Posição enviada.';dirty=false;
  });
  card.appendChild(box);refresh();const timer=setInterval(()=>{if(!box.isConnected)clearInterval(timer);else refresh();},250);
}

function installMoveSceneEditor(frame, panel) {
  const content=panel.querySelector(':scope > .vc-frame-content');
  panel.querySelector(':scope > .vc-frame-header')?.remove();
  for(const id of [720,2350]){const editor=frame.children.find(w=>w.id===id);if(editor)operatorEl(editor)?.remove();}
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
  let selected=0,dirty=false;
  function refresh(){if(dirty||!operatorConnected()||!form.getClientRects().length||form.contains(document.activeElement))return;inputs.forEach((input,i)=>{input.dataset.widgetId=String(800+selected*8+i);const value=String(state.widgets[800+selected*8+i]?.data.value??[50,50][i%2]);if(input.value!==value)input.value=value;});}
  function apply(){if(!operatorConnected()||vcRoot.inert){status.textContent='Sem conexão com a mesa.';return false;}if(!form.reportValidity())return false;inputs.forEach((input,i)=>sendWidgetCommand(800+selected*8+i,String(Number(input.value))));dirty=false;status.textContent='Valores atualizados no projeto aberto. Use Salvar no QLC+ para manter após fechar.';return true;}
  form.addEventListener('input',e=>{if(e.target!==select){dirty=true;status.textContent='Alterações pendentes: toque ATUALIZAR POSIÇÕES.';}});
  select.addEventListener('change',()=>{if(dirty&&!apply()){select.value=String(selected);return;}selected=Number(select.value);inputs.forEach((input,i)=>{input.dataset.widgetId=String(800+selected*8+i);const value=String(state.widgets[800+selected*8+i]?.data.value??[50,50][i%2]);if(input.value!==value)input.value=value;});});
  form.addEventListener('submit',e=>{e.preventDefault();apply();});
  const marking=installMarkingEditor(frame);
  const panes=[effects,form,marking];
  const buttons=['EFEITOS','EDITAR POSIÇÕES','MARCAÇÃO'].map((title,index)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.setAttribute('role','tab');b.addEventListener('click',()=>show(index));tabs.appendChild(b);return b;});
  function show(index){panes.forEach((pane,i)=>{pane.hidden=i!==index;});buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));});if(index===1)refresh();}
  content.append(tabs,...panes);show(0);refresh();const timer=setInterval(()=>{if(!form.isConnected)clearInterval(timer);else refresh();},250);
}


/* Memórias A/B independentes, gravadas no QXW; editar não movimenta. */
function installMarkingEditor() {
 const form=document.createElement('form');form.className='move-scene-editor';
 const help=document.createElement('p');help.textContent='Calibre A (início) e B (final) para cada MOVE. Depois libere a marcação e salve no QLC+. A edição não move os aparelhos.';form.appendChild(help);
 const label=document.createElement('label');label.textContent='Posição para editar';
 const select=document.createElement('select');select.setAttribute('aria-label','Posição da marcação');select.add(new Option('A · Início do corredor','0'));select.add(new Option('B · Final do corredor','1'));label.appendChild(select);form.appendChild(label);
 const grid=document.createElement('div');grid.className='move-scene-fields';const positions=[];
 for(let m=0;m<4;m++){
  const card=document.createElement('fieldset');const legend=document.createElement('legend');legend.textContent=`MOVE ${m+1}`;card.appendChild(legend);
  for(let axis=0;axis<2;axis++){
   const wrap=document.createElement('label');wrap.textContent=['Pan (%)','Tilt (%)'][axis];const input=document.createElement('input');Object.assign(input,{type:'number',min:'0',max:'100',step:'1',required:true});input.setAttribute('aria-label',`Marcação MOVE ${m+1} ${['Pan','Tilt'][axis]} (%)`);positions.push(input);wrap.appendChild(input);card.appendChild(wrap);
  }grid.appendChild(card);
 }form.appendChild(grid);
 const timings=document.createElement('div');timings.className='move-scene-fields';const settings=[];
 for(const [title,min,max,id]of [['Chegada a A (s)',1,10,2376],['Percurso A–B (s)',3,120,2377],['Sinal (décimos de segundo)',1,10,2378]]){
  const wrap=document.createElement('label');wrap.textContent=title;const input=document.createElement('input');Object.assign(input,{type:'number',min:String(min),max:String(max),step:'1',required:true});input.setAttribute('aria-label',title);input.dataset.widgetId=String(id);settings.push(input);wrap.appendChild(input);timings.appendChild(wrap);
 }
 const enabledLabel=document.createElement('label');enabledLabel.textContent='Posições validadas fisicamente';const enabled=document.createElement('select');enabled.setAttribute('aria-label','Liberar marcação');enabled.add(new Option('Não · execução bloqueada','0'));enabled.add(new Option('Sim · liberar execução','1'));enabled.dataset.widgetId='2379';settings.push(enabled);enabledLabel.appendChild(enabled);timings.appendChild(enabledLabel);form.appendChild(timings);
 const save=document.createElement('button');save.type='submit';save.textContent='ATUALIZAR MARCAÇÃO';form.appendChild(save);
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Depois de atualizar, use Salvar no QLC+ para gravar A, B e os tempos.';form.appendChild(status);
 let selected=0,dirty=false;
 function refresh(force=false){if(!force&&(dirty||!operatorConnected()||form.contains(document.activeElement)))return;positions.forEach((input,i)=>{const id=2360+selected*8+i;input.dataset.widgetId=String(id);input.value=String(state.widgets[id]?.data.value??[50,100][i%2]);});settings.forEach(input=>input.value=String(state.widgets[input.dataset.widgetId]?.data.value??0));}
 function apply(){if(!operatorConnected()||vcRoot.inert){status.textContent='Sem conexão com a mesa.';return false;}if(!form.reportValidity())return false;if(Number(settings[1].value)<=Number(settings[0].value)){status.textContent='O percurso A–B deve durar mais que a chegada a A.';return false;}for(const input of [...positions,...settings])sendWidgetCommand(Number(input.dataset.widgetId),String(Number(input.value)));dirty=false;status.textContent='Marcação atualizada. Use Salvar no QLC+ para manter após fechar.';return true;}
 form.addEventListener('input',event=>{if(event.target!==select)dirty=true;});form.addEventListener('submit',event=>{event.preventDefault();apply();});
 select.addEventListener('change',()=>{if(dirty&&!apply()){select.value=String(selected);return;}selected=Number(select.value);refresh(true);});
 refresh(true);const timer=setInterval(()=>{if(!form.isConnected)clearInterval(timer);else if(form.getClientRects().length)refresh();},350);return form;
}
