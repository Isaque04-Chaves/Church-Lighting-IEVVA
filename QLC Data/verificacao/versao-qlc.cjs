// Antes de enviar comandos, confirme a versão da instância de ensaio.
module.exports = async function versaoQLC(port) {
    const response = await fetch(`http://127.0.0.1:${port}/vc.json`, {signal: AbortSignal.timeout(5000)});
    if (!response.ok) throw Error('Falha ao consultar a console: HTTP ' + response.status);
    const version = (await response.json()).app?.version;
    if (!['5.2.2', '5.3.1'].includes(version)) throw Error('QLC+ não homologado: ' + version);
    return 'QLC+ ' + version;
};
