/* Requer Node 22+ e o QXW de ensaio já carregado no QLC+. */
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const [workspace, port = '9999'] = process.argv.slice(2);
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
const stock = [281, 282, 343, 344, 214, 234, 254, 274];
const strobeAddresses = [283, 298, 313, 328];
const fullWhitePanel = (frame, address) => frame.slice(address + 1, address + 4).every(value => value === 255);
const moveAddresses = [201, 221, 241, 261];
const assertWhiteMoves = frame => {
  for (const address of moveAddresses) {
    assert.equal(frame[address + 7], 0, 'Roda de cor dos MOVEs em branco');
  }
};
const position = (frame, address) => frame[address] * 256 + frame[address + 1];
const lightDimmers = [...Array.from({length: 16}, (_, i) => i*10+1), 206,226,246,266,283,298,313,328,345,353,361,369];
const white = [...Array.from({length: 16}, (_, i) => i*10+5),287,302,317,332,346,348,354,356];
const stableSubset = values => [...lightDimmers, ...white].map(index => values[index]);
const stateIs = code => async () => (await snapshot()).get(2610)?.value === code;

socket.onopen = async () => {
  try {
    socket.send('VC_PAGE|3');
    await wait(1200);
    const initial = await channels();
    socket.send('2608|255');
    call(961);
    await until(stateIs(6), 'Entrada de Alvor');
    await until(stateIs(1), 'Alvor ativo');
    const alvor = await channels();
    assertWhiteMoves(alvor);
    assert(alvor[1] >= 158 && alvor[2] > 0 && alvor[4] > 0 && alvor[5] > 0);
    await until(async () => {
      const frame = await channels();
      return strobeAddresses.some(address => frame[address + 4] === 0 && !fullWhitePanel(frame, address));
    }, 'Alvor preserva a cor entre os acentos brancos', 12000);
    await until(async () => {
      const frame = await channels();
      for (const address of strobeAddresses) {
        assert.equal(frame[address + 5], 0, 'Luz contínua no estrobo');
        if (frame[address + 4] > 0) assert(fullWhitePanel(frame, address), 'RGB máximo com branco dedicado');
      }
      return strobeAddresses.some(address => frame[address + 4] > 0);
    }, 'Acento de branco integral em Alvor', 12000);
    socket.send('43|0');
    await until(async () => {
      const frame = await channels();
      return lightDimmers.every(id => frame[id] === 0);
    }, 'GERAL 0 deve apagar todas as luzes');
    assert(await stateIs(1)(), 'GERAL 0 mantém a composição ativa');
    socket.send('2609|255');
    await until(async () => (await channels())[1] > 0, 'GERAL recupera o estado corrente');
    socket.send('2608|0');
    await wait(1300);
    const paused = await channels();
    await wait(1100);
    assert.deepEqual(stableSubset(await channels()), stableSubset(paused), 'Velocidade 0 pausa a composição');
    call(962);
    await until(stateIs(7), 'Troca com velocidade zerada');
    await wait(800);
    call(964);
    await until(stateIs(9), 'Retarget de uma transição em curso');
    await until(stateIs(4), 'Pulso ativo');
    const pulseStart = await channels();
    assertWhiteMoves(pulseStart);
    for (const [index, address] of moveAddresses.entries()) {
      assert.equal(pulseStart[address + 5], 255, 'MOVE aceso a 100% com o GERAL no máximo');
      assert.equal(pulseStart[address + 6], 0, 'Shutter contínuo');
      const prism = index === 0 || index === 3;
      assert.equal(pulseStart[address + 9], prism ? 128 : 0, 'Rotação lenta do prisma');
      if (prism) assert.equal(pulseStart[address + 10], 127, 'Foco com prisma');
    }
    socket.send('2609|128');
    await until(async () => {
      const frame = await channels();
      return moveAddresses.every(address => frame[address + 5] === 128);
    }, 'GERAL regula o brilho dos MOVEs');
    socket.send('2609|255');
    await until(async () => {
      const frame = await channels();
      return moveAddresses.every(address => frame[address + 5] === 255);
    }, 'MOVEs voltam a 100%');
    socket.send('2608|255');
    const pulse = await until(async () => {
      const frame = await channels();
      const first = position(frame, moveAddresses[0]) - position(pulseStart, moveAddresses[0]);
      const third = position(frame, moveAddresses[2]) - position(pulseStart, moveAddresses[2]);
      assert(Math.abs(first) <= 1024 && Math.abs(third) <= 1024, 'Limite da onda de Pan de ±5 pontos');
      for (const address of moveAddresses) {
        assert.equal(position(frame, address + 2), position(pulseStart, address + 2), 'Tilt da memória preservado');
        assert(frame[address + 5] > 0, 'Onda visível com os feixes acesos');
      }
      return first * third < 0 && Math.abs(first) >= 512 && Math.abs(third) >= 512 && frame;
    }, 'Onda de Pan contínua em fases opostas');
    await wait(1000);
    assert.notDeepEqual(stableSubset(await channels()), stableSubset(pulse), 'Ciclo volta a avançar');
    call(963);
    await until(stateIs(3), 'Trama ativa');
    assertWhiteMoves(await channels());
    call(962);
    await until(stateIs(2), 'Maré ativa');
    assertWhiteMoves(await channels());
    call(965);
    await until(stateIs(0), 'Parada termina mesmo com transições');
    const stopped = await channels();
    assert.equal(stopped[5],165);
    assert.equal(stopped[206],0);
    assert.equal(stopped[283],0);
    assert.equal(stopped[346],stopped[348]);
    for (const id of stock) assert.equal(stopped[id],initial[id], `Canal protegido ${id}`);
    call(961);
    await until(stateIs(6), 'Nova entrada');
    call(202); // PAR Azul, de fora da aba.
    await until(stateIs(0), 'Comando de Culto ou manual assume o controle');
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
    console.log('PASS: quatro estados, branco integral programado e manual, onda de Pan, prisma lento, pausa/retomada, troca interrompida, parada, manual e canais protegidos.');
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    socket.close();
  }
};
socket.onerror = () => { process.exitCode = 1; console.error('WebSocket do QLC+ indisponível'); };
