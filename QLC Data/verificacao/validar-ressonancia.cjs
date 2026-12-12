/* Requer Node 22+ e o QXW de ensaio já carregado no QLC+. */
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const [workspace, port = '9999', scope] = process.argv.slice(2);
assert(!scope || ['--trocas', '--controles'].includes(scope));
assert(workspace, 'Informe o caminho do QXW de teste');
execFileSync('python3', ['-c', `
from lxml import etree as E
import sys
r=E.parse(sys.argv[1]); n={'q':r.getroot().nsmap[None]}
links=r.xpath('//q:InputOutputMap//q:Output',namespaces=n)
assert all(x.get('Plugin')=='Loopback' for x in links), 'Teste exige cópia sem saída física'
`, workspace]);

const origin = `http://127.0.0.1:${port}`;
const socket = new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let pending;
socket.onmessage = ({data}) => {
  if (pending && String(data).startsWith('QLC+API|getChannelsValues|')) pending(String(data));
};
function channels() {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Sem resposta DMX')), 4000);
    pending = data => {
      pending = null;
      clearTimeout(timer);
      const raw = data.split('|').slice(2);
      const levels = [];
      for (let i = 0; i < raw.length; i += 4) levels[Number(raw[i])] = Number(raw[i + 1]);
      resolve(levels);
    };
    socket.send('QLC+API|getChannelsValues|1|1|376');
  });
}
async function snapshot() {
  const data = await (await fetch(origin + '/vc.json', {signal: AbortSignal.timeout(4000)})).json();
  const widgets = new Map();
  function visit(widget) {
    if (widget.id) widgets.set(widget.id, widget);
    for (const child of widget.children || []) visit(child);
  }
  data.pages.forEach(visit);
  return widgets;
}
async function until(check, label, timeout = 6500) {
  const deadline = Date.now() + timeout;
  do {
    const value = await check();
    if (value) return value;
    await wait(100);
  } while (Date.now() < deadline);
  throw new Error(label);
}
const call = id => socket.send(`QLC+API|setFunctionStatus|${id}|1`);
const functions = [961, 962, 974, 963, 964, 970, 971, 975, 972, 973];
const stopCode = functions.length + 1;
const indicators = [2670,2671,2678,2672,2673,2674,2675,2679,2676,2677];
const strobeAddresses = [283, 298, 313, 328];
const fullWhitePanel = (frame, address) =>
  frame.slice(address + 1, address + 4).every(value => value === 255);
const moveAddresses = [201, 221, 241, 261];
const dimmers = [...Array.from({length: 16}, (_, i) => i * 10 + 1), 206,226,246,266,
  ...strobeAddresses, 345,353,361,369];
const stock = [281, 282, 343, 344, 214, 234, 254, 274];
const stateIs = code => async () => (await snapshot()).get(2610)?.value === code;

const moveColors = [
  [20, 0, 0, 20], [0, 55, 55, 0], [20, 0, 0, 20], [110, 0, 0, 110], [0, 0, 0, 0],
  [55, 0, 0, 55], [0, 0, 0, 0], [110, 0, 0, 110], [0, 0, 0, 0], [0, 0, 0, 0]
];

function validateLight(frame, mode) {
  for (const [index, address] of moveAddresses.entries()) {
    assert.equal(frame[address + 6], 0, 'Shutter contínuo');
    const color = frame[address + 7];
    if (mode >= 0) {
      const colors = [moveColors[mode][index]];
      if (mode === 0) colors.push([0,55,55,0][index]);
      if (mode === 1) colors.push([110,0,0,110][index]);
      assert(colors.includes(color), 'Paleta do MOVE no estado ativo');
      assert([0,48].includes(frame[address + 8]), 'Gobo conhecido');
    }
    else assert([0, 20, 55, 110].includes(color), 'A roda usa somente posições conhecidas');
    assert([0, 128].includes(frame[address + 9]), 'Prisma é um canal discreto');
    if (frame[address + 9]) assert.equal(frame[address + 10], 127, 'Foco do prisma');
  }
  for (const address of strobeAddresses) {
    assert.equal(frame[address + 5], 0, 'Estrobo em luz contínua');
    if (frame[address + 4] > 0) assert(fullWhitePanel(frame, address), 'Branco de painel inteiro');
    if (mode >= 0) assert(frame[address] > 0, `Estrobo em ${address}, estado ${mode + 1}, dimmer ${frame[address]}`);
    if (mode >= 7) {
      const [low, high, white] = mode === 7 ? [16, 28, 112] : mode === 8 ? [14, 24, 128] : [7, 13, 100];
      assert(frame[address] >= low && frame[address] <= high, 'Base suave em Nebula e Glory');
      assert.equal(frame[address + 4], white, 'Branco dedicado na base suave');
    }
  }
  assert(dimmers.slice(0,16).every(address => frame[address] > 0), 'PARs sustentam a cena');
}

// Circuito euleriano que visita cada par direcionado uma única vez.
function transitionOrder() {
  const edges = functions.map((_, source) => functions.map((_, index) => index)
    .filter(target => source !== target));
  const visited = [];
  function visit(source) {
    while (edges[source].length) visit(edges[source].shift());
    visited.push(source);
  }
  visit(0);
  return visited.reverse();
}

async function choose(mode) {
  call(functions[mode]);
  await until(stateIs(mode + 1 + stopCode), `Entrada no estado ${mode + 1}`);
}
async function verifyActive(mode) {
  const widgets = await until(async () => {
    const state = await snapshot();
    return state.get(2610)?.value === mode + 1 && state;
  }, `Estado ${mode + 1} ativo`);
  for (let index = 0; index < functions.length; index++) {
    assert.equal(widgets.get(indicators[index])?.value, index === mode ? 2 : 0, 'Indicador da console nativa');
  }
  // O indicador chega por Loopback e pode anteceder a leitura do universo físico.
  await wait(180);
  const frame = await channels();
  validateLight(frame, mode);
  return frame;
}

socket.onopen = async () => {
  try {
    socket.send('VC_PAGE|3');
    await wait(1100);
    const initial = await channels();
    call(979);
    socket.send('2609|255');
    await until(async () => {
      const widgets = await snapshot();
      return widgets.get(43)?.value === 255 && widgets.get(2609)?.value === 255;
    }, 'GERAL a 100% nas duas abas antes de medir a saída');
    const order = transitionOrder();
    await choose(order[0]);
    await verifyActive(order[0]);
    if (scope !== '--controles') {
      const tested = new Set();
      for (let i = 1; i < order.length; i++) {
        const source = order[i - 1], target = order[i];
        await choose(target);
        const entering = await snapshot();
        assert.equal(entering.get(indicators[target])?.value, 1, 'Indicador de transição');
        await wait(1000);
        validateLight(await channels(), -1);
        await verifyActive(target);
        tested.add(`${source + 1}→${target + 1}`);
        if (i % 8 === 0) console.log(`PASS: ${i} trocas direcionais`);
      }
      assert.equal(tested.size, 90);
      console.log('PASS: 90 trocas direcionais no motor real');
    }
    if (scope === '--trocas') return;

    await choose(9);
    await wait(750);
    await choose(1);
    await wait(450);
    await choose(8);
    await verifyActive(8);
    await wait(1000);
    assert(await stateIs(9)(), 'Nebula permanece ativa');
    call(functions[8]);
    await wait(650);
    assert(await stateIs(9)(), 'O botão ativo não interrompe nem reinicia');
    for (const [index, percent] of [0, 40, 70, 100, 130].entries()) {
      call(976 + index);
      await until(async () => (await snapshot()).get(2693)?.value === percent, 'Velocidade ' + percent);
      await wait(800);
      assert(await stateIs(9)(), 'Velocidade preserva Nebula');
    }
    call(976);
    await until(async () => (await snapshot()).get(2614)?.value === 255, 'Motor confirma ciclo em pausa');
    let previous = await channels();
    const paused = await until(async () => {
      const frame = await channels();
      const stable = dimmers.every(address => frame[address] === previous[address]) &&
        moveAddresses.every(address => frame.slice(address, address + 4)
          .every((value, index) => value === previous[address + index]));
      previous = frame;
      return stable && frame;
    }, 'Dimmers e posições param de variar após confirmar a pausa');
    await wait(600);
    const settled = await channels();
    for (const address of dimmers) assert.equal(settled[address], paused[address], 'Pausa congela dimmers');
    for (const address of moveAddresses) {
      assert.deepEqual(settled.slice(address, address + 4), paused.slice(address, address + 4), 'Pausa congela Pan e Tilt');
    }
    socket.send('2609|128');
    await until(async () => {
      const frame = await channels();
      return dimmers.every(address => frame[address] === Math.round(paused[address] * 128 / 255));
    }, 'GERAL 50% reduz os dimmers uma vez');
    const halfMaster = await channels();
    for (const address of dimmers) {
      if (moveAddresses.includes(address - 5)) continue;
      assert.deepEqual(halfMaster.slice(address + 1, address + 5), settled.slice(address + 1, address + 5),
        `GERAL preserva RGBW e temperatura no endereço ${address}`);
    }
    socket.send('2609|0');
    await until(async () => {
      const frame = await channels();
      return dimmers.every(id => frame[id] === 0);
    }, 'GERAL 0 apaga as luzes');
    assert(await stateIs(9)(), 'GERAL 0 preserva o estado');
    socket.send('2609|255');
    await until(async () => {
      const frame = await channels();
      return moveAddresses.every(id => frame[id + 5] === 255);
    }, 'MOVEs a 100% com GERAL a 100%');
    await choose(2);
    call(965);
    await until(stateIs(stopCode), 'Parar durante a transição');
    const stopped = await until(async () => {
      const frame = await channels();
      return await stateIs(0)() && frame[5] === 165 && frame;
    }, 'Parar volta à luz de serviço');
    await wait(500);
    assert(await stateIs(0)(), 'Parada concluída sem reativação');
    assert.equal((await channels())[5], 165, 'Branco de serviço permanece ativo');
    for (const id of [...moveAddresses.map(address => address + 5), ...strobeAddresses]) {
      assert.equal(stopped[id], 0);
    }
    for (const id of stock) assert.equal(stopped[id], initial[id], `Canal protegido ${id}`);

    await choose(3);
    await verifyActive(3);
    call(967);
    await until(stateIs(0), 'Blackout encerra Ressonância');
    socket.send('QLC+API|setFunctionStatus|967|0');
    await wait(300);
    await choose(0);
    await wait(250); // Dá tempo ao QLC+ de consumir o primeiro pulso interno.
    call(202); // PAR Azul, de fora da aba.
    await until(stateIs(stopCode), 'Comando manual interrompe a entrada');
    await until(stateIs(0), 'Comando manual assume o controle');
    await until(async () => (await channels())[4] === 255, 'Azul original voltou', 5000);
    socket.send('VC_PAGE|2');
    call(213); // Estrobos azuis em Outras Luzes.
    await until(async () => {
      const frame = await channels();
      return strobeAddresses.every(address => frame.slice(address + 1, address + 5).join(',') === '0,0,255,0');
    }, 'Cor azul dos estrobos');
    socket.send('2550|128');
    await until(async () => {
      const frame = await channels();
      return strobeAddresses.every(address => frame[address + 4] === 128 && fullWhitePanel(frame, address));
    }, 'Barra branca acende todos os segmentos nas quatro unidades');
    socket.send('43|128');
    await wait(500);
    const half = await channels();
    assert(strobeAddresses.every(address => half[address + 4] === 128 && fullWhitePanel(half, address)),
      'GERAL preserva a mistura RGBW dos estrobos');
    socket.send('2550|0');
    await until(async () => {
      const frame = await channels();
      return strobeAddresses.every(address => frame.slice(address + 1, address + 5).join(',') === '0,0,255,0');
    }, 'Cor original volta ao zerar a barra branca');
    call(212);
    await until(async () => {
      const frame = await channels();
      return strobeAddresses.every(address => frame[address + 4] === 255 && fullWhitePanel(frame, address));
    }, 'Botão branco deixa os quatro canais em 255');
    socket.send('VC_PAGE|3');
    call(632); // Borda 5 permanece configurada na base manual.
    await wait(250); // Se a borda já estava ativa, CH9 sozinho não confirma o consumo do comando manual.
    await until(async () => (await channels())[9] === 225, 'Borda ativada na saída manual');
    call(979);
    await choose(0);
    await verifyActive(0);
    call(193); // Louvor devolve o controle e preserva a borda selecionada.
    const handoffEnd = Date.now() + 3300;
    while (Date.now() < handoffEnd) {
      const frame = await channels();
      assert(dimmers.slice(0, 16).every(address => frame[address] > 0),
        'A restauração da borda não deve apagar os PARs na entrada de Louvor. DMX ' + dimmers.slice(0,16).map(i => frame[i]).join(','));
      await wait(50);
    }
    await until(stateIs(0), 'Louvor encerra a Ressonância');
    assert.equal((await channels())[9], 225, 'Louvor restaura a borda selecionada');

    console.log('PASS: interrupções, persistência, pausa, GERAL, Parar, Blackout, manual e branco dos estrobos.');
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    socket.close();
  }
};
socket.onerror = () => { process.exitCode = 1; console.error('WebSocket do QLC+ indisponível'); };
