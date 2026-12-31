/* Estado compartilhado do operador. O mapeamento do projeto e a interpretação
 * das respostas não dependem do DOM, do transporte nem das animações. */
let operatorCompatible = false;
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
const initialResonance = {code: 0, progress: 0, paused: false, palette: 0, speed: 100, bpm: 0, taps: 0, pending: null};
const resonanceStatus = {...initialResonance};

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

/* Seleções compartilhadas pelos monitores; ações momentâneas apenas confirmam o comando. */
const operatorSelectionGroups = [{"name":"culto","buttons":[{"widget":9,"function":192,"label":"RECEPCAO","value":1},{"widget":12,"function":193,"label":"LOUVOR","value":2},{"widget":15,"function":194,"label":"PREGACAO","value":3},{"widget":18,"function":195,"label":"ORACAO","value":4},{"widget":21,"function":196,"label":"AVISOS","value":5},{"widget":24,"function":197,"label":"ENCERRAMENTO","value":6},{"widget":27,"function":198,"label":"LUZ BRANCA","value":7},{"widget":30,"function":199,"label":"APAGAR CULTO","value":8}]},{"name":"cor-par","buttons":[{"widget":58,"function":200,"label":"BRANCO","value":1},{"widget":59,"function":201,"label":"AMBAR","value":2},{"widget":60,"function":202,"label":"AZUL","value":3},{"widget":61,"function":203,"label":"ROXO","value":4},{"widget":62,"function":204,"label":"VERMELHO","value":5},{"widget":63,"function":205,"label":"VERDE","value":6},{"widget":64,"function":206,"label":"ROSA","value":7},{"widget":65,"function":207,"label":"APAGAR","value":8}]},{"name":"temperatura-cob","buttons":[{"widget":218,"function":208,"label":"QUENTE","value":1},{"widget":219,"function":209,"label":"NEUTRO","value":2},{"widget":220,"function":210,"label":"FRIO","value":3},{"widget":221,"function":211,"label":"APAGAR","value":4}]},{"name":"cor-estrobo","buttons":[{"widget":238,"function":212,"label":"BRANCO","value":1},{"widget":239,"function":213,"label":"AZUL","value":2},{"widget":240,"function":214,"label":"ROXO","value":3},{"widget":241,"function":215,"label":"APAGAR","value":4},{"widget":524,"function":808,"label":"VERMELHO","value":5},{"widget":525,"function":813,"label":"VERDE","value":6},{"widget":526,"function":818,"label":"ROSA","value":7},{"widget":527,"function":823,"label":"CIANO","value":8},{"widget":528,"function":828,"label":"TURQUESA","value":9},{"widget":529,"function":833,"label":"LAVANDA","value":10},{"widget":530,"function":838,"label":"AMARELO","value":11},{"widget":531,"function":843,"label":"AMBAR","value":12}]},{"name":"ritmo-geral","buttons":[{"widget":33,"function":335,"label":"PISCA LENTO","value":1},{"widget":34,"function":337,"label":"PISCA RAPIDO","value":2},{"widget":35,"function":346,"label":"PULSO SUAVE","value":3},{"widget":36,"function":350,"label":"ALTERNADO","value":4},{"widget":37,"function":352,"label":"DUPLO FLASH","value":5},{"widget":38,"function":376,"label":"VARREDURA","value":6},{"widget":464,"function":617,"label":"CAUDA","value":7},{"widget":512,"function":377,"label":"LUZ CONTINUA","value":8}]},{"name":"ritmo-par","buttons":[{"widget":50,"function":221,"label":"PISCA LENTO","value":1},{"widget":51,"function":223,"label":"PISCA RAPIDO","value":2},{"widget":52,"function":232,"label":"PULSO SUAVE","value":3},{"widget":53,"function":236,"label":"ALTERNADO","value":4},{"widget":54,"function":238,"label":"DUPLO FLASH","value":5},{"widget":55,"function":250,"label":"VARREDURA","value":6},{"widget":465,"function":565,"label":"CAUDA","value":7}]},{"name":"ritmo-cob","buttons":[{"widget":230,"function":254,"label":"PISCA LENTO","value":1},{"widget":231,"function":256,"label":"PISCA RAPIDO","value":2},{"widget":232,"function":265,"label":"PULSO SUAVE","value":3},{"widget":233,"function":269,"label":"ALTERNADO","value":4},{"widget":234,"function":271,"label":"DUPLO FLASH","value":5},{"widget":235,"function":277,"label":"VARREDURA","value":6},{"widget":466,"function":571,"label":"CAUDA","value":7},{"widget":513,"function":377,"label":"LUZ CONTINUA","value":8}]},{"name":"ritmo-estrobo","buttons":[{"widget":250,"function":281,"label":"PISCA LENTO","value":1},{"widget":251,"function":283,"label":"PISCA RAPIDO","value":2},{"widget":252,"function":292,"label":"PULSO SUAVE","value":3},{"widget":253,"function":296,"label":"ALTERNADO","value":4},{"widget":254,"function":298,"label":"DUPLO FLASH","value":5},{"widget":255,"function":304,"label":"VARREDURA","value":6},{"widget":467,"function":577,"label":"CAUDA","value":7},{"widget":514,"function":377,"label":"LUZ CONTINUA","value":8}]},{"name":"borda-par","buttons":[{"widget":477,"function":627,"label":"BORDA OFF","value":1},{"widget":478,"function":628,"label":"BORDA 1","value":2},{"widget":479,"function":629,"label":"BORDA 2","value":3},{"widget":480,"function":630,"label":"BORDA 3","value":4},{"widget":481,"function":631,"label":"BORDA 4","value":5},{"widget":482,"function":632,"label":"BORDA 5","value":6}]}];
const operatorGroupByWidget=new Map(operatorSelectionGroups.flatMap((g,index)=>g.buttons.map(b=>[b.widget,{group:index,value:b.value}])));
let operatorOutputAt=0,operatorObservedFocus=null;
const operatorMoveState=new Map(),operatorSelectedGroups=new Map(),operatorPulseUntil=new Map();
let feedbackFunctions=new Set();
let feedbackDirty=true, feedbackFresh=false;
function operatorStatusMessage(source,command,raw,button) {
  if(source==='FUNCTION' && raw==='Running' && feedbackFunctions.has(Number(command))){
    const fn=Number(command);
    if (!operatorPulseUntil.has(fn)) feedbackDirty=true;
    operatorPulseUntil.set(fn,Date.now()+900);
  }
  if(command==='BUTTON'){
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
  return true;
}

function isDance(id) { return id >= 2720 && id <= 2723; }

const motionModes = {2121:[2],2123:[3],2124:[4],2125:[6,7],2725:[9],2726:[10]};
function operatorSelection(data, fresh, syncActive) {
  const {id, functionId} = data;
  const group = operatorGroupByWidget.get(id);
  if (group) return fresh && operatorSelectedGroups.get(group.group) === group.value;
  if (id >= 900 && id <= 910) return fresh && operatorObservedFocus === (id === 910 ? 12 : id-899);
  if ((id >= 2160 && id <= 2163) || (id >= 2170 && id <= 2173)) {
    return fresh && operatorMoveState.get(2) === (id >= 2170 ? id-2170+4 : id-2160);
  }
  if (motionModes[id]) return fresh && motionModes[id].includes(operatorMoveState.get(3));
  if (id === 258 || id === 259) {
    const level = operatorMoveState.get(5);
    return fresh && (id === 259 ? level === 0 : level > 0 && level <= 100);
  }
  if (id === 522) return fresh && !syncActive;
  if (id === 2700) return resonanceStatus.bpm > 0;
  if (id >= 2680 && id <= 2684) return !resonanceStatus.bpm && resonanceStatus.speed === resonanceSpeeds[id-2680];
  if (resonanceCodes.has(id)) return resonanceCodes.get(id) === resonanceTarget(resonanceStatus.code);
  const active = [2,255].includes(Number(data.state));
  if (isDance(id) || id === 911 || [517,518,519].includes(id) || Number(data.actionType) === 2) return active;
  return active || operatorPulseUntil.has(functionId);
}

function updateFeedback(now, connected) {
  const fresh = connected && operatorCompatible && now - operatorOutputAt <= 3500;
  for (const [fn, until] of operatorPulseUntil) {
    if (until <= now) {
      operatorPulseUntil.delete(fn);
      feedbackDirty = true;
    }
  }
  if (!feedbackDirty && fresh === feedbackFresh) return false;
  feedbackDirty = false;
  feedbackFresh = fresh;
  return true;
}

// Os atributos do EFX 1100 não vêm em /vc.json. A mesa anuncia os
// comandos como FUNCTION em todos os clientes, inclusive em outras abas.
const expressionSetting={base:1101, index:20};
const transitionSetting={base:1126, index:0};
const performanceSettings=[expressionSetting,transitionSetting];
function performanceFor(fn) {
  if (fn >= 1101 && fn <= 1121) return expressionSetting;
  if (fn >= 1126 && fn <= 1130) return transitionSetting;
  return null;
}

function receivePerformance(setting,index) {
  if (setting.known && setting.index === index && setting.pending == null) return false;
  setting.index = index;
  setting.known = true;
  if (index === setting.pending) setting.pending = null;
  setting.dirty = true;
  return true;
}

function requestPerformance(setting,index) {
  setting.pending = index;
  setting.until = performance.now()+1200;
  setting.dirty = true;
}

function resetOperatorState() {
  operatorCompatible = false;
  operatorOutputAt = 0;
  operatorObservedFocus = null;
  operatorMoveState.clear();
  operatorSelectedGroups.clear();
  operatorPulseUntil.clear();
  feedbackDirty = true;
  for (const setting of performanceSettings) {
    setting.pending = null;
    setting.known = setting.dirty = false;
  }
  Object.assign(resonanceStatus, initialResonance);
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
  resonanceStatus.bpm = Number(monitor?.value) || 0;
}

function resonanceTarget(code) {
  return code > resonanceStopCode ? code - resonanceStopCode : code;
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
function receiveResonance(id, value) {
  const property = resonanceProperty(id);
  if (property === undefined) return;
  const next = resonanceValue(property, value);
  if (resonanceStatus[property] === next) return;
  resonanceStatus[property] = next;
  return property;
}
