/* Requer Node 22+ e o QXW de ensaio já carregado no QLC+. */
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const [workspace, port = '9999', ...options] = process.argv.slice(2);
const artnet = options.includes('--artnet');
const [scope, extra] = options.filter(option => option !== '--artnet');
assert(!extra && /^\d+$/.test(port));
assert(!scope || ['--intensidade', '--colecao', '--trocas', '--controles', '--tap', '--batidas', '--prioridade', '--borda', '--loopback'].includes(scope));
assert(scope !== '--borda' || artnet, 'O teste de borda exige --artnet');
assert(scope !== '--loopback' || !artnet, 'O teste de U3 exige --somente-interno');
assert(workspace, 'Informe o caminho do QXW de teste');
let latest, lastPacket, handoff, pageChange, edgeCheck;
const udp = artnet && require('./artnet-local.cjs')(workspace, levels => {
  // O restante do ensaio usa endereços DMX a partir de 1.
  latest = [0, ...levels];
  const now = performance.now();
  if (pageChange && lastPacket) pageChange.gap = Math.max(pageChange.gap, now - lastPacket);
  lastPacket = now;
  if (handoff) {
    handoff.frames++;
    if (!handoff.zero && dimmers.slice(0, 16).some(address => latest[address] === 0)) {
      handoff.zero = latest;
    }
  }
  if (edgeCheck) {
    edgeCheck.frames++;
    if (dimmers.slice(0, 16).some(address => latest[address + 8] !== edgeCheck.value)) {
      edgeCheck.mismatch ||= {frame:edgeCheck.frames, values:dimmers.slice(0,16).map(a => latest[a+8])};
    }
  }
});
if (!artnet) execFileSync('python3', ['-c', `
from lxml import etree as E
import sys
r=E.parse(sys.argv[1])
links=r.xpath("//*[local-name()='InputOutputMap']//*[@Plugin]")
if (sorted(E.QName(x).localname for x in links) != ['Input','Output'] or
    any(x.get('Plugin')!='Loopback' or x.get('Line')!='0' or x.getparent().get('ID')!='2' for x in links)):
    sys.exit('Teste exige cópia com apenas entrada e saída do Loopback interno de U3')
`, workspace]);

const origin = `http://127.0.0.1:${port}`;
const socket = new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let pending;
socket.onmessage = ({data}) => {
  if (pending && String(data).startsWith('QLC+API|getChannelsValues|')) pending(String(data));
};
function channels() {
  if (artnet) {
    assert(latest && performance.now() - lastPacket < 200, 'Sem quadros ArtDMX recentes no loopback');
    return Promise.resolve(latest);
  }
  return readChannels(1, 1, 376);
}
async function readChannels(universe, first, count) {
  assert(!pending, 'Consulta de canais simultânea');
  const data = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending = null;
      reject(new Error('Sem resposta de U' + universe));
    }, 4000);
    pending = data => {
      pending = null;
      clearTimeout(timer);
      resolve(data);
    };
    socket.send(['QLC+API','getChannelsValues',universe,first,count].join('|'));
  });
  const raw = data.split('|').slice(2);
  assert.equal(raw.length, count * 4, 'Resposta incompleta de U' + universe);
  const levels = [];
  for (let i = 0; i < count; i++) {
    const address = first + i;
    const value = raw[4 * i + 1];
    if (raw[4 * i] !== String(address) || !/^\d{1,3}$/.test(value) || Number(value) > 255) {
      throw Error('Resposta inválida de U' + universe + ' no canal ' + address);
    }
    levels[address] = Number(value);
  }
  return levels;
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
// No QLC+ com renderização por software, a mudança da página nativa pode
// bloquear a fila de mensagens. Espere a página pedida e o primeiro quadro
// posterior à confirmação, sem relaxar a validade das amostras de operação.
async function openPage(index) {
  pageChange = {gap: 0};
  socket.send('VC_PAGE|' + index);
  await until(async () => {
    const response = await fetch(origin + '/vc.json', {signal: AbortSignal.timeout(4000)});
    return (await response.json()).selectedPage === index;
  }, 'Aba nativa ' + index);
  if (artnet) {
    const ready = performance.now();
    await until(() => lastPacket > ready, 'Sem saída após abrir a aba ' + index, 1500);
    if (pageChange.gap > 100) console.log('Intervalo ao abrir a aba', index, Math.round(pageChange.gap), 'ms');
  }
  pageChange = null;
}
const call = id => socket.send(`QLC+API|setFunctionStatus|${id}|1`);
const functions = [961, 962, 974, 963, 964, 970, 971, 975, 972, 973, ...Array.from({length:10},(_,i)=>1060+i)];
const stopCode = functions.length + 1;
const indicators = [2670,2671,2678,2672,2673,2674,2675,2679,2676,2677,...Array.from({length:10},(_,i)=>2750+i)];
const projectXml = require('node:fs').readFileSync(workspace, 'utf8');
const originalCount = indicators.slice(0, 10).filter(id => projectXml.includes('ID="' + id + '"')).length;
assert([0, 10].includes(originalCount), 'Indicadores da primeira coleção incompletos');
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
  [55, 0, 0, 55], [0, 0, 0, 0], [110, 0, 0, 110], [0, 0, 0, 0], [0, 0, 0, 0],
  [20,0,0,20], [110,20,20,110], [55,0,0,55], [110,0,0,110], [55,0,0,55],
  [0,0,0,0], [55,0,0,55], [55,110,110,55], [110,0,0,110], [0,0,0,0]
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
    assert([0, 64, 128].includes(frame[address + 9]), 'Prisma é um canal discreto');
    if (frame[address + 9]) assert.equal(frame[address + 10], 127, 'Foco do prisma');
  }
  for (const address of strobeAddresses) {
    assert.equal(frame[address + 5], 0, 'Estrobo em luz contínua');
    if (frame[address + 4] > 0) assert(fullWhitePanel(frame, address), 'Branco de painel inteiro');
    if (mode >= 0) assert(frame[address] > 0, `Estrobo em ${address}, estado ${mode + 1}, dimmer ${frame[address]}`);
    if (mode >= 7 && mode < 10) {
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
// Endereços de visor em ordem de composição. Confira a saída de U3
// independentemente dos valores já convertidos pela console nativa.
async function verifyLoopback() {
  const addresses = [257,258,259,260,261,262,263,264,265,266,267,268,177,179,183,184,185,187,188,246];
  assert.equal(addresses.length, functions.length);
  async function check(selected = -1, value = 0) {
    const frame = await readChannels(3, 177, 92);
    for (let a = 249; a <= 256; a++) assert.equal(frame[a], 0, 'Canal livre de U3 ocupado em ' + a);
    for (const [index, address] of addresses.entries()) {
      assert.equal(frame[address], index === selected ? value : 0, 'Indicador incorreto em U3/' + address);
    }
  }
  await check();
  for (const mode of functions.keys()) {
    await choose(mode);
    await check(mode, 128);
    await verifyActive(mode);
    await check(mode, 255);
  }
  call(377);
  await until(stateIs(0), 'Parar efeitos não liberou a Ressonância');
  await check();
  console.log('PASS: 20 indicadores de U3 em entrada, ativação e parada, canais 249–256 livres e 268 ativo em Ignition.');
}
let tapBpm;
async function verifyActive(mode) {
  const widgets = await until(async () => {
    const state = await snapshot();
    return state.get(2610)?.value === mode + 1 && state;
  }, `Estado ${mode + 1} ativo`);
  if (scope === '--tap') {
    assert.equal(widgets.get(2701).value, tapBpm, 'Mantém o BPM na troca');
    assert.equal(widgets.get(2705).value, tapBpm ? 4 : 0, 'Mantém a confirmação dos toques');
  }
  for (let index = 0; index < functions.length; index++) {
    if (!originalCount && index < 10) {
      assert(!widgets.has(indicators[index]), 'Indicador antigo ainda presente');
      continue;
    }
    assert.equal(widgets.get(indicators[index])?.value, index === mode ? 2 : 0, 'Indicador da console nativa');
  }
  // O indicador chega por Loopback e pode anteceder a leitura do universo físico.
  await wait(180);
  const frame = await channels();
  // A API pode ler o dimmer durante o zeramento HTP, antes da mistura.
  // Releia uma vez apenas os zeros suspeitos. Quadros ArtDMX são finais.
  if (!artnet) {
    const zeros = dimmers.slice(0,16).filter(a => frame[a] === 0);
    if (zeros.length) {
      const check = await readChannels(1, 1, 151);
      console.log('Conferência HTP, estado', mode + 1, 'canais', zeros.join(','));
      for (const a of zeros) frame[a] = check[a];
    }
  }
  validateLight(frame, mode);
  return frame;
}

// Picos do branco dos PARs centrais em Supernova e das extremidades em Voltage.
// Usa o relógio da máquina de ensaio e amostra o universo a cada ~25 ms.
// O teste não tem como medir o atraso do cabo, do receptor ou do aparelho.
async function measureBeats(mode, interval) {
  const start = performance.now();
  for (let i = 0; i < 8; i++) {
    if (i) await wait(Math.max(0, start + interval * i - performance.now()));
    call(981);
  }
  await wait(220);
  const widgets = await snapshot();
  const bpm = widgets.get(2701).value;
  assert(Math.abs(bpm - 60000 / interval) <= 2, 'Leitura de BPM divergente ' + bpm);
  assert.equal(widgets.get(2705).value, 4);
  const beat = 60000 / bpm;
  const period = mode === 0 ? beat * 4 : beat;
  const peaks = [];
  let current;
  const end = performance.now() + period * 5.5;
  while (performance.now() < end) {
    const frame = await channels();
    const time = performance.now() - start;
    const [a, b] = mode === 0 ? [75, 85] : [5, 155];
    const value = Math.max(frame[a], frame[b]);
    if (value > 110) {
      if (!current || current.value < value) current = {time, value, side: frame[a] > frame[b]};
    } else if (current) {
      peaks.push(current);
      current = null;
    }
    await wait(24);
  }
  assert(peaks.length >= 5, JSON.stringify(peaks));
  const gaps = peaks.slice(1).map((peak, j) => peak.time - peaks[j].time);
  const avg = gaps.reduce((a,b) => a + b, 0) / gaps.length;
  const offsets = peaks.map(({time}) => time - period * Math.round(time / period));
  console.log('Picos', mode === 0 ? 'Supernova' : 'Voltage', bpm, 'BPM / intervalos ms',
    gaps.map(Math.round), 'média', Math.round(avg), 'fase ms', offsets.map(Math.round));
  assert(gaps.every(ms => Math.abs(ms - period) < 105), 'Batida ausente ou duplicada');
  assert(Math.abs(avg - period) < 32, 'Cadência média');
  assert(offsets.every(ms => Math.abs(ms) < 160), 'Acento deslocado dos toques');
  if (mode === 1) {
    assert(peaks.slice(1).every((peak, j) => peak.side !== peaks[j].side), 'Contraponto');
  }
}

socket.onopen = async () => {
  try {
    await require('./versao-qlc.cjs')(port);
    await openPage(2);
    await wait(1100);
    if (scope === '--loopback') {
      await verifyLoopback();
      return;
    }
    const initial = await channels();
    call(979);
    socket.send('2609|255');
    await until(async () => {
      const widgets = await snapshot();
      return widgets.get(43)?.value === 255 && widgets.get(2609)?.value === 255;
    }, 'GERAL a 100% nas duas abas antes de medir a saída');
    if (scope === '--intensidade') {
      const set = (id, value) => socket.send(id + '|' + value);
      const levels = async (expected, label) => {
        await wait(850);
        const frame = await channels();
        assert.deepEqual([1,283,345,206].map(address => frame[address]), expected, label);
      };
      // A web não troca a página do desktop. Não confirmar as abas ocultas.
      await openPage(0);
      for (const low of [80, 35]) {
        for (const id of [209,243,223,503]) set(id, 100);
        await levels([100,100,100,100], 'Base manual');
        set(2290,255);
        await wait(900);
        await levels([255,255,255,255], 'Todos a 100%');
        set(209,low);
        await levels([low,255,255,255], 'PAR independente');
        for (const id of [243,223,503]) set(id,low);
        await levels([low,low,low,low], 'Redução individual');
        for (const page of [1,2,3,4,0]) await openPage(page);
        await levels([low,low,low,low], 'Sem retorno ao máximo após navegar');
        set(43,120);
        await levels(Array(4).fill(Math.round(low*120/255)), 'Geral após ajuste');
        set(43,255);
      }
      console.log('PASS: intensidade máxima, redução manual, troca de abas e repetição');
      return;
    }
    if (scope === '--tap') {
      const start = performance.now();
      for (let i = 0; i < 8; i++) {
        if (i) await wait(Math.max(0, start + 500 * i - performance.now()));
        call(981);
      }
      tapBpm = await until(async () => {
        const values = await snapshot();
        return values.get(2705).value === 4 && values.get(2701).value;
      }, 'Toques reconhecidos no QLC+');
      assert(Math.abs(tapBpm - 120) <= 2, '120 BPM, leitura ' + tapBpm);
      console.log('PASS: Tap na mesa', tapBpm, 'BPM');
    }
    if (scope === '--borda') {
      // A última seleção deve sobreviver a uma entrada e uma saída do motor.
      // Exercita a sequência 5 → apagar que antes recuperava 225 por 40 ms.
      const values = [0,25,75,125,175,225];
      const checkEdge = async (choice, duration) => {
        const value = values[choice];
        await until(async () => {
          const frame = await channels();
          return dimmers.slice(0,16).every(address => frame[address + 8] === value);
        }, 'Seleção da borda ' + choice);
        edgeCheck = {value, frames:0};
        await wait(duration);
        assert(edgeCheck.frames >= duration / 30, 'Poucos quadros ArtDMX na borda');
        assert(!edgeCheck.mismatch, 'Borda ' + choice + ' instável ' + JSON.stringify(edgeCheck.mismatch));
        console.log('PASS: borda',choice,'nos 16 PARs durante',edgeCheck.frames,'quadros');
        edgeCheck = null;
      };
      call(193);
      await wait(3200);
      for (const choice of [1,2,3,4,5,0,4,1,3,2,5]) {
        call(627 + choice);
        await checkEdge(choice, 450);
      }
      await choose(0);
      await verifyActive(0);
      call(193);
      await until(stateIs(0), 'Louvor assume após a Ressonância');
      await checkEdge(5, 3000);
      call(199);
      await wait(3200);
      await checkEdge(0, 80000);
      return;
    }
    if (scope === '--prioridade') {
      // Estrobos e borda também solicitam a saída da Ressonância. Comandos
      // antigos não podem reaparecer e cancelar a entrada de Supernova.
      for (let turn = 0; turn < 32; turn++) {
        // O painel web chama diretamente as funções, mantendo a aba da mesa.
        call(213);
        await wait(300);
        call(212);
        await wait(85);
        call(632);
        await wait(250);
        call(979);
        call(961);
        await wait(550);
        assert(await stateIs(stopCode+1)(), 'Supernova deve prevalecer na repetição ' + (turn + 1));
        call(193);
        await wait(420);
        assert(await stateIs(stopCode)(), 'Louvor deve prevalecer na repetição ' + (turn + 1));
      }
      await until(stateIs(0), 'Conclusão de Louvor');
      console.log('PASS: 32 entradas em Supernova intercaladas com 32 devoluções ao Culto');
      return;
    }
    if (scope === '--colecao') {
      for (let target = 10; target < functions.length; target++) {
        await choose(target);
        await verifyActive(target);
        console.log('PASS estado',target+1);
      }
      await choose(0);
      await choose(19);
      call(377);
      await until(stateIs(0), 'Parar efeitos interrompe a troca');
      return;
    }
    const order = transitionOrder();
    await choose(order[0]);
    await verifyActive(order[0]);
    if (scope === '--batidas') {
      await measureBeats(0, 500);
      await choose(1);
      await verifyActive(1);
      await measureBeats(1, 400);
      call(965);
      await until(stateIs(0), 'Parar durante Tap');
      call(979);
      console.log('PASS: relógio e acentos no universo DMX do QLC+');
      return;
    }
    if (scope !== '--controles') {
      const tested = new Set();
      for (let i = 1; i < order.length; i++) {
        const source = order[i - 1], target = order[i];
        await choose(target);
        const entering = await snapshot();
        if (originalCount || target >= 10) assert.equal(entering.get(indicators[target])?.value, 1, 'Indicador de transição');
        await wait(1000);
        validateLight(await channels(), -1);
        await verifyActive(target);
        tested.add(`${source + 1}→${target + 1}`);
        if (i % 8 === 0) console.log(`PASS: ${i} trocas direcionais`);
      }
      assert.equal(tested.size, 380);
      console.log('PASS: 380 trocas direcionais no motor real');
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
    if (scope === '--tap') {
      call(979);
      await until(async () => {
        const values = await snapshot();
        return !values.get(2701).value && !values.get(2705).value && values.get(2693).value === 100;
      }, 'Volta à velocidade manual depois das trocas');
      tapBpm = 0;
    }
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
    await until(async () => {
      const frame = await channels();
      return dimmers.every(address => frame[address] === 0);
    }, 'Blackout zera os dimmers');
    socket.send('QLC+API|setFunctionStatus|967|0');
    await wait(300);
    await verifyActive(3);
    await choose(0);
    await wait(250); // Interrompe a transição já iniciada.
    call(202); // PAR Azul, de fora da aba.
    await until(stateIs(stopCode), 'Comando manual interrompe a entrada');
    await until(stateIs(0), 'Comando manual assume o controle');
    await until(async () => (await channels())[4] === 255, 'Azul original voltou', 5000);
    await openPage(1);
    call(213); // Estrobos azuis em Cores.
    await until(async () => {
      const frame = await channels();
      return strobeAddresses.every(address => frame.slice(address + 1, address + 5).join(',') === '0,0,255,0');
    }, 'Cor azul dos estrobos');
    socket.send('2550|128');
    await until(async () => {
      const frame = await channels();
      return strobeAddresses.every(address => frame.slice(address+1,address+5).join(',') === '0,0,255,128');
    }, 'Barra altera somente W nos quatro painéis');
    socket.send('43|128');
    await wait(500);
    const half = await channels();
    assert(strobeAddresses.every(address => half.slice(address+1,address+5).join(',') === '0,0,255,128'),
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
    await openPage(2);
    call(632); // Borda 5 permanece configurada na base manual.
    await wait(250); // Aguarda a seleção da borda antes da troca.
    await until(async () => (await channels())[9] === 225, 'Borda ativada na saída manual');
    call(979);
    await choose(0);
    await verifyActive(0);
    if (artnet) handoff = {frames:0};
    call(193); // Louvor devolve o controle e preserva a borda selecionada.
    const handoffEnd = Date.now() + 3300;
    while (Date.now() < handoffEnd) {
      const frame = await channels();
      assert(dimmers.slice(0, 16).every(address => frame[address] > 0),
        'A restauração da borda não deve apagar os PARs na entrada de Louvor. DMX ' + dimmers.slice(0,16).map(i => frame[i]).join(','));
      await wait(50);
    }
    if (artnet) {
      assert(handoff.frames >= 100, 'Poucos quadros ArtDMX');
      assert(!handoff.zero, 'Zero em PAR durante a volta para Louvor');
      console.log('PASS: todos os', handoff.frames, 'quadros ArtDMX na volta para Louvor com a borda ativa');
      handoff = null;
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
socket.onclose = () => { if (udp) udp.close(); };
socket.onerror = () => { process.exitCode = 1; console.error('WebSocket do QLC+ indisponível'); };
