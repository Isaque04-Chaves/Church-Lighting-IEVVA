// Transporte em memória exclusivo do HTML portátil. O painel usa a mesma
// fila de mensagens, leituras de estado e widgets da instalação WebAccess.
function mesaLocal(project, scripts, consoleData) {
  const {patch, scenes, chasers, banks, buttons, sliders, pads} = project;
  const channels = new Uint8Array(5 * 512);
  const manual = new Map(), layers = new Map(), running = new Map();
  const loopback = new Map(), adjustments = new Map(), controls = new Map(), groups = new Map();
  let blackout = false;
  const byte = value => Math.max(0, Math.min(255, Math.round(value)));
  const receive = data => handleSocketMessage({data});
  function register(map, key, value) {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(value);
  }
  for (const [id, fn] of Object.entries(buttons)) register(controls, fn, id);
  for (const [id, fader] of Object.entries(sliders)) {
    if (fader.input !== undefined) register(loopback, fader.input, id);
    if (fader.adjust) adjustments.set(fader.adjust[0], id);
    if (fader.master) register(groups, fader.master, fader);
  }

  function attribute(fn, index) {
    return banks[fn]?.[index] ?? (index === 0 ? 1 : 0);
  }
  function setAttribute(fn, index, value) {
    const id = adjustments.get(fn);
    const fader = sliders[id];
    // Os overrides do QLC+ referenciam o controle Adjust da função.
    if (index >= 128 && fader) index = fader.adjust[1];
    const bank = banks[fn] ??= [];
    if (value === bank[index]) return;
    bank[index] = value;
    if (fader && fader.adjust[1] === index) {
      const next = index ? value : fader.min + Math.round((fader.max - fader.min) * value);
      if (fader.value !== next) changeSlider(id, next, true);
    }
  }

  function applyLevel(slider) {
    const scale = slider.master ? sliders[slider.master].value / sliders[slider.master].max : 1;
    for (const [fixture, offset] of slider.channels || []) {
      channels[patch[fixture] + offset] = byte(slider.value * scale);
    }
  }
  function changeSlider(id, value, fromEngine = false, initial = false) {
    const slider = sliders[id];
    slider.value = Math.max(slider.min, Math.min(slider.max, Math.round(value)));
    if (slider.adjust && !fromEngine) {
      const [fn, index] = slider.adjust;
      setAttribute(fn, index, index ? slider.value : (slider.value - slider.min) / (slider.max - slider.min));
      if (!initial && !index && !running.has(fn)) start(fn);
    }
    applyLevel(slider);
    if (!initial) {
      for (const member of groups.get(+id) || []) applyLevel(member);
      receive(id + '|SLIDER|' + slider.value);
    }
  }

  function movePad(id, x, y) {
    const [fixture] = pads[id];
    for (const [axis, position] of [x, y].entries()) {
      const addr = patch[fixture] + axis * 2;
      const fine = Math.round(Math.max(0, Math.min(255, position)) * 256);
      channels[addr] = fine >> 8;
      channels[addr + 1] = fine & 255;
    }
    receive([id, 'XYPAD', x, y].join('|'));
  }
  function setFixture(fixture, offset, value, fade = 0) {
    const address = patch[fixture] + offset;
    const next = byte(value);
    if (fade) {
      // O roteador também comanda fades de dimmer fora das cenas.
      layers.set(address, {released:true, duration:fade, end:performance.now() + fade,
        from:read(address), to:next});
    } else if (address >= 2048 && layers.has(address)) {
      layers.delete(address);
    }
    channels[address] = next;
    // Somente U3 retorna sinais aos faders e aos quatro pads da console.
    if (address < 1024 || address >= 1536) return;
    const input = address - 1024;
    for (const id of loopback.get(input) || []) {
      const fader = sliders[id];
      const value = fader.min + Math.floor(next * (fader.max - fader.min) / 255);
      if (value !== fader.value || !fader.received) {
        fader.received = true;
        changeSlider(id, value);
      }
    }
    if (fixture === 38 && offset < 16) {
      for (const [id, [, base]] of Object.entries(pads)) {
        if (input < base || input >= base + 4) continue;
        const axis = i => channels[1024+i] + channels[1025+i] / 256;
        movePad(id, axis(base), axis(base + 2));
      }
    }
  }

  // As cenas do QXW compartilham o espelho U5. Os fades são amostrados
  // durante a leitura, sem relógios separados para os canais.
  function sample(layer, now) {
    if (now >= layer.end) return layer.to;
    return layer.to + (layer.from - layer.to) * (layer.end - now) / layer.duration;
  }
  function read(address) {
    if (manual.has(address)) return manual.get(address);
    const layer = layers.get(address);
    if (!layer) return channels[address];
    const now = performance.now();
    if (layer.released && now >= layer.end) {
      layers.delete(address);
      return channels[address];
    }
    return byte(sample(layer, now) * attribute(layer.owner, 0));
  }
  function scene(owner, id, fade, release = false) {
    const values = scenes[id][2];
    const now = performance.now();
    for (let i = 0; i < values.length; i += 2) {
      const address = values[i];
      const old = layers.get(address);
      if (release && old?.owner !== owner) continue;
      if (release && !fade) {
        layers.delete(address);
        continue;
      }
      layers.set(address, {owner, released:release, duration:fade, end:now + fade,
        from:old ? sample(old, now) : channels[address], to:release ? channels[address] : values[i+1]});
    }
  }
  function* chase(job, [loop, steps]) {
    do {
      for (const [id, fade, hold, out] of steps) {
        job.step = id;
        scene(job.id, id, fade);
        yield fade + hold;
        scene(job.id, id, out, true);
        if (out) yield out;
      }
    } while (loop);
  }

  function status(id, active) {
    receive('FUNCTION|' + id + (active ? '|Running' : '|Stopped'));
    for (const key of controls.get(id) || []) receive(key + '|BUTTON|' + (active ? 255 : 0));
  }
  function stop(id) {
    const job = running.get(id);
    if (!job) return;
    running.delete(id);
    clearTimeout(job.timer);
    if (job.stopChildren) for (const child of job.children.values()) {
      if (running.get(child.id) === child) stop(child.id);
    }
    if (scenes[id]) scene(id, id, scenes[id][1], true);
    if (job.step !== undefined) scene(id, job.step, 0, true);
    status(id, false);
  }

  // Mesmo motor, roteador, sinais de seleção, memória e TAP do projeto.
  // Apenas as esperas são cooperativas. Cada execução possui um só timer.
  const engine = {
    getFunctionAttribute:attribute, setFunctionAttribute:setAttribute, setFixture,
    getChannelValue:(universe, channel) => read(universe * 512 + channel),
    setBlackout:value => {blackout = value;},
    isFunctionRunning:id => running.has(id),
    stopFunction:stop, stopList:ids => ids.forEach(stop)
  };
  function resume(job) {
    if (document.hidden || running.get(job.id) !== job) return;
    const step = job.iterator.next(true);
    if (running.get(job.id) !== job) return;
    if (step.done) stop(job.id);
    else job.timer = setTimeout(resume, Math.max(1, step.value), job);
  }
  function start(id) {
    if (running.has(id)) return;
    const job = {id, stopChildren:true, children:new Map()};
    running.set(id, job);
    status(id, true);
    if (scenes[id]) {
      scene(id, id, scenes[id][0]);
      return;
    }
    if (chasers[id]) job.iterator = chase(job, chasers[id]);
    else {
      const api = Object.create(engine);
      api.stopOnExit = value => {job.stopChildren = value;};
      api.startFunction = fn => {
        if (running.has(fn)) return;
        start(fn);
        if (job.stopChildren && running.has(fn)) job.children.set(fn, running.get(fn));
      };
      job.iterator = scripts[id](api);
    }
    resume(job);
  }

  // O WebAccess numera os canais a partir de 1, o QXW a partir de 0.
  const components = new Map();
  for (const id of [0,1,2,3,4,5,6,7,8,9,24,25,26,27,28,29,16,17,18,19]) {
    ['FF0000','00FF00','0000FF','FFFFFF'].forEach((hex, i) => {
      components.set(patch[id + 500] + 1 + i, '0.#' + hex);
    });
  }
  function monitor(universe, first, count) {
    const items = ['QLC+API','getChannelsValues'];
    for (let i = first; i < first + count; i++) {
      const address = (universe - 1) * 512 + i - 1;
      items.push(i, blackout && universe === 1 ? 0 : read(address),
        components.get(address) || '0', manual.has(address) ? 1 : 0);
    }
    receive(items.join('|'));
  }
  function dispatch(message) {
    const [id, action, a, b, c] = message.split('|');
    if (id === 'QLC+API') {
      if (action === 'setFunctionStatus') (+b ? start : stop)(+a);
      else if (action === 'getChannelsValues') monitor(+a, +b, +c);
      else if (action === 'sdResetChannel') manual.delete(+a - 1);
      else if (action === 'getFunctionStatus') receive(message + (running.has(+a) ? '|Running' : '|Stopped'));
      else throw Error('Comando local desconhecido: ' + action);
    } else if (id === 'CH') manual.set(+action - 1, byte(+a));
    else if (pads[id] && action === 'XYPAD') movePad(id, +a, +b);
    else if (sliders[id]) changeSlider(id, +action);
    else if (buttons[id] !== undefined) (+action ? start : stop)(buttons[id]);
    else throw Error('Controle local desconhecido: ' + id);
  }

  // O listener de load do WebAccess consulta connect somente após a montagem.
  // Não instanciar WebSocket, fazer polling remoto ou tentar reconectar.
  operatorConnected = () => state.projectLoaded === true;
  checkOperatorLink = function () {};
  connect = function () {
    state.socket = {readyState:1, send:message => queueMicrotask(() => dispatch(message))};
    state.projectLoaded = true;
    renderVC(consoleData);
    if (!operatorCompatible) return;
    setStatus(true);
    wsStatus.textContent = 'Offline';
    wsStatus.title = 'Offline · treino neste aparelho, sem saída DMX';
    wsStatus.setAttribute('aria-label', wsStatus.title);
    for (const [id, fader] of Object.entries(sliders)) changeSlider(id, fader.value, false, true);
    start(project.autostart);
    document.addEventListener('visibilitychange', () => {
      for (const job of [...running.values()]) {
        if (!job.iterator) continue;
        clearTimeout(job.timer);
        if (!document.hidden) resume(job);
      }
    });
  };
}
