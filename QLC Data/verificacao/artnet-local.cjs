// Lê somente os quadros fechados do universo de teste na interface local.
// A API getChannelsValues pode ler canais durante a composição do universo.
const assert = require('node:assert/strict');
const path = require('node:path');
const {realpathSync} = require('node:fs');
const {execFileSync} = require('node:child_process');

module.exports = function artnetLocal(workspace, receive) {
  assert.notEqual(realpathSync(workspace),
    realpathSync(path.join(__dirname, '../infraestrutura-iluminacao-igreja-univ1.qxw')));
  execFileSync('python3', ['-c', `
import sys
from lxml import etree as E
r=E.parse(sys.argv[1])
n={'q':r.getroot().nsmap[None]}
o=r.xpath('//q:InputOutputMap//q:Output[@Plugin="ArtNet"]',namespaces=n)
assert len(o)==1 and o[0].get('Line')=='0' and o[0].getparent().get('ID')=='0'
assert o[0].get('UID')=='127.0.0.1' or (not o[0].get('UID') and o[0].get('Name')=='127.0.0.1')
p=o[0].find('q:PluginParameters',n)
assert p.get('outputIP')=='127.0.0.2' and p.get('transmitMode')=='Full' and p.get('outputUni')=='0'
for x in r.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n):
    if x is not o[0]:
        assert x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2'
assert len(r.xpath('//q:InputOutputMap/q:Universe[@ID="2"]/*[@Plugin="Loopback"]',namespaces=n))==2
`, workspace]);
  const udp = require('node:dgram').createSocket({type:'udp4', reuseAddr:true});
  udp.on('message', (packet, sender) => {
    if (sender.address !== '127.0.0.1' || packet.length < 394 ||
        packet.toString('ascii', 0, 8) !== 'Art-Net\0' || packet.readUInt16LE(8) !== 0x5000 ||
        packet.readUInt16LE(14) !== 0 || packet.length !== packet.readUInt16BE(16) + 18) return;
    receive(Array.from(packet.subarray(18, 394)));
  });
  udp.bind(6454, '127.0.0.2');
  return udp;
};
