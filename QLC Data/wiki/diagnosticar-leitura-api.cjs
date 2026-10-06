/* Compara a API preGM com quadros ArtDMX completos. Use apenas loopback.qxw,
 * preparado por preparar-teste-loopback.py, com o receptor em 127.0.0.2.
 */
const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const m = JSON.parse(fs.readFileSync(path.join(__dirname, 'console-nativa-audit.json')));
const session = JSON.parse(fs.readFileSync(path.join(__dirname, 'native-test-session.json')));
const sleep = ms => new Promise(r => setTimeout(r, ms));
require('child_process').execFileSync('python3', ['-c', "from lxml import etree as E; import sys; t=E.parse(sys.argv[1]); ns={'q':t.getroot().nsmap[None]}; o=t.xpath('//q:InputOutputMap//q:Output',namespaces=ns); assert len(o)==1 and o[0].get('Plugin')=='ArtNet' and o[0].get('UID')=='127.0.0.1'; p=o[0].find('q:PluginParameters',ns); assert p.get('outputIP')=='127.0.0.2' and p.get('transmitMode')=='Full'; assert not t.xpath('//q:InputOutputMap//q:Input',namespaces=ns)", path.join(__dirname, 'loopback.qxw')]);
const report = {at: new Date().toISOString(), physicalOutput: false, apiSamples: 0, divergentApiSamples: 0, checkedOutputFrames: 0, examples: []};
const lights = Object.values(m.groups).flat();
const dimmers = new Set(lights.map(fx => m.addresses[fx] + (m.groups.MOVES.includes(fx) ? 2 : 0)));
let reference, pending, frameError;
const udp = require('dgram').createSocket({type: 'udp4', reuseAddr: true});
udp.on('message', (b, a) => {
  if (a.address !== '127.0.0.1' || b.length < 18 || b.toString('ascii', 0, 8) !== 'Art-Net\0' || b.readUInt16LE(8) !== 0x5000 || b.readUInt16LE(14) !== 0 || b.readUInt16BE(16) < 376) return;
  const v = Array.from(b.subarray(18, 394));
  if (reference) {
    report.checkedOutputFrames++;
    for (let i = 0; i < 376; i++) if (!dimmers.has(i) && reference[i] !== v[i]) frameError = `Output channel ${i + 1}: ${reference[i]} -> ${v[i]}`;
  } else reference = v;
});
udp.bind(6454, '127.0.0.2');
const ws = new WebSocket(`ws://127.0.0.1:${session.port}/qlcplusWS`);
ws.onmessage = e => {const s = String(e.data); if (pending && s.startsWith(pending.prefix)) {const p = pending; pending = null; clearTimeout(p.timer); p.resolve(s);}};
function query(q) {return new Promise((resolve, reject) => {pending = {prefix: q.split('|').slice(0, 2).join('|') + '|', resolve, timer: setTimeout(() => reject(Error('Timeout: ' + q)), 5000)}; ws.send(q);});}
async function start(id) {ws.send(`QLC+API|setFunctionStatus|${id}|1`); await sleep(600);}
ws.onopen = async () => {
  try {
    // Do not compare output until the intentional change of scene has completed.
    udp.removeAllListeners('message');
    await start(m.stop_effects); await start(m.cues.LOUVOR);
    const handler = (b, a) => {
      if (a.address !== '127.0.0.1' || b.length < 394 || b.toString('ascii', 0, 8) !== 'Art-Net\0' || b.readUInt16LE(8) !== 0x5000) return;
      const v = Array.from(b.subarray(18, 394));
      if (!reference) reference = v;
      report.checkedOutputFrames++;
      for (let i = 0; i < 376; i++) if (!dimmers.has(i) && reference[i] !== v[i]) frameError = `Output channel ${i + 1}: ${reference[i]} -> ${v[i]}`;
    };
    reference = null; udp.on('message', handler);
    await start(m.effects['COB:PULSO SUAVE']);
    assert(reference, 'No ArtDMX output');
    assert.equal(reference[3], 255, 'LOUVOR must make PAR 01 blue');
    for (let n = 0; n < 500; n++) {
      const raw = (await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2), v = [];
      for (let i = 0; i < raw.length; i += 4) v[Number(raw[i]) - 1] = Number(raw[i + 1]);
      const changed = [];
      for (let i = 0; i < 376; i++) if (!dimmers.has(i) && v[i] !== reference[i]) changed.push({channel: i + 1, api: v[i], output: reference[i]});
      report.apiSamples++;
      if (changed.length) {report.divergentApiSamples++; if (report.examples.length < 5) report.examples.push(changed);}
      assert(!frameError, frameError); await sleep(10);
    }
    assert(report.checkedOutputFrames > 100, 'Insufficient completed frames');
    report.success = true;
  } catch (e) {report.success = false; report.error = e.stack; process.exitCode = 1;}
  finally {
    udp.removeAllListeners('message');
    await start(m.stop_effects); await start(m.cues['APAGAR LUZES']);
    fs.writeFileSync(path.join(__dirname, 'diagnostico-leitura-api.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2)); ws.close(); udp.close();
  }
};
