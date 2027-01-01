/* Adaptador do WebAccess 5.3.1. Usa somente a conexão e a reconexão nativas.
 * Nenhuma preferência de apresentação é transmitida à mesa. */
const nativeSetStatus = setStatus;
const nativeSendMessage = sendMessage;
const nativeHandleSocketMessage = handleSocketMessage;
let lastResponseAt = 0;
// VC_PAGE altera a página nativa e reconstrói seus itens QML. Cada navegador
// navega localmente; valores/comandos dos equipamentos continuam compartilhados.
sendMessage = function (message) {
  if (message.startsWith('VC_PAGE|')) return;
  if ((!operatorCompatible || vcRoot.inert) && message !== 'QLC+API|isProjectLoaded') return;
  return nativeSendMessage(message);
};
handleSocketMessage = function (event) {
  if (event.currentTarget && event.currentTarget !== state.socket) return;
  const data = event.data;
  if (typeof data !== 'string') return;
  lastResponseAt = performance.now();
  if (data.startsWith('VC_PAGE|')) return;
  // Os quadros de monitoramento são grandes. Decodifique-os apenas uma vez.
  if (data.startsWith('QLC+API|getChannelsValues|')) {
    const fields = data.split('|');
    if (fields.length === 10 && fields[2] === '247' && fields[6] === '248') composicao.receive(fields);
    else palco.receive(fields);
    return;
  }
  if (data.startsWith('QLC+API|getFunctionStatus|')) {
    palco.showBlackout(data.endsWith('|Running'));
    return;
  }
  const [source, command, raw] = data.split('|', 3);
  if (command === 'SLIDER') {
    const property = receiveResonance(Number(source), raw);
    if (property) refreshResonanceValue(property);
  }
  if (source === 'FUNCTION') {
    if (command === '967') palco.showBlackout(raw === 'Running');
    if (raw === 'Running') {
      if (command === '377') releaseAccent();
      if (command === '1152' || command === '1153') composicao.invalidate();
      const setting = performanceFor(Number(command));
      if (setting) {
        composicao.invalidate();
        confirmPerformance(setting, Number(command)-setting.base);
      }
    }
  }
  const widget = state.widgets[source];
  const monitor = operatorStatusMessage(source, command, raw, widget);
  // Indicadores internos ocultos: guarde a leitura sem redesenhar o fader.
  if (monitor && widget?.el.hidden && widget.knobState && !widget.updateClickAndGo) {
    widget.data.value = widget.knobState.value = Number(raw);
    return;
  }
  return nativeHandleSocketMessage(event);
};

function operatorConnected() {
  return state.socket?.readyState === WebSocket.OPEN;
}

function operatorReady() {
  return operatorConnected() && operatorCompatible && !vcRoot.inert;
}

function liveCommand(id, active=true) {
  if (!operatorReady()) return false;
  sendMessage('QLC+API|setFunctionStatus|' + id + (active ? '|1' : '|0'));
  return true;
}

function readChannels(universe, start, count) {
  sendMessage(['QLC+API','getChannelsValues',universe,start,count].join('|'));
}

function readBlackout() {
  sendMessage('QLC+API|getFunctionStatus|967');
}

// O RGBW manual pertence ao espelho U5, nunca à saída física.
function writeMirror(channels, rgba) {
  channels.forEach((channel,i) => sendMessage('CH|' + (2048+channel) + '|' + rgba[i%4]));
}

function resetMirror(channels) {
  for (const channel of channels) sendMessage('QLC+API|sdResetChannel|' + (2048+channel));
}

// O palco já consulta a mesa a cada 1,5 s ou menos. Quatro períodos sem
// nenhuma resposta indicam um socket travado, mesmo que ainda conste OPEN.
function checkOperatorLink() {
  if (document.hidden || !operatorCompatible || !operatorConnected()) return;
  if (performance.now() - lastResponseAt < 6000) return;
  const socket = state.socket;
  const reconnect = socket.onclose;
  // Não espere a confirmação de fechamento de uma rede sem resposta.
  // Preserve o único caminho de reconexão do WebAccess 5.3.1.
  socket.onmessage = socket.onerror = socket.onclose = null;
  socket.close();
  reconnect.call(socket);
  connectionNotice('Sem resposta da mesa. Reconectando…');
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) lastResponseAt = performance.now();
});

// O JSON pode chegar depois de uma queda, quando outro socket já está aberto.
// Somente a leitura mais recente da conexão atual pode liberar os comandos.
let consoleRequest, consoleRetry, retryDelay = 1000;
function cancelConsoleRequest() {
  clearTimeout(consoleRetry);
  consoleRequest?.abort();
  consoleRequest = null;
}
fetchVC = async function () {
  cancelConsoleRequest();
  if (!operatorConnected()) return;
  const socket = state.socket;
  const request = consoleRequest = new AbortController();
  const current = () => consoleRequest === request && socket === state.socket && operatorConnected();
  const timeout = setTimeout(() => request.abort(), 8000);
  try {
    const response = await fetch('/vc.json?ts=' + Date.now(), {signal: request.signal});
    if (!response.ok) throw Error('HTTP ' + response.status);
    const data = await response.json();
    if (!current()) return;
    if (!Array.isArray(data?.pages)) throw Error('Console incompleta');
    renderVC(data);
    retryDelay = 1000;
  } catch (error) {
    if (!current()) return;
    operatorCompatible = false;
    setStatus(true, 'Falha ao carregar o painel. Tentando novamente…');
    consoleRetry = setTimeout(fetchVC, retryDelay);
    retryDelay = Math.min(10000, retryDelay * 2);
  } finally {
    clearTimeout(timeout);
    if (consoleRequest === request) consoleRequest = null;
  }
};

setStatus = function (connected, message) {
  // A conexão nova precisa carregar e conferir o projeto antes de liberar a UI.
  lastResponseAt = performance.now();
  if (!connected) {
    cancelConsoleRequest();
    retryDelay = 1000;
    resetOperatorState();
    clearOperatorView();
  }
  nativeSetStatus(connected);
  renderConnection(connected, message);
};
