/* Subida y lectura de datos.
   - GitHub: el panel escribe data/marcador.json en la rama "datos" del repositorio
     (así no se reconstruye la web en cada pulsación) y la tele lo lee cada 2 s.
   - Demo: sin GitHub configurado, panel y tele se hablan dentro del mismo navegador. */
window.LT = window.LT || {};

(function () {
  const CLAVE_CFG = 'lt-github';
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };

  LT.cfgGitHub = function () {
    const base = (window.LT_CONFIG && window.LT_CONFIG.github) || {};
    const local = leer(CLAVE_CFG) || {};
    return { rama: 'datos', ruta: 'data/marcador.json', ...base, ...local };
  };
  LT.guardarCfgGitHub = function (cfg) { guardar(CLAVE_CFG, cfg); };

  function b64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  /* ---------- Modo demo (mismo navegador) ---------- */
  class SyncLocal {
    constructor() {
      this.tipo = 'demo';
      try { this.bc = new BroadcastChannel('lt-altomira'); } catch (e) { this.bc = null; }
    }
    publicar(obtener, ruta) {
      const obj = obtener();
      const k = 'lt-pub:' + (ruta || 'data/marcador.json');
      guardar(k, obj);
      if (this.bc) this.bc.postMessage({ ruta: ruta || 'data/marcador.json', obj });
      this.onEstado && this.onEstado('demo');
    }
    escuchar(cb) {
      const k = 'lt-pub:data/marcador.json';
      if (this.bc) this.bc.onmessage = (e) => { if (e.data && e.data.ruta === 'data/marcador.json') cb(e.data.obj); };
      window.addEventListener('storage', (e) => { if (e.key === k && e.newValue) { try { cb(JSON.parse(e.newValue)); } catch (x) {} } });
      const v = leer(k);
      if (v) cb(v);
      this.onEstado && this.onEstado('demo');
    }
  }

  /* ---------- GitHub ---------- */
  class SyncGitHub {
    constructor(cfg) {
      this.tipo = 'github';
      this.cfg = cfg;
      this.colas = {};      // ruta -> { obtener, enCurso, sha, timer }
      this.etag = null;
    }
    api(p) { return 'https://api.github.com/repos/' + this.cfg.owner + '/' + this.cfg.repo + p; }
    cab(extra) {
      const h = { 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(extra || {}) };
      if (this.cfg.token) h['Authorization'] = 'Bearer ' + this.cfg.token;
      return h;
    }
    async pedir(p, opts) {
      const r = await fetch(this.api(p), { cache: 'no-store', ...opts, headers: this.cab(opts && opts.headers) });
      return r;
    }

    /* Comprueba acceso y crea la rama de datos si no existe. */
    async preparar() {
      const repo = await this.pedir('');
      if (repo.status === 401) throw new Error('El token no es válido o ha caducado.');
      if (repo.status === 404) throw new Error('No encuentro el repositorio o el token no tiene acceso a él.');
      if (!repo.ok) throw new Error('GitHub respondió ' + repo.status + '.');
      const info = await repo.json();
      const rama = await this.pedir('/branches/' + encodeURIComponent(this.cfg.rama));
      if (rama.status === 404) {
        const ref = await this.pedir('/git/ref/heads/' + encodeURIComponent(info.default_branch));
        if (!ref.ok) throw new Error('El repositorio está vacío: sube primero los archivos de la web.');
        const sha = (await ref.json()).object.sha;
        const nueva = await this.pedir('/git/refs', { method: 'POST', body: JSON.stringify({ ref: 'refs/heads/' + this.cfg.rama, sha }) });
        if (!nueva.ok) throw new Error('No he podido crear la rama "' + this.cfg.rama + '" (¿el token tiene permiso de escritura en Contents?).');
      }
      return info;
    }

    async sha(ruta) {
      const r = await this.pedir('/contents/' + ruta + '?ref=' + encodeURIComponent(this.cfg.rama));
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('GitHub ' + r.status);
      return (await r.json()).sha;
    }

    /* Agrupa pulsaciones seguidas en una sola subida y reintenta si se corta la conexión. */
    publicar(obtener, ruta) {
      ruta = ruta || this.cfg.ruta;
      const c = this.colas[ruta] || (this.colas[ruta] = { sha: undefined });
      c.obtener = obtener;
      c.pendiente = true;
      if (c.enCurso) return;
      clearTimeout(c.timer);
      this.onEstado && this.onEstado('subiendo');
      c.timer = setTimeout(() => this.subir(ruta), 400);
    }

    async subir(ruta) {
      const c = this.colas[ruta];
      if (!c || !c.pendiente) return;
      c.pendiente = false;
      c.enCurso = true;
      try {
        if (c.sha === undefined) c.sha = await this.sha(ruta);
        let intento = 0;
        while (true) {
          const cuerpo = { message: 'Marcador: ' + new Date().toLocaleTimeString('es-ES'), content: b64(JSON.stringify(c.obtener())), branch: this.cfg.rama };
          if (c.sha) cuerpo.sha = c.sha;
          const r = await this.pedir('/contents/' + ruta, { method: 'PUT', body: JSON.stringify(cuerpo) });
          if (r.ok) { c.sha = (await r.json()).content.sha; break; }
          if ((r.status === 409 || r.status === 422) && intento < 2) { intento++; c.sha = await this.sha(ruta); continue; }
          if (r.status === 401 || r.status === 403 || r.status === 404) throw Object.assign(new Error('GitHub ' + r.status), { permanente: true });
          throw new Error('GitHub ' + r.status);
        }
        this.ultimaSubida = Date.now();
        this.onEstado && this.onEstado(c.pendiente ? 'subiendo' : 'ok');
      } catch (e) {
        c.pendiente = true;   // no se pierde: se vuelve a intentar
        this.onEstado && this.onEstado(e.permanente ? 'error' : 'offline', e);
        c.enCurso = false;
        clearTimeout(c.timer);
        c.timer = setTimeout(() => this.subir(ruta), e.permanente ? 15000 : 4000);
        return;
      }
      c.enCurso = false;
      if (c.pendiente) { clearTimeout(c.timer); c.timer = setTimeout(() => this.subir(ruta), 300); }
    }

    /* Lectura en directo para la tele. Con token: cada 2 s (las respuestas sin cambios no gastan cupo).
       Sin token: GitHub solo permite 60 lecturas por hora, así que cada 65 s. */
    escuchar(cb) {
      const intervalo = this.cfg.token ? 2000 : 65000;
      const tick = async () => {
        try {
          const h = { 'Accept': 'application/vnd.github.raw+json' };
          if (this.etag) h['If-None-Match'] = this.etag;
          const r = await this.pedir('/contents/' + this.cfg.ruta + '?ref=' + encodeURIComponent(this.cfg.rama), { headers: h });
          if (r.status === 200) {
            this.etag = r.headers.get('ETag');
            cb(await r.json());
            this.onEstado && this.onEstado('ok');
          } else if (r.status === 304) {
            this.onEstado && this.onEstado('ok');
          } else {
            this.onEstado && this.onEstado('error', new Error('GitHub ' + r.status));
          }
        } catch (e) {
          this.onEstado && this.onEstado('offline', e);
        }
        setTimeout(tick, document.hidden ? Math.max(intervalo, 10000) : intervalo);
      };
      tick();
    }
  }

  LT.crearSync = function (modo) {
    const cfg = LT.cfgGitHub();
    const listo = cfg.owner && cfg.repo && (modo === 'tele' || cfg.token);
    if (listo && !cfg.demo) return new SyncGitHub(cfg);
    return new SyncLocal();
  };
  LT.SyncGitHub = SyncGitHub;
})();
