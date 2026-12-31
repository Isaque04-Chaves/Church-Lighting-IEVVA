"""Audita o projeto vigente sem abrir o QLC+ nem emitir DMX.

Uso: python auditar-projeto.py [--saida relatorio.json] [--xsd fixture.xsd]
Requer lxml e Node.js (compilação dos scripts, sem executá-los).
"""
from argparse import ArgumentParser
from collections import Counter
from hashlib import sha256
from pathlib import Path
from urllib.parse import unquote
import json
import importlib.util
import re
import subprocess
import zipfile
import sys
from lxml import etree as E

BASE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE))
from marcacao.pedidos import position_request, recover_router
from ressonancia.integracao import EXTENSION, MIRROR, SIGNAL, original_emitter, original_router, motor_source

PROJECT = BASE / 'infraestrutura-iluminacao-igreja-univ1.qxw'
MOVES = {10, 11, 22, 23}
INVALID = 4294967295


def audit(schema=None, package=None):
    tree = E.parse(str(PROJECT))
    root = tree.getroot()
    ns = {'q': root.nsmap[None]}
    text = lambda element, tag: element.findtext('q:' + tag, namespaces=ns)
    checks = []
    require = lambda condition, message: _require(condition, message)
    require(tree.docinfo.doctype == '<!DOCTYPE Workspace>', 'DOCTYPE ausente')
    engine = root.find('q:Engine', ns)
    fixtures = {int(text(f, 'ID')): f for f in engine.findall('q:Fixture', ns)}
    functions = {int(f.get('ID')): f for f in engine.findall('q:Function', ns)}
    require(len(fixtures) == len(engine.findall('q:Fixture', ns)), 'IDs de fixtures duplicados')
    require(len(functions) == len(engine.findall('q:Function', ns)), 'IDs de funções duplicados')
    widgets = [w for w in root.find('q:VirtualConsole', ns).iter() if w.get('Caption') is not None]
    ids = [int(w.get('ID')) for w in widgets]
    require(len(ids) == len(set(ids)), 'IDs de widgets duplicados')
    checks.append('DOCTYPE e IDs únicos de fixtures, funções e widgets')

    profiles = {}
    for file in sorted((BASE / 'perfis-orcamento').glob('*.qxf')):
        profile = E.parse(str(file))
        pn = {'q': profile.getroot().nsmap[None]}
        category = {'orcamento-estrobo.qxf': 'Strobe', 'orcamento-fumaca.qxf': 'Hazer'}.get(file.name)
        if category:
            require(profile.findtext('q:Type', namespaces=pn) == category, 'Modelo 3D incorreto em ' + file.name)
        if schema:
            schema.assertValid(profile)
        key = tuple(profile.findtext('q:' + tag, namespaces=pn) for tag in ['Manufacturer', 'Model'])
        require(key not in profiles, 'Identidade de perfil duplicada')
        profiles[key] = (file, profile, pn)
        alias = BASE / ((key[0] + '-' + key[1]).replace(' ', '-') + '.qxf')
        require(alias.read_bytes() == file.read_bytes(), 'Perfil adjacente divergente: ' + alias.name)
        for mode in profile.findall('q:Mode', pn):
            channels = mode.findall('q:Channel', pn)
            require([int(c.get('Number')) for c in channels] == list(range(len(channels))), 'Modo com canais fora de ordem')
            for channel in channels:
                definition = next((c for c in profile.findall('q:Channel', pn) if c.get('Name') == channel.text), None)
                require(definition is not None, 'Canal do modo inexistente')
                ranges = [range(int(c.get('Min')), int(c.get('Max')) + 1) for c in definition.findall('q:Capability', pn)]
                require(Counter(v for values in ranges for v in values) == Counter(range(256)), 'Faixas DMX incompletas/sobrepostas: ' + channel.text)
    checks.append('Oito perfis: cópias adjacentes, modos e cobertura DMX 0–255' + ('; XSD oficial' if schema else ''))
    occupied = set()
    for fixture in fixtures.values():
        key = tuple(text(fixture, tag) for tag in ['Manufacturer', 'Model'])
        require(key in profiles, 'Perfil ausente: ' + str(key))
        _, profile, pn = profiles[key]
        mode = next((m for m in profile.findall('q:Mode', pn) if m.get('Name') == text(fixture, 'Mode')), None)
        require(mode is not None and len(mode.findall('q:Channel', pn)) == int(text(fixture, 'Channels')), 'Modo/tamanho incompatível')
        universe, address, count = [int(text(fixture, tag)) for tag in ['Universe', 'Address', 'Channels']]
        require(0 <= address < address + count <= 512, 'Patch fora do universo')
        for channel in range(address, address + count):
            require((universe, channel) not in occupied, 'Sobreposição no patch')
            occupied.add((universe, channel))
    require(sum(u == 0 for u, c in occupied) == 292, 'Patch físico inesperado')
    require({text(f, 'Name') for f in fixtures.values() if text(f, 'Name').startswith('PAR LED ')} == {f'PAR LED {i:02}' for i in range(1, 17)}, 'Quantidade de PARs inesperada')
    checks.append('16 PARs ativos; modos válidos e 292 canais físicos sem sobreposição')

    for physical, mirror in MIRROR.items():
        require(mirror in fixtures and text(fixtures[mirror], 'Universe') == '4', 'Espelho da Ressonância ausente')
        require(all(text(fixtures[physical], field) == text(fixtures[mirror], field)
                    for field in ('Manufacturer','Model','Mode','Address','Channels')), 'Espelho DMX diverge do aparelho')
    require(not engine.findall('q:InputOutputMap/q:Universe[@ID="4"]/*', ns), 'Espelho deve ficar sem conexões')
    require([page.get('Caption') for page in root.findall('q:VirtualConsole/q:Frame', ns)] ==
            ['CULTO','CORES','RESSONÂNCIA','MOVIMENTOS','MOVIMENTO AVANÇADO'],
            'Ordem de abas divergente')

    scripts = {}
    for id, function in functions.items():
        for fv in function.findall('q:FixtureVal', ns):
            fx = int(fv.get('ID'))
            require(fx in fixtures, 'Fixture de cena inexistente')
            values = list(map(int, fv.text.split(',')))
            require(len(values) % 2 == 0, 'FixtureVal inválido')
            require(len(values[::2]) == len(set(values[::2])), 'Canal de cena repetido')
            require(all(0 <= c < int(text(fixtures[fx], 'Channels')) for c in values[::2]), 'Canal de cena fora do modo')
            require(all(0 <= v <= 255 for v in values[1::2]), 'Valor DMX inválido')
            require(fx not in MOVES, 'Cena atua em MOVE manual')
            require(fx not in MIRROR, 'Cena compete com a saída da Ressonância')
            if fx in range(516, 520) and id != 898:
                require(dict(zip(values[::2], values[1::2])).get(4, 0) == 0,
                        'Cena escreve branco fora do controle dedicado: ' + str(id))
            if function.get('BlendMode') == 'Mask':
                require(values[::2] == [0], 'Ritmo escreve em canais além do dimmer total')
        for step in function.findall('q:Step', ns):
            require(int(step.text) in functions, 'Passo aponta para função inexistente')
        if function.get('Type') == 'Script':
            require(function.get('Version')=='2','Script JavaScript sem Version2: '+str(id))
            code = '\n'.join(unquote(c.text or '') for c in function.findall('q:Command', ns))
            scripts[id] = code
            for target in re.findall(r'Engine\.(?:startFunction|stopFunction|isFunctionRunning|getFunctionAttribute|setFunctionAttribute)\(\s*(\d+)\s*[,)]', code):
                require(int(target) in functions, 'Referência de script inexistente')
            for fx, channel in re.findall(r'Engine.setFixture\(\s*(\d+)\s*,\s*(\d+)\s*[,)]', code):
                require(int(fx) in fixtures and int(channel) < int(text(fixtures[int(fx)], 'Channels')), 'Canal de script fora do modo')
    subprocess.run(['node', '-e', 'const s=JSON.parse(require("fs").readFileSync(0,"utf8"));for(const [id,code] of Object.entries(s)){try{new Function("Engine",code)}catch(e){throw Error(id+": "+e.message)}}'], input=json.dumps(scripts), text=True, check=True)
    require(int(engine.get('Autostart')) in functions, 'Autostart inexistente')
    require(scripts[643].count(SIGNAL.strip()) == 2 and
            SIGNAL.strip()+'route(i, current[i]);' in scripts[643] and
            SIGNAL.strip()+' operationWrite(fixtures[j],5,dimmer);' in scripts[643] and
            all(scripts[id].startswith(SIGNAL) for id in EXTENSION['emissores']),
            'Sinal manual ausente no roteador ou em um botão')
    scripts[643] = original_router(scripts[643])
    resonance_source = motor_source()
    require(scripts[960].endswith(resonance_source.rstrip()), 'Fonte da Ressonância diverge da função 960')
    by_id = dict(zip(ids, widgets))
    palettes = json.loads((BASE/'ressonancia/paletas/biblioteca.json').read_text(encoding='utf-8'))
    require('var resonancePalettes = ' + json.dumps(palettes['paletas']) + ';' in scripts[960],
            'Receitas das paletas divergem do motor embarcado')
    for choice, recipe in enumerate([palettes['original'], *palettes['paletas']]):
        button = by_id[2710 + choice]
        require(button.getparent().get('ID') == '2600'
                and button.get('Caption').split(maxsplit=1) == [str(choice), recipe['nome']]
                and button.find('q:Function', ns).get('ID') == str(983 + choice)
                and f'Engine.setFunctionAttribute(982, 2, {choice});' in scripts[983 + choice],
                'Vínculo inválido da paleta ' + recipe['nome'])
    require(functions[992].get('Type') == 'EFX' and not functions[992].findall('.//q:Fixture', ns)
            and dict(by_id[2719].find('q:Adjust', ns).attrib) == {'Attribute':'4', 'Function':'992'},
            'Indicador da paleta deve usar apenas o EFX interno 992')
    checks.append('Nove opções de paleta e indicador interno conferidos')
    require(by_id[2700].getparent().get('ID') == by_id[2701].getparent().get('ID') == '2600'
            and by_id[2700].find('q:Function', ns).get('ID') == '981'
            and by_id[2701].findtext('q:SliderMode', namespaces=ns) == 'Adjust'
            and dict(by_id[2701].find('q:Adjust', ns).attrib) == {'Attribute': '4', 'Function': '982'},
            'Vínculo do toque ou do monitor BPM inválido')
    require(functions[982].get('Type') == 'EFX' and not functions[982].findall('.//q:Fixture', ns),
            'Monitor BPM deve permanecer sem aparelhos')
    require(text(fixtures[46], 'Universe') == '2' and text(fixtures[46], 'Address') == '176'
            and 'Engine.setFixture' not in scripts[981]
            and 'Engine.setFunctionAttribute(982, 6, stamp / 256)' in scripts[981]
            and 'setBPM' not in scripts[981] + scripts[960], 'Tap deve usar somente atributos internos')
    for code, command_id in enumerate([961,962,974,963,964,970,971,975,972,973,965], 1):
        require(f'Engine.setFunctionAttribute(982, 3, {code} +' in scripts[command_id],
                'Chamada de Ressonância inválida')
    for i in range(10):
        require(f'Engine.setFunctionAttribute(982, 3, {33+i} +' in scripts[1060+i]
                and by_id[2740+i].find('q:Function',ns).get('ID') == str(1060+i)
                and by_id[2750+i].find('q:Input',ns).get('Channel') == str([266,267,176,178,182,183,184,186,187,245][i]),
                'Chamada ou indicador da segunda coleção divergente')
    for code, command_id in enumerate(range(976, 981), 1):
        require(f'Engine.setFunctionAttribute(982, 5, {code})' in scripts[command_id],
                'Velocidade de Ressonância inválida')
    for page, frame in enumerate((1, 44, 210, 2600, 2100, 275)):
        widget = by_id[2702 + page]
        source = widget.find('q:Input', ns)
        require(widget.getparent().get('ID') == str(frame)
                and source.get('Universe') == '2' and source.get('Channel') == '185'
                and widget.find('q:Level', ns).get('HighLimit') == '5'
                and not widget.findall('q:Level/q:Channel', ns), 'Contador de toques inconsistente')
    checks.append('Tap BPM independente, monitor sem aparelhos, seis contadores e retomada manual')
    rhythm_scenes = [f for f in functions.values() if f.get('Type') == 'Scene' and f.get('Path') == 'Interno/Ritmos']
    require(all(f.get('Hidden', 'False') != 'True' for f in rhythm_scenes), 'Cenas ocultas perdem níveis quando o QLC+ salva o projeto')
    active_chasers = set(json.loads((BASE / 'wiki/console-nativa-audit.json').read_text())['chasers'].values())
    for chaser in [f for i, f in functions.items() if i in active_chasers]:
        levels = [int(v) for step in chaser.findall('q:Step', ns) for fv in functions[int(step.text)].findall('q:FixtureVal', ns) for v in fv.text.split(',')[1::2]]
        require(levels and max(levels) > min(levels), 'Ritmo sem variação de intensidade: ' + chaser.get('Name', ''))
    checks.append('Referências, passos, FixtureVals e sintaxe de todos os scripts; cenas fora dos MOVEs e máscaras somente no dimmer')
    for chase, expected in {239: 16, 353: 28, 544: 16, 584: 28}.items():
        steps = functions[chase].findall('q:Step', ns)
        require([int(step.get('Number')) for step in steps] == list(range(expected)), 'Varredura/cauda inclui passos de reserva')
    for button, sources in {198: (188, 189, 190, 191), 212: (96, 100, 104, 108)}.items():
        for fixture, source in zip(range(16, 20), sources):
            require(f'Engine.startFunction({source});' in scripts[button], 'Branco sem fonte esperada')
            val = functions[source].find(f'q:FixtureVal[@ID="{MIRROR[fixture]}"]', ns)
            fields = list(map(int, val.text.split(',')))
            channels = dict(zip(fields[::2], fields[1::2]))
            require(all(channels.get(i) == 255 for i in range(1, 4)), 'Branco sem RGB integral')
    white_slider = next(w for w in widgets if w.get('ID') == '2550')
    white_scene = functions[898]
    require(white_slider.getparent().get('ID') == '242'
            and not white_slider.findall('q:Level/q:Channel', ns)
            and white_slider.findtext('q:SliderMode', namespaces=ns) == 'Adjust'
            and dict(white_slider.find('q:Adjust', ns).attrib) == {'Attribute': '0', 'Function': '898'},
            'Barra Branco fora da função dedicada')
    require(white_scene.get('Type') == 'Scene'
            and [(fv.get('ID'), fv.text) for fv in white_scene.findall('q:FixtureVal', ns)]
            == [(str(MIRROR[fx]), '4,255') for fx in range(16, 20)], 'Barra Branco fora do CH5 dos quatro estrobos')
    checks.append('Varredura/cauda sem reservas, receitas RGB preservadas e CH5 dedicado à barra Branco')
    for widget in widgets:
        if E.QName(widget).localname=='Button' and widget.find('q:Action',ns) is not None and widget.find('q:Action',ns).text=='Toggle':
            require(widget.find('q:Function',ns) is not None,'Botão Toggle sem função: '+widget.get('ID'))
        for f in widget.findall('q:Function', ns):
            target = int(f.get('ID', f.text or str(INVALID)))
            require(target == INVALID or target in functions, 'Widget aponta para função inexistente')
        for channel in widget.findall('.//q:Level/q:Channel', ns):
            fx = int(channel.get('Fixture'))
            require(fx in fixtures and 0 <= int(channel.text) < int(text(fixtures[fx], 'Channels')), 'Slider aponta para canal inexistente')
            require(fx not in MIRROR, 'Slider compete com a saída da Ressonância')
        for adjust in widget.findall('q:Adjust', ns):
            require(int(adjust.get('Function')) in functions, 'Ajuste aponta para função inexistente')
    for id in range(383, 389):
        require(not functions[id].findall('q:FixtureVal', ns), 'Foco pendente contém posições')
    checks.append('Vínculos de botões, sliders, ajustes e seis focos vazios')

    readouts = [w for w in widgets if int(w.get('ID')) in [701 + move * 3 + axis for move in range(4) for axis in range(2)]]
    require(len(readouts) == 8, 'Faltam indicadores nativos Pan/Tilt')
    for widget in readouts:
        require(widget.get('Caption') in ['PAN (%)', 'TILT (%)'], 'Indicador fora da referência das cenas')
        require(not widget.findall('.//q:Channel', ns) and not widget.findall('q:Input', ns), 'Indicador ligado a canais DMX')
        require(widget.find('q:SliderMode', ns).get('ValueDisplayStyle') == 'Percentage', 'Indicador fora de porcentagem')
        target = int(widget.find('q:Adjust', ns).get('Function'))
        require(847 <= target <= 854 and functions[target].get('Type') == 'Script', 'Marcador de leitura inválido')
        require('setFixture' not in scripts[target] and 'startFunction' not in scripts[target], 'Marcador de leitura atua em equipamentos')
    require('var displayed = Math.round(axis===0?Math.max(0,Math.min(100,(53760-position)*100/20480))' in scripts[643], 'Indicadores devem usar a mesma referência percentual das cenas')
    require('function positionValues(p) { var x = Math.min(65280,' in scripts[643] and 'var y = Math.min(65280,' in scripts[643], 'Pan e Tilt devem usar coordenadas diretas, sem inversão adicional')
    require('var out = manualPosition(p);' in scripts[643], 'Pan manual deve ser invertido em torno de 170')
    require('positionFade.targets.push(positionValues(targets.slice' in scripts[643], 'Cenas não devem receber a inversão manual')
    require('var initialInput = [127,128,255,0]' in scripts[643], 'Centro deve manter Pan50%/Tilt100%')
    require('var pendingPowerSync=true;var powerTarget=0;' in scripts[643] and 'for(var boot=0;boot<4;boot++)Engine.setFixture([10,11,22,23][boot],5,0);' in scripts[643], 'MOVEs devem iniciar apagados mesmo após salvar acesos')
    require('function sceneTilt(' in scripts[643] and '4352+(v[2]*256+v[3])*28160/65280' in scripts[643] and '(position-4352)*100/28160' in scripts[643], 'Tilt deve ocupar todo o mapa e usar a referência relativa nas cenas e indicadores')
    require('function scenePan(' in scripts[643] and 'if(percent===50)return 43520' in scripts[643], 'Editor Pan50% deve chamar centro170')
    require('operationWrite(fixtures[m],5,powerTarget,700);' in scripts[643], 'ACENDER/APAGAR MOVEs devem usar fade fixo de700ms')
    require('var initialPosition = [170,0,127,0]' in scripts[643], 'Referência física inicial dos MOVEs incorreta')
    require('return (43520-v)*90/10240' in scripts[643] and 'return (v-32512)*100/28160' in scripts[643], 'Referências físicas DMX incorretas')
    for pad in root.findall('.//q:XYPad', ns):
        require(pad.get('InvertedAppearance', '0') == '0' and all(axis.get('Reverse', 'False') == 'False' for axis in pad.findall('q:Fixture/q:Axis', ns)), 'Pad com inversão adicional')
    checks.append('Oito leituras nativas percentuais sem canais DMX, ligadas apenas a marcadores sem saída')

    require(not {504, 2130, 2131, 2132, 2133, 2164}.intersection(by_id), 'Controles de estrobo dos MOVEs devem estar fora do painel')
    require(by_id[275].find('q:PIN', ns) is not None and bool(by_id[275].findtext('q:PIN', namespaces=ns)), 'Aba avançada sem PIN contra alterações acidentais')
    require(by_id[500].find('q:Multipage', ns).get('PagesNum') == '2', 'Movimento Avançado deve ter Efeitos e Posições')
    require(not {2350,2380,2381,2382}.intersection(by_id), 'Controles temporários ainda presentes')
    require((BASE/'marcacao/roteador.js').read_text() in scripts[643], 'Fonte de movimento diverge do roteador embarcado')
    require('positionTick();positionFeedback();' in scripts[643], 'Posições não integradas ao roteador')
    for page_index,page_id in enumerate([1,44,210,2100,275]):
        for channel in (0,2,3,4,5):
            monitor=by_id[2400+page_index*6+channel]
            require(monitor.getparent().get('ID')==str(page_id), 'Telemetria fora da página nativa')
            source=monitor.find('q:Input',ns)
            require(source.get('Universe')=='2' and source.get('Channel')==str(200+channel), 'Telemetria ligada a canal incorreto')
            require(not list(monitor.find('q:Level',ns)), 'Monitor de estado não pode escrever canais')
    outputs = engine.findall('q:InputOutputMap/q:Universe[@ID="2"]/q:Output', ns)
    require(all(o.get('Plugin') == 'Loopback' for o in outputs), 'Telemetria em saída física')
    for channel in range(206, 212):
        require(not root.findall(f'.//q:Input[@Universe="2"][@Channel="{channel}"]', ns),
                f'Entrada de operador no canal reservado de diagnóstico {channel+1}')
    require(text(fixtures[42],'Universe')=='2' and text(fixtures[42],'Address')=='200' and text(fixtures[42],'Channels')=='12', 'Banco de estado deve ser somente interno')
    for i in range(80):
        widget = by_id[800+i]; level = widget.find('q:Level', ns)
        require(level.get('LowLimit') == '0' and level.get('HighLimit') == '100', 'Posição fora de porcentagem')
        require(0 <= int(level.get('Value')) <= 100, 'Memória inválida')
        channel = level.find('q:Channel', ns)
        require(channel.get('Fixture') == '38' and int(channel.text) == (47+i if i<64 else 146+i-64), 'Memória sem vínculo correto')
    require(by_id[2100].get('Caption') == 'MOVIMENTOS', 'Falta página exclusiva das cenas')
    for frame, parent, count in [(3000, 1, 2), (3001, 44, 5), (3002, 2100, 3)]:
        require(by_id[frame].getparent() == by_id[parent], f'Quadro {frame} fora da aba')
        require(by_id[frame].find('q:Multipage', ns).get('PagesNum') == str(count),
                f'Seções incorretas no quadro {frame}')
    require(functions[1100].get('Type') == 'EFX' and not functions[1100].findall('.//q:Fixture', ns)
            and not root.findall('.//q:Adjust[@Function="1100"][@Attribute="6"]', ns),
            'Atributo de posição reservado ao roteador interno')
    require('Engine.getFunctionAttribute(1100,6)' in scripts[643] and
            not any('Engine.setFixture(41,8,' in code or 'Engine.setFixture(41,9,' in code
                    for code in scripts.values()), 'Barramento antigo de posição ainda ativo')
    for function in (*range(192,200),216,217):
        require('\n'.join(recover_router(function)) in scripts[function], f'Espera de partida desprotegida em {function}')
    position_buttons = [855,856,857,858,859,860,861,862,874,875,891]
    requests = {192:0, 193:10, 194:13, 195:17, 196:13, 197:17, 199:0, 217:0, 389:3, 890:4,
                **{1040+i:30+i for i in range(4)}}
    for function, command in requests.items():
        require(position_request(command) in scripts[function], f'Pedido de movimento incorreto em {function}')
    for i in range(11):
        button = by_id[900+i]
        # Centralizar fica disponível também durante coreografias e efeitos.
        parent = 2100 if i == 8 else 3002
        require(button.getparent() == by_id[parent] and button.get('Page', '0') == '0',
                f'Botão de foco {900+i} fora da seção esperada')
        require(button.find('q:Function', ns).get('ID') == str(position_buttons[i]), 'Botão de foco incorreto')
        require(position_request(10+i) in scripts[position_buttons[i]], 'Pedido de foco incorreto')
    require(all(step in scripts[643] for step in (
        'var base=scene===10?212:scene<8?47+scene*8:146+(scene-8)*8;',
        'for(var i=0;i<8;i++)levels.push(Math.max(0,Math.min(100,Engine.getChannelValue(2,base+i))))',
        'var levels=confirmedFocus(scene);', 'var percent=levels[move*2+axis];',
    )), 'Roteador não confirma os oito eixos da memória individual')
    require(by_id[720].find('q:Multipage',ns).get('PagesNum')=='11', 'Editor deve ter onze posições')
    for i in range(8):
        level=by_id[880+i].find('q:Level',ns);ch=level.find('q:Channel',ns)
        require(ch.get('Fixture')=='43' and ch.text==str(i) and level.get('HighLimit')=='100','Corredor sem memória persistente individual')
    require(all(id not in by_id for id in [616,617,618,619]),'Controles antigos de fade ainda presentes')
    require(all(int(speed.get(key,'0')) in [0,700] for speed in root.findall('.//q:Function/q:Speed',ns) for key in ['FadeIn','FadeOut']),'Fade padrão divergente')
    require('Math.random()'in scripts[643] and 'nextAt=now+625'in scripts[643] and 'randomMotion.last<0?11:10'in scripts[643],'Aleatório deve incluir onze destinos sem repetir imediatamente')
    require('duration:fromRandom?438:700' in scripts[643] and '/positionFade.duration' in scripts[643],'Fade aleatório438ms deve preservar chamadas manuais700ms')
    require(by_id[911].find('q:Function',ns).get('ID')=='890','Aleatório sem botão na operação')
    require('operationWrite(fixtures[initial],11,64)'in scripts[643],'Uniforme não inicializado')
    require('loadDegreeLimits' in scripts[643] and not any(i in by_id for i in range(600,616)), 'Limites em graus ausentes ou controles antigos presentes')
    for id, code in scripts.items():
        if functions[id].get('Path','').startswith('Ritmos/'):
            require('while (Engine.waitTime(120))' in code, 'Ritmo sem supervisão contínua')
    require(int(text(fixtures[38], 'Channels')) == 164, 'Controlador sem memória de limites em graus')
    for i in range(33):
        require(int(by_id[2004+i].find('q:Level/q:Channel', ns).text) == 111+i, 'Banco de limites sem vínculo correto')
    for move, pad in enumerate([283,287,291,295]):
        require(by_id[pad].getparent().get('ID') == str(2000+move), 'Pad fora do recorte sem barras de limites')
    checks.append('88 posições persistentes, onze focos em página própria e duas áreas de configuração, limites em graus e supervisores de ritmos contínuos')

    metadata = json.loads((BASE / 'wiki/console-nativa-audit.json').read_text())
    require(metadata['widgets'] == len(widgets) and metadata['functions'] == len(functions), 'Contagem da auditoria desatualizada')
    for key in ['cues', 'effects', 'group_commands']:
        require(all(id in functions for id in metadata[key].values()), 'Metadados apontam para função inexistente')
    selections=json.loads((BASE/'operacao/selecoes.json').read_text())
    require(len(selections['groups'])==9,'Seleções devem ter nove famílias')
    web=(BASE/'controle-web/estado.js').read_text(encoding='utf-8')
    require(json.dumps(selections['groups'],ensure_ascii=False,separators=(',',':')) in web,'Web diverge do mapa de seleções')
    require((BASE/'operacao/selecoes-roteador.js').read_text() in scripts[643],'Fonte de seleção diverge do roteador')
    signals = selections['signals']
    require(len(signals) == 9 and len(set(map(tuple, signals))) == 9 and signals[8] == [982,1],
            'As nove seleções precisam de atributos distintos e borda ligada a 982')
    require('var selectionSignals=' + json.dumps(signals,separators=(',',':')) + ';' in scripts[643],
            'Fontes de seleção divergentes no roteador')
    for bank, attribute in signals[:8]:
        require(bank in (968,969) and attribute in (1,2,5,6)
                and not functions[bank].findall('.//q:Fixture', ns)
                and not root.findall(f'.//q:Adjust[@Function="{bank}"][@Attribute="{attribute}"]', ns),
                'Pedido de seleção interfere no controle geral')
    for function, updates in selections['updates'].items():
        for group, value in updates.items():
            bank, attr = signals[int(group)]
            suffix = f'+(Engine.getFunctionAttribute({bank},{attr})<64?64:0)' if int(group) in (0,3) and value else ''
            require(f'Engine.setFunctionAttribute({bank},{attr},{value}{suffix});' in scripts[int(function)],
                    f'Seleção {group} divergente na função {function}')
    require(not any('Engine.setFixture(44,' in code for code in scripts.values()),
            'Emissor ainda usa banco antigo de seleções')
    for edit in json.loads((BASE/'calibracao/extensao-selecoes.json').read_text())['edits']:
        require(original_emitter(scripts[edit['id']], edit['id'])==edit['after'],'Emissor de seleção diverge do manifesto')
    for group in selections['groups']:
        for button in group['buttons']:
            require(by_id[button['widget']].find('q:Function',ns).get('ID')==str(button['function']),'Seleção aponta para função incorreta')
    for page,page_id in enumerate([1,44,210,2100,275]):
        for group in range(9):
            monitor=by_id[2500+page*9+group];source=monitor.find('q:Input',ns)
            require(monitor.getparent().get('ID')==str(page_id) and source.get('Universe')=='2' and source.get('Channel')==str(236+group),'Monitor de seleção incorreto')
            require(not list(monitor.find('q:Level',ns)),'Feedback de seleção não pode emitir DMX')
    for id in range(627,633):
        require('Engine.waitTime(80)' in scripts[id] and 'Engine.stopOnExit(false)' in scripts[id],'Borda sem persistência/tempo para consumir a fila')
        require(re.findall(r'Engine.startFunction\((\d+)\)', scripts[id]) == ['899'],
                'Botão de borda deve usar somente o seletor compartilhado')
    require((BASE/'operacao/borda-par.js').read_text().rstrip() == scripts[899],
            'Fonte do seletor de borda diverge do QXW')
    checks.append('Nove famílias de seleção compartilhadas,45 monitores somente de entrada e emissores conferidos')
    checks.append('Metadados atuais compatíveis com funções e widgets')
    if package is not None:
        with zipfile.ZipFile(package) as z:
            require(z.read(PROJECT.name) == PROJECT.read_bytes(), 'QXW do pacote desatualizado')
            manifest = json.loads(z.read('manifesto.json'))
            require(len(z.namelist()) == len(set(z.namelist())) and
                    set(z.namelist()) == {*manifest, 'manifesto.json'}, 'Lista de arquivos do pacote diverge do manifesto')
            for image in root.findall('.//q:Appearance/q:BackgroundImage', ns):
                relative = Path(image.text or '')
                if relative.parts[:2] != ('ressonancia', 'texturas'):
                    continue
                name = relative.as_posix()
                require(name in manifest and z.read(name) == (BASE / relative).read_bytes(),
                        'Textura ausente ou desatualizada no pacote: ' + name)
            for name, digest in manifest.items():
                require(sha256(z.read(name)).hexdigest() == digest, 'Hash do pacote inválido')
            for (manufacturer, model), (file, _, _) in profiles.items():
                name = (manufacturer + '-' + model).replace(' ', '-') + '.qxf'
                require(z.read(name) == file.read_bytes(), 'Perfil do pacote desatualizado')
        checks.append('Pacote de operação atual e íntegro por SHA-256')
    current_spec = importlib.util.spec_from_file_location('checkpoint_atual_ievva', BASE / 'verificacao/verificar-checkpoint-atual.py')
    current_checkpoint = importlib.util.module_from_spec(current_spec)
    current_spec.loader.exec_module(current_checkpoint)
    current_result = current_checkpoint.verify(PROJECT)
    checks.append(f"Loopback interno com {current_result['loopbackChannels']} canais e mapa de saída {current_result['outputMap']}")
    checks.append(f"{current_result['memoriasPreservadas']} memórias preservadas e {current_result['confirmacaoFisica']}")
    return {'success': True, 'sourceSHA256': sha256(PROJECT.read_bytes()).hexdigest(),
            'physicalOutput': False, 'kind': 'static', 'functions': len(functions),
            'widgets': len(widgets), 'profiles': len(profiles), 'scripts': len(scripts), 'checks': checks}


def _require(condition, message):
    if not condition:
        raise ValueError(message)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--saida', type=Path)
    parser.add_argument('--xsd', type=Path)
    parser.add_argument('--pacote', type=Path, help='verifica um ZIP somente se indicado')
    args = parser.parse_args()
    result = audit(E.XMLSchema(E.parse(str(args.xsd))) if args.xsd else None, args.pacote)
    if args.saida:
        args.saida.parent.mkdir(parents=True, exist_ok=True)
        args.saida.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(result, ensure_ascii=False, indent=2))
