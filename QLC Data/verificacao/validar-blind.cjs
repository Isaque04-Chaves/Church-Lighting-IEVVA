// Abrir exclusivamente a cópia --somente-interno no QLC+ local antes do teste.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const [file, port] = process.argv.slice(2);
assert(file && /^\d+$/.test(port));
execFileSync('python3', ['-c', `
import sys, xml.etree.ElementTree as ET
r = ET.parse(sys.argv[1])
links = [(u.get('ID'), p.get('Plugin')) for u in r.findall('.//{*}InputOutputMap/{*}Universe') for p in u if p.get('Plugin')]
assert links and set(links) == {('2','Loopback')}
`, file]);
const ws = new WebSocket('ws://127.0.0.1:'+port+'/qlcplusWS');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const run = id => ws.send('QLC+API|setFunctionStatus|'+id+'|1');
function channels(u=1, first=1, count=376) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error('Sem leitura DMX')), 2000);
    ws.onmessage = ({data}) => {
      if (!data.startsWith('QLC+API|getChannelsValues|')) return;
      clearTimeout(timeout);
      const parts = data.split('|').slice(2), values = [];
      for (let i=0; i<parts.length; i+=4) values.push(Number(parts[i+1]));
      assert.equal(values.length, count);
      resolve(values);
    };
    ws.send(['QLC+API','getChannelsValues',u,first,count].join('|'));
  });
}
async function toggle(id, on) {
  ws.send(id+'|255');
  await wait(650);
  assert.deepEqual((await channels(3,267,1)).map(v=>v>>7), [Number(on)], 'Indicador '+id);
}
async function held(frame) {
  for (let i=0;i<30;i++) {
    await wait(60);
    assert.deepEqual(await channels(),frame);
  }
}
ws.onerror = () => { process.exitCode=1; };
ws.onopen = async () => {
  try {
    run(193);
    await wait(3600);
    const live = await channels();
    const dimmers = frame => [205,225,245,265].map(i=>frame[i]);
    assert.ok(dimmers(live).every(v=>v>0));
    await toggle(2730,true);
    run(194);
    await held(live);
    run(192);
    await held(live);
    await toggle(2734,false);
    await wait(3000);
    const reception = await channels();
    assert.deepEqual(dimmers(reception),[0,0,0,0]);
    assert.notDeepEqual(reception.slice(0,160),live.slice(0,160));
    console.log('PASS Louvor retido durante Pregação e Recepção, liberação em outra aba');
    await toggle(2733,true);
    run(961);
    await held(reception);
    await toggle(2733,false);
    await wait(3300);
    const moving = await channels();
    await wait(300);
    assert.notDeepEqual(await channels(),moving);
    await toggle(2731,true);
    await held(await channels());
    await toggle(2732,false);
    run(192);
    console.log('PASS entrada e retenção de Supernova');
  } finally { ws.close(); }
};
