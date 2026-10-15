'use strict';
// No command queue: reconnect only reads fresh state.
class QlcTransport {
  constructor(onState, onStatus) { this.generation = 0; this.onState = onState; this.onStatus = onStatus; this.pending = new Map(); this.ready = false; }
  close() {
    this.generation++;
    this.ready = false;
    clearInterval(this.timer);
    for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(Error('Conexão encerrada')); }
    this.pending.clear();
    if (this.ws) { this.ws.onclose = null; this.ws.close(); }
    this.onStatus(false, 'Desconectado. Controles bloqueados.');
  }
  query(command) {
    const key = command;
    if (this.pending.has(key)) return Promise.reject(Error('Consulta em andamento'));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(key); reject(Error('QLC+ sem resposta')); }, 2500);
      this.pending.set(key, { resolve, reject, timer });
      this.ws.send(`QLC+API|${command}`);
    });
  }
  async connect(url) {
    this.close();
    const generation = this.generation;
    this.onStatus(false, 'Conectando e conferindo console…');
    try {
      const target = new URL(url);
      if (!['ws:', 'wss:'].includes(target.protocol)) throw Error('Use ws:// ou wss://');
      const ws = this.ws = new WebSocket(target);
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Tempo de conexão excedido')), 4000);
        ws.onopen = () => { clearTimeout(timer); resolve(); };
        ws.onerror = () => { clearTimeout(timer); reject(Error('Falha ao conectar')); };
      });
      if (generation !== this.generation) { ws.close(); return; }
      ws.onclose = () => this.close();
      ws.onmessage = event => {
        const parts = String(event.data).split('|');
        for (const [key, p] of this.pending) {
          const prefix = `QLC+API|${key}|`;
          if (String(event.data).startsWith(prefix)) { clearTimeout(p.timer); this.pending.delete(key); p.resolve(parts.slice(prefix.split('|').length - 1)); break; }
        }
      };
      for (const [id, fid] of [[9,192],[12,193],[15,194],[18,195],[21,196],[24,197],[27,198],[30,199],[4,377]]) {
        const result = await this.query(`getWidgetFunction|${id}`);
        if (Number(result[0]) !== fid) throw Error('Console incompatível: confira o projeto vigente');
      }
      const type = await this.query('getWidgetType|43');
      if (!type[0]?.includes('Slider')) throw Error('Barra geral incompatível');
      const poll = async () => {
        try {
          const value = Number((await this.query('getWidgetStatus|43'))[0]);
          if (!Number.isInteger(value) || value < 0 || value > 255) throw Error('Nível inválido');
          this.onState(value);
          this.ready = true;
          this.onStatus(true, 'Conectado ao QLC+ · nível sincronizado');
        } catch (error) { this.close(); this.onStatus(false, error.message); }
      };
      await poll();
      if (this.ready) this.timer = setInterval(poll, 750);
    } catch (error) { if (generation === this.generation) { this.close(); this.onStatus(false, error.message); } }
  }
  send(id, value) {
    if (!this.ready || this.ws?.readyState !== WebSocket.OPEN) throw Error('Sem conexão. Comando descartado.');
    if (![4,9,12,15,18,21,24,27,30,43].includes(id)) throw Error('Controle indisponível');
    this.ws.send(`${id}|${value}`);
  }
}
