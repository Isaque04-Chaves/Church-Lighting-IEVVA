/* Node 22+. Cópia nova, modo de operação, sem outras intervenções e só Loopback. */
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {setTimeout: wait} = require('node:timers/promises');
const [file, port] = process.argv.slice(2);
assert(file && /^\d+$/.test(port), 'Informe COPIA.qxw PORTA');
execFileSync('python3', ['-c', `
from lxml import etree as E
import sys
r = E.parse(sys.argv[1])
links = r.xpath("//*[local-name()='InputOutputMap']//*[@Plugin]")
assert links and all(x.get('Plugin')=='Loopback' and x.get('Line')=='0'
                     and x.getparent().get('ID')=='2' for x in links)
`, file]);

const dimmers = [206,226,246,266];
async function verify() {
  const version = await require('./versao-qlc.cjs')(port);
  const ws = new WebSocket('ws://127.0.0.1:' + port + '/qlcplusWS');
  const call = (id, state = 1) => ws.send('QLC+API|setFunctionStatus|' + id + '|' + state);
  let pending, count = 0, opens = 0, closes = 0, starts = 0, rechecks = 0;
  ws.onmessage = ({data}) => {
    if (data === 'FUNCTION|643|Running') starts++;
    if (data === 'FUNCTION|884|Running') opens++;
    if (data === 'FUNCTION|886|Running') closes++;
    if (pending && data.startsWith('QLC+API|getChannelsValues|')) pending(data);
  };
  async function read() {
    const response = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Sem resposta do monitor')), 2000);
      pending = data => { pending = null; clearTimeout(timer); resolve(data); };
      ws.send('QLC+API|getChannelsValues|1|206|62');
    });
    const fields = response.split('|').slice(2), channels = {};
    for (let i = 0; i < fields.length; i += 4) channels[fields[i]] = Number(fields[i+1]);
    count++;
    return dimmers.map(a => {
      assert.equal(channels[a+1], 0, 'Estrobo ativo no canal ' + (a+1));
      assert(Number.isInteger(channels[a]) && channels[a] >= 0 && channels[a] <= 255);
      return channels[a];
    });
  }
  // A API lê preGM por canal durante a mistura HTP. Confirme um zero inesperado
  // sem pausa. Toda leitura positiva continua sujeita às verificações abaixo.
  async function readOn() {
    const levels = await read();
    if (!levels.includes(0) || levels.some(v => v !== 0 && v !== 255)) return levels;
    rechecks++;
    return read();
  }
  try {
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = () => reject(Error('Conexão ao QLC+ falhou'));
    });
    assert.deepEqual(await read(), [0,0,0,0], 'Abertura');
    // Antes da correção, comandos antigos retornavam até vários segundos após o fade.
    for (const [id, off, duration] of [[193,192,6000],[216,217,3000],[198,192,10000]]) {
      call(id);
      await wait(1800);
      let previous = await readOn();
      assert.deepEqual(previous, [255,255,255,255], 'Falhou ao acender com ' + id);
      const openCount = opens, closeCount = closes, start = performance.now();
      call(off);
      let samples = 0;
      while (performance.now() - start < duration) {
        const elapsed = Math.round(performance.now() - start);
        let levels = await read();
        const verifyFade = (v, i) => {
          assert(v <= previous[i], 'MOVE ' + (i+1) + ' reacendeu aos ' + elapsed + ' ms');
          if (elapsed >= 1400) assert.equal(v, 0, 'Brilho residual após o fade');
        };
        levels.forEach(verifyFade);
        if (elapsed < 1400 && levels.some((v, i) => v === 0 && previous[i] > 0)) {
          rechecks++;
          previous = levels.map((v, i) => v === 0 ? previous[i] : v);
          levels = await read();
          levels.forEach(verifyFade);
        }
        assert.equal(opens, openCount, 'Reativação de 884 sem comando do operador');
        previous = levels;
        samples++;
        await wait(24);
      }
      assert(samples > duration / 100, 'Amostragem insuficiente');
      assert.equal(closes, closeCount + 1, 'Sincronização de apagamento inesperada');
      console.log('PASS', id, '→', off, samples, 'leituras sem reabertura');
    }
    // Um primeiro toque com 643 parado pode aguardar 600 ms. O segundo tem prioridade.
    for (const [first, last, target] of [[216,217,0],[217,216,255],[216,192,0],[193,217,0]]) {
      call(217);
      await wait(1350);
      assert.deepEqual(await read(), [0,0,0,0]);
      call(643, 0);
      await wait(650);
      const bootCount = starts, openCount = opens;
      call(first);
      await wait(220);
      call(last);
      const start = performance.now();
      let settled = 0;
      while (performance.now() - start < 2200) {
        const checkOn = target === 255 && performance.now() - start >= 1650;
        const levels = await (checkOn ? readOn() : read());
        if (target === 0 || checkOn) {
          assert.deepEqual(levels, Array(4).fill(target), first + ' → ' + last);
          settled++;
        }
        await wait(30);
      }
      assert(settled >= 5, 'Poucas amostras estáveis após a recuperação');
      assert.equal(starts, bootCount + 1, 'O teste precisa reiniciar o roteador uma única vez');
      assert.equal(opens, openCount + (target === 255 ? 1 : 0), 'Acendimento atrasado');
      console.log('PASS recuperação', first, '→', last, 'CH6', target);
    }
    console.log(version, count, 'leituras em U1, quatro dimmers e quatro shutters,', rechecks, 'releituras HTP');
  } finally {
    ws.close();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
