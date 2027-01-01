// Um único retorno, compartilhado pelos clientes e válido só nesta sessão.
// Guardar ao sair da partitura evita gravar cada passo de um fader no histórico.
function stageMemory(signal) {
    return {signal:signal, previous:null, settings:-1, feedback:-1};
}
function stageStyle() {
    var style=Engine.getFunctionAttribute(1100,5);
    return style>=0 && style<=4 && style===Math.floor(style) ? style : 0;
}
function stageSnapshot() {
    if (resonanceMode<10) return null;
    return {mode:resonanceMode, palette:palette.id,
        expression:Engine.getFunctionAttribute(1100,2), style:stageStyle(),
        speed:tap.period ? -1 : speedLevels.indexOf(tap.manual)};
}
function rememberStage() {
    if (resonanceMode>=10) memory.previous=stageSnapshot();
}
function takeStageMemory(blocked) {
    var signal=Engine.getFunctionAttribute(1100,1);
    if (memory.signal===signal) return null;
    // Consumir inclusive comandos recusados. Não repetir após Blackout ou
    // recuperar outra composição se um segundo cliente já alterou o palco.
    memory.signal=signal;
    var slot=memory.previous;
    if (blocked || !slot || slot.mode===resonanceMode || signal%16!==slot.mode-9) return null;
    memory.previous=stageSnapshot();
    Engine.setFunctionAttribute(982,2,slot.palette);
    Engine.setFunctionAttribute(1100,2,slot.expression);
    Engine.setFunctionAttribute(1100,5,slot.style);
    // Preservar o TAP em curso, inclusive o primeiro toque de uma medição.
    if (slot.speed>=0 && !tap.period && !tap.times.length)
        Engine.setFunctionAttribute(982,5,slot.speed);
    return slot;
}
function stageMemoryFeedback(expressionTarget) {
    // Últimos dois bytes livres do banco 45, U3 247–248. Zero no primeiro
    // byte indica que ainda não há leitura. Uma amostra traz os dois ajustes.
    var settings=1+Math.round(expressionTarget/5)+21*stageStyle();
    var slot=memory.previous;
    var previous=slot && slot.mode!==resonanceMode ? 1+(slot.mode-10)*9+slot.palette : 0;
    // U3/248 preserva os destinos 0–90 nos sete bits inferiores.
    if (front.enabled) previous += 128;
    if (settings!==memory.settings) {
        Engine.setFixture(45,10,settings);
        memory.settings=settings;
    }
    if (previous!==memory.feedback) {
        Engine.setFixture(45,11,previous);
        memory.feedback=previous;
    }
}
