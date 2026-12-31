/* WebAccess 5.3.1 só expõe a fonte e as artes locais por CSS. O cache guarda
 * apenas os dados públicos das imagens e da fonte, nunca código ou estado. */
const recursos = (() => {
  // Catálogo gerado por incorporar-texturas.py.
  const packs = {"inter":{"version":"367b0c3074518a75","sizes":{"inter":214732}},"grade":{"version":"2ba2ec412332090c","sizes":{"rupture":15544,"ignition":9144,"echo":9008,"kaleido":7912,"pendulum":8464,"gravity":9748,"rain":16568,"horizon":9324,"ember":14572,"sanctum":9736}},"originais":{"version":"11b4f1f186e65c95","sizes":{"supernova":27204,"voltage":17944,"pulse":21800,"prisma":27112,"vortex":65184,"tidal":64132,"aurora":59544,"eden":13396,"nebula":61080,"glory":21204}}};
  const requested = new Set();
  const store = 'arquivos';
  const database = new Promise(resolve => {
    try {
      const request = indexedDB.open('ievva-recursos', 1);
      request.onupgradeneeded = () => request.result.createObjectStore(store);
      request.onblocked = request.onerror = () => resolve(null);
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
    } catch { resolve(null); }
  });

  // Se o armazenamento local estiver indisponível ou ocupado, use a folha
  // comum. Nenhuma das duas rotas bloqueia a conexão ou a operação da mesa.
  function lookup(name) {
    return new Promise(resolve => {
      const timeout = setTimeout(() => resolve(null), 150);
      function finish(result) {
        clearTimeout(timeout);
        resolve(result);
      }
      database.then(db => {
        if (!db) return finish(null);
        const read = db.transaction(store).objectStore(store).get(name);
        read.onsuccess = () => finish(read.result);
        read.onerror = () => finish(null);
      }).catch(() => finish(null));
    });
  }

  function valid(sizes, parts) {
    const lengths = Object.values(sizes);
    return Array.isArray(parts) && lengths.length === parts.length &&
      lengths.every((length,i) => typeof parts[i] === 'string' && parts[i].length === length &&
        /^[A-Za-z0-9+/]+={0,2}$/.test(parts[i]));
  }

  async function load(name) {
    if (requested.has(name)) return;
    requested.add(name);
    const {version,sizes} = packs[name];
    const font = name === 'inter';
    const cached = await lookup(name);
    if (cached?.version === version && valid(sizes,cached.parts)) {
      const sheet = document.createElement('style');
      sheet.textContent = font ?
        '@font-face { font-family: "Inter"; font-weight: 100 900; font-style: normal; font-display: swap; src: url("data:font/woff2;base64,' + cached.parts[0] + '"); }' :
        Object.keys(sizes).map((key,i) =>
          '[data-resonance="'+key+'"] { --resonance-texture: url("data:image/svg+xml;base64,' + cached.parts[i] + '"); }'
        ).join('\n');
      document.head.appendChild(sheet);
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'recursos-' + name + '.css?v=' + version;
    link.onload = async () => {
      try {
        const db = await database;
        if (!db) return;
        const parts = Array.from(link.sheet.cssRules, rule =>
          rule.style.getPropertyValue(font ? 'src' : '--resonance-texture').match(/;base64,([A-Za-z0-9+/=]+)/)?.[1]);
        if (valid(sizes,parts)) db.transaction(store,'readwrite').objectStore(store).put({version,parts},name);
      } catch { /* A folha já está aplicada, mesmo sem permissão de gravação. */ }
    };
    link.onerror = () => requested.delete(name);
    document.head.appendChild(link);
  }

  // O WebAccess inicia a conexão no evento load. Folhas opcionais lentas
  // não podem atrasá-lo. Ao remontar o painel só repetimos downloads falhos.
  function prepare(includeOriginals=false) {
    load('inter');
    load('grade');
    if (includeOriginals) load('originais');
  }
  window.addEventListener('load', () => prepare(), {once:true});
  return {prepare};
})();
