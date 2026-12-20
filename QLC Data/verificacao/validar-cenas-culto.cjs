// Uso em cópia Art-Net local exclusiva, aberta a 100% no QLC+ 5.2.2.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const [file, port] = process.argv.slice(2);
assert(file && /^\d+$/.test(port));
const meta = require('../wiki/console-nativa-audit.json');
const sources = JSON.parse(execFileSync('python3', ['-c', `
import sys,json,xml.etree.ElementTree as E
root=E.parse(sys.argv[1])
import urllib.parse
data={f.get('ID'):f.findtext('{*}FixtureVal') for f in root.findall('.//{*}Engine/{*}Function')}
data['router']=urllib.parse.unquote(''.join(root.find('.//{*}Engine/{*}Function[@ID="643"]').itertext()))
print(json.dumps(data))
`,file]));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let frames = [];
const udp = require('./artnet-local.cjs')(file, row => frames.push(row));
const ws = new WebSocket('ws://127.0.0.1:' + port + '/qlcplusWS');
const pars = meta.groups.PAR;
const cobs = [344,352,360,368];
const panels = [282,297,312,327];
const moves = [205,225,245,265];
const rgbw = (row, start) => row.slice(start + 1, start + 5);
const call = id => ws.send('QLC+API|setFunctionStatus|' + id + '|1');
const focus = {193:0,194:3,195:7,196:3,197:7};
const positions = JSON.parse(execFileSync('python3',['-c',`
import sys,json,xml.etree.ElementTree as E
r=E.parse(sys.argv[1])
print(json.dumps([int(r.find('.//{*}Slider[@ID="%d"]/{*}Level'%i).get('Value')) for i in range(800,864)]))
`,file]));
const calibration = axis => JSON.parse(sources.router.match(new RegExp('calibrated'+axis+'Targets=([^;]+)'))[1]);
const pan = calibration('Pan'), tilt = calibration('Tilt');
function brightness(name) {
  return [192,199].includes(meta.cues[name]) ? 0 : 255;
}
function check(name, row) {
  const cue = meta.cue_values[name];

  for (const [index, fx] of [...pars, ...meta.groups.ESTROBOS].entries()) {
    const address = index < 16 ? index*10 : panels[index-16];
    const values = sources[cue[fx]].split(',').map(Number);
    const target = [0,0,0,0];
    for (let i=0; i<values.length; i+=2) {
      if (values[i] >= 1 && values[i] <= 4) target[values[i]-1] = values[i+1];
    }
    rgbw(row,address).forEach((v,i) => assert(Math.abs(v-target[i]) <= 1,
      name+' CH'+(address+2+i)+' esperado '+target[i]+', recebido '+v));
  }
  for (const [i,address] of cobs.entries()) {
    const target=sources[cue[12+i]].split(',').map(Number).filter((_,j)=>j%2).slice(0,4);
    assert.deepEqual(rgbw(row,address),target,name+' COB '+(i+1));
  }
  const id = meta.cues[name], scene = focus[id];
  for (const [i,address] of moves.entries()) {
    const label = name+' MOVE '+(i+1);
    assert.equal(row[address],brightness(name),label+' brilho');
    if (name==='CANTATA') assert.equal(row[address+2],110,label+' âmbar');
    assert.equal(row[address+3],0,label+' gobo');
    assert.equal(row[address+4],0,label+' prisma');
    assert.equal(row[address+6],64,label+' uniforme');
    if (scene===undefined) continue;
    for (const [axis,table] of [pan,tilt].entries()) {
      const value = positions[8*scene+2*i+axis];
      const [saved,exact] = table[scene][i];
      const target = value===saved ? exact : Math.round(axis ? 4352+281.6*value : 53760-204.8*value);
      const start = address-5+axis*2;
      assert.equal(row[start]*256+row[start+1],target,label+(axis?' Tilt':' Pan'));
    }
  }
}
ws.onopen = async () => {
  try {
    const names = Object.keys(meta.cues);
    const edges = names.map(a => names.filter(b => a !== b));
    const order = [];
    function visit(name) {
      const next = edges[names.indexOf(name)];
      while (next.length) visit(next.shift());
      order.push(name);
    }
    visit(names[0]);
    const pairs = new Set();
    let previous, count = 0;
    for (const name of order.reverse()) {
      frames = [];
      call(meta.cues[name]);
      await delay(1950);
      // Aguarda também Pan, Tilt e óptica. Cada ponto de chegada exige seis quadros consecutivos.
      for (let i=0; i<23; i++) {
        try {
          if (frames.length>=6) { for (const row of frames.slice(-6)) check(name,row); break; }
        } catch (err) { if (!(err instanceof assert.AssertionError)) throw err; }
        await delay(100);
      }
      assert(frames.length > 35,'Saída insuficiente');
      if (previous) console.log(previous, "→", name, frames.length, "quadros");
      for (const row of frames.slice(-6)) check(name,row);
      if (previous) {
        pairs.add(previous+' → '+name);
        for (const row of frames) {
          if (meta.cues[name] !== 199 && meta.cues[previous] !== 199) {
            for (const i of cobs) {
              const channels = rgbw(row,i);
              // Cantata apaga deliberadamente as duas fontes frias.
              if ([name,previous].includes('CANTATA')) {
                assert(channels[0]>=150 && channels[1]>=150,'Queda no branco quente');
              } else assert(channels.every(v=>v>=150),'Queda no COB '+previous+' → '+name);
            }
            for (const i of pars.keys()) assert(rgbw(row,i*10).some(Boolean),'PAR apagou na troca');
          }
          for (const i of [...panels,...cobs,...pars.map((_,j)=>j*10)]) {
            assert.equal(row[i+5],0,'Pisca acionado em '+(i+6));
            assert.equal(row[i+6],0,'Programa acionado em '+(i+7));
          }
        }
        count += frames.length;
      }
      previous = name;
    }
    assert.equal(pairs.size,names.length*(names.length-1));
    console.log('PASS',pairs.size,'trocas,',count,'quadros, COB contínuo e sem pisca');
    for (const id of [193,196,195,192,197]) { call(id); await delay(235); }
    await delay(2300);
    check('ENCERRAMENTO',frames.at(-1));
    for (const name of names) {
      call(866); // Gobo + Prisma manual antes de cada cena
      await delay(900);
      for (const m of moves) assert.equal(frames.at(-1)[m+4],128,'Prisma manual');
      call(meta.cues[name]);
      await delay(2600);
      check(name,frames.at(-1));
    }
    console.log('PASS óptica das nove cenas após Gobo + Prisma manual');
    call(202);
    await delay(1250);
    for (const i of pars.keys()) assert.deepEqual(rgbw(frames.at(-1),10*i),[0,0,255,0]);
    console.log('PASS trocas interrompidas e retorno à cor manual');
  } catch (e) {console.error(e); process.exitCode=1;}
  finally {ws.close();udp.close();}
};
ws.onerror = e => { console.error(e.message); udp.close(); process.exitCode=1; };
