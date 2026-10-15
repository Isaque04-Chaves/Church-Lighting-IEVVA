// Executa culto.js com adaptação da API h; Holyrics real continua pendente.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const outputOption = process.argv.indexOf('--saida');
const reportDir = outputOption < 0 ? __dirname : path.resolve(process.argv[outputOption + 1]);
fs.mkdirSync(reportDir, { recursive: true });
const source = fs.readFileSync(path.join(__dirname, 'culto.js'), 'utf8');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const report = { at: new Date().toISOString(), engine: 'QLC+ 5.2.2 Linux',
    holyricsRuntime: false, physicalOutput: false, checks: [], status: 'running' };
const pass = name => { report.checks.push(name); console.log('PASS ' + name); };

function runtime(factory, timeout = 5000, onLog = () => {}) {
    const globals = new Map();
    const context = vm.createContext({ h: {
        ws: factory,
        setTimeout: (fn, ms) => setTimeout(fn, Math.min(ms, timeout)),
        clearTimeout,
        getGlobal: (key, fallback = null) => globals.has(key) ? globals.get(key) : fallback,
        setGlobal: (key, value) => globals.set(key, value),
        getGlobalAndSet: (key, fallback, value) => {
            const old = globals.has(key) ? globals.get(key) : fallback;
            globals.set(key, value); return old;
        },
        notificationWarning: () => {},
        log: onLog
    } });
    vm.runInContext(source, context);
    const module = { id: 'test-module', settings: {}, repaintPanel() {}, openSettings() {} };
    context.startup(module);
    return { context, module, globals };
}
function invoke(cena, factory, timeout = 5000) {
    return new Promise((resolve, reject) => {
        const watchdog = setTimeout(() => reject(Error('Script não terminou')), timeout + 1000);
        const { context, module } = runtime(factory, timeout, text => {
            if (/MANUAL:|AUTOMÁTICO:/.test(text)) return;
            clearTimeout(watchdog); resolve(text);
        });
        try {
            assert.equal(context.info().id, 'ievva.qlc.culto');
            const actions = context.actions(module);
            assert.equal(actions.length, 11);
            const id = { 'LUZ BRANCA': 'luz_branca' }[cena] || cena.toLowerCase();
            const action = actions.find(a => a.id === id);
            if (action) action.action({});
            else context.solicitar(module, cena, false, false);
        }
        catch (e) { clearTimeout(watchdog); reject(e); }
    });
}

function fakeFactory(options, sent) {
    return (receiver, cacheID, model) => {
        const client = {
            close() { model.on_close({ source: client }); },
            send(msg) {
                sent.push(msg);
                if (options.sendError) throw Error('Falha de envio');
                if (options.disconnect) { model.on_close({ source: client }); return; }
                if (options.silent) return;
                if (msg.endsWith('getFunctionsList')) {
                    queueMicrotask(() => model.on_message('QLC+API|getFunctionsList|' +
                        (options.map || '192|RECEPCAO|193|LOUVOR|194|PREGACAO|195|ORACAO|196|AVISOS|197|ENCERRAMENTO|198|LUZ BRANCA')));
                } else if (msg.includes('getFunctionType')) {
                    queueMicrotask(() => model.on_message('QLC+API|getFunctionType|' + (options.type || 'Script')));
                }
            }
        };
        queueMicrotask(() => model.on_open({ source: client }));
        return client;
    };
}

async function faults() {
    for (const [name, options] of [
        ['mapa incompatível', { map: '192|OUTRA CENA' }],
        ['tipo incompatível', { type: 'Scene' }],
        ['sem resposta', { silent: true }],
        ['conexão interrompida', { disconnect: true }],
        ['falha no envio', { sendError: true }]
    ]) {
        const sent = [];
        assert.match(await invoke('RECEPCAO', fakeFactory(options, sent), 80), /FALHA/);
        assert(!sent.some(s => s.includes('setFunctionStatus')));
        pass(name + ': sem acionamento ou reenvio');
    }
    await assert.rejects(invoke('APAGAR LUZES', () => { throw Error('Não deveria conectar'); }), /Cena inválida/);
    pass('comando fora do escopo rejeitado');
    const sent = [];
    assert.match(await invoke('TESTE', fakeFactory({}, sent)), /Nenhuma cena acionada/);
    assert.equal(sent.length, 1);
    pass('TESTE consulta sem acionar');
}

async function controls() {
    const sent = [], logs = [];
    const r = runtime(fakeFactory({}, sent), 100, text => logs.push(text));
    const { context: c, module: m } = r;
    const actions = () => c.actions(m);
    const action = id => actions().find(a => a.id === id).action({});
    const trigger = title => c.triggers(m)[0].action({ title });
    const commands = () => sent.filter(x => x.includes('setFunctionStatus'));
    assert.equal(c.triggers(m).length, 1);
    assert.equal(c.triggers(m)[0].item, 'any_title_subitem');
    assert.equal(c.triggers(m)[0].when, 'displaying');
    trigger('RECEPÇÃO'); assert.equal(sent.length, 0);
    action('modo_auto'); assert.equal(sent.length, 0);
    pass('inicia MANUAL; ativar AUTOMÁTICO não envia cena; sem eventos de música');
    trigger('  recepção  '); await sleep(20);
    assert.deepEqual(commands(), ['QLC+API|setFunctionStatus|192|1']);
    trigger('RECEPCAO'); assert.equal(commands().length, 1);
    pass('momento normaliza acentos/espaços e subitens repetidos não reenviam');
    c.put(m, 'cooldown', 0);
    m.settings.titulo_pregacao = 'Mensagem'; m.settings.cena_pregacao = 'ORACAO';
    trigger('Mensagem'); await sleep(20);
    assert.equal(commands().at(-1), 'QLC+API|setFunctionStatus|195|1');
    pass('título e cena do momento configuráveis sem editar código');
    const count = commands().length;
    trigger('Sem correspondência'); trigger('Música qualquer'); await sleep(20);
    assert.equal(commands().length, count);
    action('modo_manual'); trigger('LOUVOR'); assert.equal(commands().length, count);
    c.put(m, 'cooldown', 0); action('recepcao'); await sleep(20);
    assert.equal(c.get(m, 'auto', true), false);
    assert.equal(commands().at(-1), 'QLC+API|setFunctionStatus|192|1');
    pass('MANUAL bloqueia momentos; botões de cena assumem controle manual');
    assert.equal(c.statusConexao(m).description, 'ONLINE');
    c.put(m, 'connection', { estado: 'ONLINE', receiver: 'QLC_IEVVA', at: Date.now() - 13000 });
    assert.equal(c.statusConexao(m).description, 'NÃO VERIFICADO');
    let chosen;
    c.h.ws = (receiver, cache, model) => { chosen = receiver; return fakeFactory({}, sent)(receiver, cache, model); };
    m.settings.receiver = 'receptor-alternativo';
    c.loops(m)[0].action({}); await sleep(20);
    assert.equal(chosen, 'receptor-alternativo');
    assert.equal(c.statusConexao(m).description, 'ONLINE');
    assert.equal(commands().length, count + 1);
    pass('monitor consulta sem acionar, indica ONLINE e expira; receptor editável');
    m.settings.titulo_avisos = 'Mensagem';
    assert.throws(() => action('modo_auto'), /Título repetido/);
    assert.equal(c.get(m, 'auto', true), false);
    pass('configuração ambígua rejeitada antes de ativar automação');

    const pending = [], late = [];
    const deferred = (receiver, cache, model) => {
        const client = { close() {}, send(msg) {
            late.push(msg);
            if (msg.endsWith('getFunctionsList')) queueMicrotask(() => model.on_message(
                'QLC+API|getFunctionsList|192|RECEPCAO|193|LOUVOR|194|PREGACAO|195|ORACAO|196|AVISOS|197|ENCERRAMENTO|198|LUZ BRANCA'));
            if (msg.includes('getFunctionType')) pending.push(() => model.on_message('QLC+API|getFunctionType|Script'));
        } };
        queueMicrotask(() => model.on_open({ source: client })); return client;
    };
    const d = runtime(deferred, 100);
    d.context.definirModo(d.module, true);
    d.context.momento(d.module, 'RECEPÇÃO'); await sleep(10);
    assert.equal(pending.length, 1);
    d.context.definirModo(d.module, false); pending[0](); await sleep(10);
    assert(!late.some(x => x.includes('setFunctionStatus')));
    pass('mudança para MANUAL cancela envio automático ainda em validação');

    const dropped = [], opt = { silent: true };
    const e = runtime(fakeFactory(opt, dropped), 40);
    e.context.definirModo(e.module, true);
    e.context.momento(e.module, 'RECEPÇÃO');
    e.context.momento(e.module, 'LOUVOR');
    await sleep(70);
    assert.equal(dropped.filter(x => x.endsWith('getFunctionsList')).length, 1);
    assert.equal(e.context.statusConexao(e.module).description, 'FALHA');
    opt.silent = false;
    e.context.loops(e.module)[0].action({}); await sleep(20);
    e.context.momento(e.module, 'LOUVOR'); await sleep(20);
    assert(!dropped.some(x => x.includes('setFunctionStatus')));
    assert.equal(e.context.statusConexao(e.module).description, 'ONLINE');
    pass('operação concorrente descartada; falha/retomada não repete momento pendente');
    e.context.startup(e.module);
    assert.equal(e.context.get(e.module, 'auto', true), false);
    pass('reinício do módulo retorna a MANUAL');
}

async function engine() {
    const args = process.argv.slice(2);
    if (args.includes('--unit-only')) return;
    const port = args[args.indexOf('--port') + 1];
    const workspace = args[args.indexOf('--workspace') + 1];
    assert(args.includes('--port') && /^\d+$/.test(port), 'Informe --port');
    assert(args.includes('--workspace') && workspace, 'Informe --workspace da cópia carregada');
    report.sourceWorkspaceSHA256 = createHash('sha256').update(fs.readFileSync(
        path.join(__dirname, '../../QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw'))).digest('hex');
    report.testWorkspaceSHA256 = createHash('sha256').update(fs.readFileSync(workspace)).digest('hex');
    execFileSync('python3', ['-c',
        "import sys,xml.etree.ElementTree as E; r=E.parse(sys.argv[1]).getroot(); n={'q':'http://www.qlcplus.org/Workspace'}; assert all(u.get('ID')=='2' and c.get('Plugin')=='Loopback' and c.get('Line')=='0' for u in r.findall('.//q:InputOutputMap/q:Universe',n) for c in u if c.tag.rsplit('}',1)[-1] in ['Input','Output','Feedback'])", workspace]);
    pass('arquivo indicado sem saída física; somente Loopback interno permitido');
    const url = `ws://127.0.0.1:${port}/qlcplusWS`;
    const transmissions = [];
    const factory = (receiver, cacheID, model) => {
        const ws = new WebSocket(url);
        const client = { send: msg => { transmissions.push(msg); ws.send(msg); }, close: () => ws.close() };
        ws.onopen = () => model.on_open({ source: client });
        ws.onmessage = evt => model.on_message(String(evt.data));
        ws.onerror = () => model.on_error({ error: 'WebSocket Node' });
        ws.onclose = () => model.on_close({ source: client });
        return client;
    };
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let pending;
    ws.onmessage = evt => {
        const text = String(evt.data);
        if (pending && text.startsWith(pending.prefix)) {
            const p = pending; pending = null; clearTimeout(p.timer); p.resolve(text);
        }
    };
    function query(text) {
        return new Promise((resolve, reject) => {
            pending = { prefix: text.split('|').slice(0, 2).join('|') + '|', resolve,
                timer: setTimeout(() => { pending = null; reject(Error('Timeout ' + text)); }, 4000) };
            ws.send(text);
        });
    }
    async function values() {
        const data = (await query('QLC+API|getChannelsValues|1|1|376')).split('|').slice(2);
        const result = [];
        for (let i = 0; i < data.length; i += 4) result[Number(data[i]) - 1] = Number(data[i + 1]);
        return result;
    }
    async function click(id) { ws.send(id + '|255'); await sleep(1900); }
    const m = JSON.parse(fs.readFileSync(path.join(__dirname, '../../QLC Data/wiki/console-nativa-audit.json')));
    const moves = Object.keys(m.pads).map(Number);
    try {
        assert.match(await invoke('TESTE', factory), /Nenhuma cena acionada/);
        pass('consulta do protótipo no motor real');
        // Níveis não máximos tornam a verificação de preservação significativa.
        for (const group of ['GERAL', ...Object.keys(m.groups)]) ws.send(m.sliders[group] + '|255');
        for (const fx of Object.values(m.groups).flat()) ws.send((m.sliders[fx] ?? m.sliders.PAR) + '|157');
        ws.send('VC_PAGE|3');
        for (const fx of moves) ws.send(m.sliders[fx] + '|157');
        await sleep(150);
        await click(m.buttons[m.manual][0]);
        for (const [index, fx] of moves.entries()) {
            ws.send(m.pads[fx] + '|XYPAD|' + (61.5 + index) + '|' + (191.25 + index));
        }
        await sleep(200);
        const positions = await values();
        for (const [index, fx] of moves.entries()) {
            const address = m.addresses[fx];
            assert.deepEqual(positions.slice(address, address + 4), [193 - index, 128, 63 - index, 192]);
        }
        pass('direções de teste distintas com bytes finos, somente no motor sem saída');
        const expectedByScene = {};
        for (const [scene, button] of Object.entries({ RECEPCAO: 9, LOUVOR: 12, PREGACAO: 15,
            ORACAO: 18, AVISOS: 21, ENCERRAMENTO: 24, 'LUZ BRANCA': 27 })) {
            await click(button);
            const expected = await values();
            expectedByScene[scene] = expected;
            await click(scene === 'LOUVOR' ? 9 : 12);
            const before = await values();
            assert.match(await invoke(scene, factory), /comando enviado/);
            await sleep(1900);
            const after = await values();
            assert.deepEqual(after, expected, scene + ': resultado difere do botão nativo');
            for (const fx of Object.values(m.groups).flat()) {
                const address = m.addresses[fx];
                assert.equal(after[address], before[address], scene + ': intensidade incorreta');
            }
            for (const fx of moves) {
                const address = m.addresses[fx];
                assert.deepEqual(after.slice(address, address + 14), before.slice(address, address + 14), scene + ': MOVE manual alterado');
            }
            assert.match(await invoke(scene, factory), /comando enviado/);
            await sleep(1900);
            assert.deepEqual(await values(), expected, scene + ': repetição mudou resultado');
            pass(scene + ': igual ao botão nativo, preserva níveis/direção e aceita repetição');
        }
        const rehearsal = JSON.parse(fs.readFileSync(path.join(__dirname, 'ensaio-culto.json')));
        const r = runtime(factory);
        const c = r.context, module = r.module;
        const stages = [];
        const sentCommands = () => transmissions.filter(x => x.includes('setFunctionStatus'));
        transmissions.length = 0;
        c.actions(module).find(a => a.id === 'modo_auto').action({});
        assert.equal(transmissions.length, 0);
        for (const stage of rehearsal.sequencia) {
            c.triggers(module)[0].action({ title: stage.momento, subitem: {} });
            await sleep(1900);
            assert.deepEqual(await values(), expectedByScene[stage.cena], stage.momento + ': cena incorreta no ensaio');
            const count = sentCommands().length;
            c.triggers(module)[0].action({ title: stage.momento, subitem: {} });
            await sleep(50);
            assert.equal(sentCommands().length, count, 'subitem repetiu a cena');
            stages.push({ momento: stage.momento, cena: stage.cena, result: 'passed' });
        }
        assert.equal(sentCommands().length, 6);
        pass('ensaio completo: seis momentos em sequência, sem repetição por subitem');
        c.actions(module).find(a => a.id === 'modo_manual').action({});
        const count = sentCommands().length;
        c.triggers(module)[0].action({ title: 'LOUVOR' }); await sleep(50);
        assert.equal(sentCommands().length, count);
        c.actions(module).find(a => a.id === 'luz_branca').action({}); await sleep(1900);
        assert.deepEqual(await values(), expectedByScene['LUZ BRANCA']);
        c.actions(module).find(a => a.id === 'modo_auto').action({});
        assert.equal(sentCommands().length, count + 1);
        c.triggers(module)[0].action({ title: 'ENCERRAMENTO' }); await sleep(1900);
        assert.deepEqual(await values(), expectedByScene.ENCERRAMENTO);
        pass('ensaio completo: tomada manual, LUZ BRANCA e retomada automática explícita');
        fs.writeFileSync(path.join(reportDir, 'ensaio-resultado.json'), JSON.stringify({
            at: new Date().toISOString(), physicalOutput: false, holyricsRuntime: false,
            engine: 'QLC+ 5.2.2 Linux', status: 'passed', stages,
            manualOverride: 'passed', explicitResume: 'passed'
        }, null, 2) + '\n');
    } finally { ws.close(); }
}

(async () => {
    try { await faults(); await controls(); await engine(); report.status = 'passed'; }
    catch (e) { report.status = 'failed'; report.error = String(e.stack || e); process.exitCode = 1; console.error(e); }
    fs.writeFileSync(path.join(reportDir, 'validacao.json'), JSON.stringify(report, null, 2) + '\n');
})();
