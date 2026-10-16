/* Posições percentuais dos pads e memórias gravadas no próprio QXW. */
const moveSceneNames = ['MINISTRO','IGREJA','MUSICOS','PULPITO','CENTRO DO ALTAR','LATERAIS','TETO','FUNDO DA IGREJA'];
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
  // As barras turquesa são substituídas pelos campos de limites em graus.
  native?.el.querySelectorAll('.xypad-range-top,.xypad-range-left').forEach(el=>{el.hidden=true;});
  let dirty=false;box.addEventListener('input',()=>{dirty=true;});
  function refresh(){if(dirty||box.contains(document.activeElement))return;const pos=state.widgets[widget.id]?.data.position||{x:127,y:128};fields.pan.value=(pos.x*100/255).toFixed(1);fields.tilt.value=(pos.y*100/255).toFixed(1);}
  box.addEventListener('submit',event=>{event.preventDefault();if(!operatorConnected()||vcRoot.inert){status.textContent='Sem conexão com a mesa.';return;}
    const p=Number(fields.pan.value),t=Number(fields.tilt.value);if(!box.reportValidity()||![p,t].every(v=>Number.isFinite(v)&&v>=0&&v<=100)){status.textContent='Use posições de 0 a 100%.';return;}
    sendWidgetCommand(widget.id,'XYPAD',(p*2.55).toFixed(3),(t*2.55).toFixed(3));status.textContent='Posição enviada.';dirty=false;
  });
  card.appendChild(box);refresh();const timer=setInterval(()=>{if(!box.isConnected)clearInterval(timer);else refresh();},250);
}

function installMoveSceneEditor(frame, panel) {
  const content=panel.querySelector(':scope > .vc-frame-content');
  panel.querySelector(':scope > .vc-frame-header')?.remove();
  const editor=frame.children.find(w=>w.id===720);if(editor)operatorEl(editor)?.remove();
  const tabs=document.createElement('div');tabs.className='operator-move-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Ajustes dos MOVEs');
  const effects=document.createElement('div');effects.className='operator-move-effects';
  [...frame.children.filter(w=>w.type==='Slider'),{id:503}].sort((a,b)=>a.id-b.id).forEach(w=>effects.appendChild(operatorEl(w)));
  const form=document.createElement('form');form.className='move-scene-editor';
  const sceneGrid=document.createElement('div');sceneGrid.className='operator-move-scene-buttons';
  frame.children.filter(w=>w.type==='Button'&&w.id>=900&&w.id<=907).sort((a,b)=>a.id-b.id).forEach(w=>{const el=operatorEl(w);el.style.display='';el.hidden=false;
    // A página CENAS do desktop pode estar oculta. Chama a mesma função,
    // sem trocar a área que o operador está usando na mesa.
    el.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();if(operatorConnected()&&!vcRoot.inert)state.socket.send(`QLC+API|setFunctionStatus|${w.functionId}|1`);},true);
    sceneGrid.appendChild(el);});
  const selectLabel=document.createElement('label');selectLabel.textContent='Cena para editar';
  const select=document.createElement('select');select.setAttribute('aria-label','Cena para editar');moveSceneNames.forEach((name,i)=>select.add(new Option(name,String(i))));selectLabel.appendChild(select);form.appendChild(selectLabel);
  const grid=document.createElement('div');grid.className='move-scene-fields';const inputs=[];
  for(let move=0;move<4;move++){
    const card=document.createElement('fieldset');const legend=document.createElement('legend');legend.textContent=`MOVE ${move+1}`;card.appendChild(legend);
    for(let axis=0;axis<2;axis++){const label=document.createElement('label');label.textContent=['Pan (%)','Tilt (%)'][axis];const input=document.createElement('input');Object.assign(input,{type:'number',min:'0',max:'100',step:'1',required:true});input.setAttribute('aria-label',`MOVE ${move+1} ${['Pan','Tilt'][axis]} (%)`);inputs.push(input);label.appendChild(input);card.appendChild(label);}grid.appendChild(card);
  }form.appendChild(grid);
  const save=document.createElement('button');save.type='submit';save.textContent='ATUALIZAR POSIÇÕES';form.appendChild(save);
  const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Depois de editar, use Salvar no QLC+ para gravar no arquivo. Alterar valores não move os aparelhos.';form.appendChild(status);
  let selected=0,dirty=false;
  function refresh(){if(dirty||form.contains(document.activeElement))return;inputs.forEach((input,i)=>{input.dataset.widgetId=String(800+selected*8+i);input.value=state.widgets[800+selected*8+i]?.data.value??[50,50][i%2];});}
  function apply(){if(!operatorConnected()||vcRoot.inert){status.textContent='Sem conexão com a mesa.';return false;}if(!form.reportValidity())return false;inputs.forEach((input,i)=>sendWidgetCommand(800+selected*8+i,String(Number(input.value))));dirty=false;status.textContent='Valores atualizados no projeto aberto. Use Salvar no QLC+ para manter após fechar.';return true;}
  form.addEventListener('input',e=>{if(e.target!==select){dirty=true;status.textContent='Alterações pendentes: toque ATUALIZAR POSIÇÕES.';}});
  select.addEventListener('change',()=>{if(dirty&&!apply()){select.value=String(selected);return;}selected=Number(select.value);inputs.forEach((input,i)=>{input.dataset.widgetId=String(800+selected*8+i);input.value=state.widgets[800+selected*8+i]?.data.value??[50,50][i%2];});});
  form.addEventListener('submit',e=>{e.preventDefault();apply();});
  const panes=[effects,form,sceneGrid];
  const buttons=['EFEITOS','EDITAR POSIÇÕES','CENAS'].map((title,index)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.setAttribute('role','tab');b.addEventListener('click',()=>show(index));tabs.appendChild(b);return b;});
  function show(index){panes.forEach((pane,i)=>{pane.hidden=i!==index;});buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));});}
  content.append(tabs,...panes);show(0);refresh();const timer=setInterval(()=>{if(!form.isConnected)clearInterval(timer);else refresh();},250);
}

// Graus informados pelo operador. Pan: CH1=127 é zero, extremos -180/+180.
// Tilt: CH3=127 é zero, CH3=30 é aproximadamente -100 graus.
function installMoveDegreeLimits(card, move) {
  const form=document.createElement('form');form.className='move-degree-limits';
  const title=document.createElement('h3');title.textContent='Limites em graus';form.appendChild(title);
  const fields=[];
  for(const [i,label] of ['Pan mínimo (°)','Pan máximo (°)','Tilt mínimo (°)','Tilt máximo (°)'].entries()) {
    const wrap=document.createElement('label');wrap.textContent=label;
    const input=document.createElement('input');Object.assign(input,{type:'number',required:true,step:'1',min:i<2?'-180':'-100',max:i<2?'180':'0'});input.setAttribute('aria-label',`MOVE ${move+1} ${label}`);wrap.appendChild(input);form.appendChild(wrap);fields.push(input);
  }
  const apply=document.createElement('button');apply.type='submit';apply.textContent='APLICAR LIMITES';form.appendChild(apply);
  const message=document.createElement('p');message.setAttribute('role','status');message.textContent='Aplicar pode reposicionar o MOVE para dentro dos limites. Salve no QLC+ para manter.';form.appendChild(message);
  let dirty=false;
  function refresh(){if(dirty||form.contains(document.activeElement))return;fields.forEach((f,i)=>{const id=2004+move*8+i*2;f.value=Number(state.widgets[id]?.data.value??0)+256*Number(state.widgets[id+1]?.data.value??0)-180;});}
  form.addEventListener('input',()=>{dirty=true;});
  form.addEventListener('submit',event=>{event.preventDefault();if(!operatorConnected()||vcRoot.inert)return;if(!form.reportValidity())return;const v=fields.map(f=>Number(f.value));if(v[0]>=v[1]||v[2]>=v[3]){message.textContent='Cada mínimo deve ser menor que o máximo.';return;}
    const socket=state.socket;sendWidgetCommand(2036,'0');
    v.forEach((degree,i)=>{const value=degree+180,id=2004+move*8+i*2;sendWidgetCommand(id,String(value%256));sendWidgetCommand(id+1,String(Math.floor(value/256)));});
    apply.disabled=true;dirty=false;
    setTimeout(()=>{if(state.socket===socket&&operatorConnected()&&!vcRoot.inert)sendWidgetCommand(2036,'255');},100);
    setTimeout(()=>{if(state.socket===socket&&operatorConnected()&&!vcRoot.inert)sendWidgetCommand(2036,'0');apply.disabled=false;},350);
    message.textContent='Limites aplicados. Use Salvar no QLC+ para gravar no projeto.';
  });
  card.appendChild(form);refresh();const timer=setInterval(()=>{if(!form.isConnected)clearInterval(timer);else refresh();},300);
}
