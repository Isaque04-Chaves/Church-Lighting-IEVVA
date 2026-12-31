// Funções embarcadas e memórias reais do QXW para ensaios sem saída.
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const project = path.join(__dirname, '../infraestrutura-iluminacao-igreja-univ1.qxw');
const data = JSON.parse(execFileSync('python3', ['-c', `
import sys, json, xml.etree.ElementTree as E
from urllib.parse import unquote
root = E.parse(sys.argv[1])
codes = {}
for element in root.findall('.//{*}Engine/{*}Function'):
    number = int(element.get('ID'))
    if 960 <= number <= 991 or 1060 <= number <= 1069 or 1101 <= number <= 1150:
        codes[number] = '\\n'.join(unquote(c.text or '') for c in element.findall('{*}Command'))
levels = {}
for i in [*range(800, 864), *range(2004, 2036)]:
    level = root.find('.//{*}Slider[@ID="%s"]/{*}Level' % i)
    levels[level.findtext('{*}Channel')] = int(level.get('Value'))
print(json.dumps(dict(inputs=levels, commands=codes)))
`, project]));
module.exports = {...data, script: data.commands[960]};
