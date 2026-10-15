/* Entrada numérica em percentagem, ligada aos pads nativos do QLC+ 5.2.2. */
function installMoveNumbers(widget, card, index) {
  const box = document.createElement('form');
  box.className = 'move-numbers';
  box.setAttribute('aria-label', `Posição e limites MOVE ${index + 1}`);
  const fields = {};
  for (const [name, label] of [['pan','Pan (%)'],['tilt','Tilt (%)'],['panMin','Pan mínimo (%)'],['panMax','Pan máximo (%)'],['tiltMin','Tilt mínimo (%)'],['tiltMax','Tilt máximo (%)']]) {
    const wrapper = document.createElement('label'); wrapper.textContent = label;
    const input = document.createElement('input'); input.type = 'number'; input.min = '0'; input.max = '100'; input.step = '0.1'; input.required = true; input.setAttribute('aria-label', label);
    input.name = name; fields[name] = input; wrapper.appendChild(input); box.appendChild(wrapper);
  }
  const button = document.createElement('button'); button.type = 'submit'; button.textContent = 'APLICAR POSIÇÃO E LIMITES'; box.appendChild(button);
  const status = document.createElement('p'); status.className = 'move-number-status'; status.setAttribute('role','status'); box.appendChild(status);
  const nativeWidget = state.widgets[widget.id];
  if (nativeWidget?.setHandle && !nativeWidget.positionTracked) {
    const setHandle = nativeWidget.setHandle;
    nativeWidget.setHandle = function(x, y) {
      nativeWidget.data.position = { x, y };
      setHandle(x, y);
    };
    nativeWidget.positionTracked = true;
  }
  let dirty = false;
  box.addEventListener('input',()=>{ dirty = true; });
  function refresh() {
    if (dirty || box.contains(document.activeElement)) return;
    const data = state.widgets[widget.id]?.data || widget;
    const pos = data.position || {x:255,y:255};
    const h = data.horizontalRange || {min:0,max:255}, v = data.verticalRange || {min:0,max:255};
    for (const [name,value] of Object.entries({pan:pos.x,tilt:pos.y,panMin:h.min,panMax:h.max,tiltMin:v.min,tiltMax:v.max})) fields[name].value = (value * 100 / 255).toFixed(1);
  }
  box.addEventListener('submit',event=>{
    event.preventDefault();
    if (!operatorConnected() || vcRoot.inert) { status.textContent = 'Sem conexão com a mesa.'; return; }
    const values = Object.fromEntries(Object.entries(fields).map(([name,input])=>[name,input.value.trim()===''?NaN:Number(input.value)]));
    if (!Object.values(values).every(value=>Number.isFinite(value)&&value>=0&&value<=100) || values.panMin>values.panMax || values.tiltMin>values.tiltMax) { status.textContent='Use 0–100 e limites mínimo ≤ máximo.'; return; }
    const current = state.widgets[widget.id];
    current.data.horizontalRange = {min:values.panMin*2.55,max:values.panMax*2.55};
    current.data.verticalRange = {min:values.tiltMin*2.55,max:values.tiltMax*2.55};
    current.updateRangeWindow?.();
    values.pan=Math.max(values.panMin,Math.min(values.panMax,values.pan)); values.tilt=Math.max(values.tiltMin,Math.min(values.tiltMax,values.tilt));
    sendWidgetCommand(widget.id,'XYPAD_RANGE_H',(values.panMin*2.55).toFixed(3),(values.panMax*2.55).toFixed(3));
    sendWidgetCommand(widget.id,'XYPAD_RANGE_V',(values.tiltMin*2.55).toFixed(3),(values.tiltMax*2.55).toFixed(3));
    [values.panMin,values.panMax,values.tiltMin,values.tiltMax].forEach((value,i)=>sendWidgetCommand(600+index*4+i,String(Math.round(value*2.55))));
    sendWidgetCommand(widget.id,'XYPAD',(values.pan*2.55).toFixed(3),(values.tilt*2.55).toFixed(3));
    status.textContent='Posição e limites enviados.'; dirty=false;
    fields.pan.value=values.pan.toFixed(1); fields.tilt.value=values.tilt.toFixed(1);
  });
  card.appendChild(box); refresh();
  const timer=setInterval(()=>{ if (!box.isConnected) clearInterval(timer); else refresh(); },250);
}
