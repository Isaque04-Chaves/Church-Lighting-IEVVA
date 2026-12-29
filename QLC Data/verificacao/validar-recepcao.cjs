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
  const call = id => ws.send('QLC+API|setFunctionStatus|' + id + '|1');
  let pending, count = 0, opens = 0, closes = 0;
  ws.onmessage = ({data}) => {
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
      let previous = await read();
      assert.deepEqual(previous, [255,255,255,255], 'Falhou ao acender com ' + id);
      const openCount = opens, closeCount = closes, start = performance.now();
      call(off);
      let samples = 0;
      while (performance.now() - start < duration) {
        const elapsed = Math.round(performance.now() - start);
        const levels = await read();
        assert.equal(opens, openCount, 'Reativação de 884 sem comando do operador');
        levels.forEach((v, i) => {
          assert(v <= previous[i], 'MOVE ' + (i+1) + ' reacendeu aos ' + elapsed + ' ms');
          if (elapsed >= 1400) assert.equal(v, 0, 'Brilho residual após o fade');
        });
        previous = levels;
        samples++;
        await wait(24);
      }
      assert(samples > duration / 100, 'Amostragem insuficiente');
      assert.equal(closes, closeCount + 1, 'Sincronização de apagamento inesperada');
      console.log('PASS', id, '→', off, samples, 'leituras sem reabertura');
    }
    console.log(version, count, 'leituras em U1, quatro dimmers e quatro shutters');
  } finally {
    ws.close();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
