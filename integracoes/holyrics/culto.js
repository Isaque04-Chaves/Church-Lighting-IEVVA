// Holyrics 2.29.1 — cole o arquivo completo no editor de módulos.
// Sem gatilhos de música. Os momentos vêm dos títulos da programação.
var IEVVA_CENAS = { RECEPCAO: 192, LOUVOR: 193, PREGACAO: 194, ORACAO: 195,
    AVISOS: 196, ENCERRAMENTO: 197, 'LUZ BRANCA': 198 };
var IEVVA_MOMENTOS = [
    { id: 'recepcao', nome: 'RECEPÇÃO', cena: 'RECEPCAO' },
    { id: 'louvor', nome: 'LOUVOR', cena: 'LOUVOR' },
    { id: 'pregacao', nome: 'PREGAÇÃO', cena: 'PREGACAO' },
    { id: 'oracao', nome: 'ORAÇÃO', cena: 'ORACAO' },
    { id: 'avisos', nome: 'AVISOS', cena: 'AVISOS' },
    { id: 'encerramento', nome: 'ENCERRAMENTO', cena: 'ENCERRAMENTO' }
];

function info() {
    return { id: 'ievva.qlc.culto', name: 'IEVVA — Iluminação',
        description: 'Cenas, momentos do culto e controle manual. Inicia em MANUAL.',
        min_version: '2.29.1', available_in_main_window: true, available_in_bible_window: false };
}
function settings(module) {
    var arr = [{ id: 'receiver', name: 'Receptor WebSocket do QLC+', type: 'receiver',
        receiver: 'ws', description: 'Selecione o receptor já configurado para o QLC+.' }];
    for (var i = 0; i < IEVVA_MOMENTOS.length; i++) {
        var m = IEVVA_MOMENTOS[i];
        arr.push({ id: 'titulo_' + m.id, name: 'Título do momento: ' + m.nome,
            type: 'string', default_value: m.nome,
            description: 'Título da seção na programação. Vazio desativa esse momento.' });
        arr.push({ id: 'cena_' + m.id, name: 'Cena para ' + m.nome, type: 'string',
            allowed_values: nomesCenas(), default_value: m.cena });
    }
    return arr;
}
function nomesCenas() {
    return ['RECEPCAO', 'LOUVOR', 'PREGACAO', 'ORACAO', 'AVISOS', 'ENCERRAMENTO', 'LUZ BRANCA'];
}
function chave(module, item) { return 'ievva:' + (module.id || info().id) + ':' + item; }
function get(module, item, value) { return h.getGlobal(chave(module, item), value); }
function put(module, item, value) { h.setGlobal(chave(module, item), value); }
function config(module) {
    var s = module.settings || {};
    return { receiver: String(s.receiver || 'QLC_IEVVA'), settings: s };
}
function normalizar(texto) {
    return String(texto || '').replace(/^\s+|\s+$/g, '').toUpperCase()
        .replace(/[ÁÀÂÃÄ]/g, 'A').replace(/[ÉÈÊË]/g, 'E').replace(/[ÍÌÎÏ]/g, 'I')
        .replace(/[ÓÒÔÕÖ]/g, 'O').replace(/[ÚÙÛÜ]/g, 'U').replace(/Ç/g, 'C');
}
function momentos(module) {
    var s = config(module).settings, arr = [], vistos = {};
    for (var i = 0; i < IEVVA_MOMENTOS.length; i++) {
        var m = IEVVA_MOMENTOS[i];
        var titulo = s['titulo_' + m.id];
        if (titulo === null || typeof titulo === 'undefined') titulo = m.nome;
        titulo = normalizar(titulo);
        if (!titulo) continue;
        if (vistos[titulo]) throw new Error('Título repetido nas configurações: ' + titulo);
        vistos[titulo] = true;
        var cena = String(s['cena_' + m.id] || m.cena);
        if (!Object.prototype.hasOwnProperty.call(IEVVA_CENAS, cena)) throw new Error('Cena inválida: ' + cena);
        arr.push({ id: m.id, titulo: titulo, cena: cena });
    }
    return arr;
}
function registrar(module, texto, avisar) {
    h.log('IEVVA: ' + texto);
    if (avisar) h.notificationWarning('IEVVA: ' + texto, 5);
    if (module.repaintPanel) module.repaintPanel();
}
function definirModo(module, automatico) {
    put(module, 'auto', automatico);
    put(module, 'epoch', get(module, 'epoch', 0) + 1);
    put(module, 'ultimo_momento', null);
    registrar(module, automatico ? 'AUTOMÁTICO: aguardando o próximo momento.' :
        'MANUAL: gatilhos suspensos. Nenhuma cena foi enviada.', false);
}
function startup(module) {
    definirModo(module, false);
    put(module, 'busy', false);
    put(module, 'probe_busy', false);
    put(module, 'connection', null);
}
function shutdown(module) { definirModo(module, false); }
function conexao(module, estado, detalhe, receiver) {
    put(module, 'connection', { estado: estado, detalhe: detalhe,
        at: new Date().getTime(), receiver: receiver });
    if (module.repaintPanel) module.repaintPanel();
}
function statusConexao(module) {
    var c = get(module, 'connection', null);
    if (!c || c.receiver !== config(module).receiver || new Date().getTime() - c.at > 12000) {
        return { description: 'NÃO VERIFICADO', iconColor: '888888', hint: 'Clique para consultar o QLC+.' };
    }
    return { description: c.estado, iconColor: c.estado === 'ONLINE' ? '66BB6A' : 'EF5350', hint: c.detalhe };
}

// Cada consulta/acionamento possui sua conexão; não há fila nem reenvio.
function solicitar(module, cena, automatico, silencioso) {
    var cfg = config(module), consulta = cena === 'TESTE';
    if (!consulta && !Object.prototype.hasOwnProperty.call(IEVVA_CENAS, cena)) throw new Error('Cena inválida: ' + cena);
    if (automatico && !get(module, 'auto', false)) return false;
    var lock = consulta ? 'probe_busy' : 'busy';
    if (!consulta && new Date().getTime() < get(module, 'cooldown', 0)) {
        registrar(module, 'Acionamento ignorado: aguarde a conclusão da cena e tente novamente.', !automatico);
        return false;
    }
    if (h.getGlobalAndSet(chave(module, lock), false, true)) {
        if (!silencioso) registrar(module, 'Acionamento ignorado: existe uma operação em andamento. Não foi enfileirado.', !automatico);
        return false;
    }
    var epoch = get(module, 'epoch', 0), client = null, timer = null;
    var encerrado = false, etapa = 'lista', enviado = false;
    function vigente() { return !encerrado && (!automatico ||
        (get(module, 'auto', false) && get(module, 'epoch', 0) === epoch)); }
    function terminar(erro, cancelado) {
        if (encerrado) return;
        encerrado = true;
        if (timer !== null) h.clearTimeout(timer);
        put(module, lock, false);
        if (!cancelado) {
            var anterior = get(module, 'connection', null);
            conexao(module, erro ? 'FALHA' : 'ONLINE', erro || 'Mapa do projeto conferido.', cfg.receiver);
            if (!silencioso || (erro && (!anterior || anterior.estado !== 'FALHA' ||
                anterior.detalhe !== erro || anterior.receiver !== cfg.receiver))) registrar(module, erro ? 'FALHA — ' + erro :
                (enviado ? 'comando enviado para ' + cena + '. Confira a resposta no QLC+.' :
                    'comunicação e mapa de cenas conferidos. Nenhuma cena acionada.'), !!erro && !silencioso);
        } else if (!silencioso) registrar(module, 'Acionamento automático cancelado pela mudança de modo.', false);
        if (client !== null) { try { client.close(); } catch (ignore) {} }
    }
    function enviar(texto) {
        if (!vigente()) { terminar(null, true); return false; }
        client.send(texto);
        return true;
    }
    timer = h.setTimeout(function () {
        terminar('Sem resposta em 5 segundos. Confira QLC+, porta e receptor. Nada será reenviado.');
    }, 5000);
    try {
        client = h.ws(cfg.receiver, 'ievva-' + new Date().getTime() + '-' + Math.random(), {
            on_open: function (evt) {
                client = evt.source;
                if (!vigente()) { terminar(null, true); try { client.close(); } catch (ignore) {} return; }
                try { enviar('QLC+API|getFunctionsList'); } catch (e) { terminar(String(e)); }
            },
            on_message: function (message) {
                if (encerrado) return;
                if (!vigente()) { terminar(null, true); return; }
                try {
                    var p = String(message).split('|');
                    if (etapa === 'lista' && p[0] === 'QLC+API' && p[1] === 'getFunctionsList') {
                        var encontrados = {};
                        for (var i = 2; i + 1 < p.length; i += 2) encontrados[p[i]] = p[i + 1];
                        for (var nome in IEVVA_CENAS) {
                            if (Object.prototype.hasOwnProperty.call(IEVVA_CENAS, nome) &&
                                encontrados[String(IEVVA_CENAS[nome])] !== nome) {
                                terminar('Projeto incompatível: esperado ' + nome + ' no ID ' + IEVVA_CENAS[nome] + '.'); return;
                            }
                        }
                        if (consulta) { terminar(null, false); return; }
                        etapa = 'tipo';
                        enviar('QLC+API|getFunctionType|' + IEVVA_CENAS[cena]);
                    } else if (etapa === 'tipo' && p[0] === 'QLC+API' && p[1] === 'getFunctionType') {
                        if (p.length !== 3 || p[2] !== 'Script') { terminar('A cena selecionada não é uma função Script.'); return; }
                        if (!enviar('QLC+API|setFunctionStatus|' + IEVVA_CENAS[cena] + '|1')) return;
                        enviado = true;
                        put(module, 'cooldown', new Date().getTime() + 350);
                        terminar(null, false);
                    }
                } catch (e) { terminar(String(e)); }
            },
            on_error: function (evt) { terminar(String(evt.error || 'Erro WebSocket')); },
            on_close: function () { if (!encerrado) terminar('Conexão encerrada antes de completar o envio.'); }
        });
        if (encerrado && client !== null) { try { client.close(); } catch (ignore) {} }
    } catch (e) { terminar(String(e)); }
    return true;
}
function momento(module, titulo) {
    if (!get(module, 'auto', false)) return false;
    var lista;
    try { lista = momentos(module); } catch (e) { registrar(module, String(e), true); return false; }
    var nome = normalizar(titulo), encontrado = null;
    for (var i = 0; i < lista.length; i++) if (lista[i].titulo === nome) encontrado = lista[i];
    if (!encontrado) { put(module, 'ultimo_momento', null); return false; }
    if (get(module, 'ultimo_momento', null) === encontrado.id) return false;
    // Registra a entrada mesmo em caso de falha: próximos subitens não reenviam.
    put(module, 'ultimo_momento', encontrado.id);
    return solicitar(module, encontrado.cena, true, false);
}
function triggers(module) {
    return [{ id: 'momento_culto', when: 'displaying', item: 'any_title_subitem',
        action: function (evt) { momento(module, evt.title); } }];
}
function loops(module) {
    return [{ name: 'IEVVA — verificar conexão', delay: 5000,
        action: function () { solicitar(module, 'TESTE', false, true); } }];
}
function actions(module) {
    function cena(id, nome, valor) {
        return { id: id, name: nome, icon: 'lightbulb', action: function () {
            definirModo(module, false);
            solicitar(module, valor, false, false);
        } };
    }
    return [
        { id: 'teste', name: 'CONEXÃO / TESTE', icon: 'wifi',
            status: function () { return statusConexao(module); },
            action: function () { solicitar(module, 'TESTE', false, false); } },
        { id: 'modo_manual', name: 'MANUAL', icon: 'pan_tool',
            status: function () { return { active: !get(module, 'auto', false) }; },
            action: function () { definirModo(module, false); } },
        { id: 'modo_auto', name: 'AUTOMÁTICO', icon: 'auto_awesome',
            status: function () { return { active: get(module, 'auto', false) }; },
            action: function () { momentos(module); definirModo(module, true); } },
        { id: 'configuracoes', name: 'CONFIGURAÇÕES', icon: 'settings',
            action: function () { module.openSettings(); } },
        cena('recepcao', 'RECEPÇÃO', 'RECEPCAO'), cena('louvor', 'LOUVOR', 'LOUVOR'),
        cena('pregacao', 'PREGAÇÃO', 'PREGACAO'), cena('oracao', 'ORAÇÃO', 'ORACAO'),
        cena('avisos', 'AVISOS', 'AVISOS'), cena('encerramento', 'ENCERRAMENTO', 'ENCERRAMENTO'),
        cena('luz_branca', 'LUZ BRANCA', 'LUZ BRANCA')
    ];
}
