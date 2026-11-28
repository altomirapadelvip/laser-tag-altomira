/* Motor del marcador: estado de la partida, puntos, rankings y la versión pública
   (la que ve la tele). Lo usan tanto el panel del árbitro como la pantalla. */
window.LT = window.LT || {};

(function () {
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  LT.uid = uid;

  LT.juego = (estado) => LT.JUEGOS[estado.juego] || LT.JUEGOS['laser-tag'];

  LT.nuevaPartida = function (juego) {
    const m = juego.misiones[0];
    return {
      id: uid(),
      inicio: Date.now(),
      ronda: 0,
      mision: m.id,
      timer: { estado: 'parado', duracionMs: m.minutos * 60000, restanteMs: m.minutos * 60000, finEn: null },
      eventos: [],
      agente: { jugadorId: null, equipoOrigen: null, equipoDestino: null, cambiado: false, revelado: false, reveladoEn: null },
      aviso: null,
      fase: 'juego',          // 'juego' | 'premios'
      ganador: null,
      archivada: false
    };
  };

  LT.nuevoEstado = function (juegoId) {
    const juego = LT.JUEGOS[juegoId || 'laser-tag'];
    return {
      v: 1,
      juego: juego.id,
      equipos: juego.equiposPorDefecto.map(e => ({ ...e })),
      jugadores: [],
      partida: LT.nuevaPartida(juego),
      historial: [],
      ajustes: { mostrar: 'nombre' }
    };
  };

  /* ---------- Acciones ---------- */

  LT.puntuar = function (estado, jugadorId, accionId, extra) {
    const juego = LT.juego(estado);
    const j = estado.jugadores.find(x => x.id === jugadorId);
    if (!j) return null;
    const acc = juego.acciones[accionId];
    const puntos = accionId === 'manual' ? Number(extra && extra.puntos) || 0 : acc.puntos;
    const ev = { id: uid(), t: Date.now(), j: j.id, a: accionId, p: puntos, r: estado.partida.ronda, e: j.equipo };
    if (extra && extra.nota) ev.nota = String(extra.nota).slice(0, 80);
    estado.partida.eventos.push(ev);
    if (acc && acc.aviso) {
      const eq = estado.equipos.find(x => x.id === j.equipo);
      estado.partida.aviso = { id: ev.id, t: ev.t, tipo: accionId, texto: acc.aviso,
        sub: LT.nombreVisible(estado, j) + (eq ? ' · ' + eq.nombre : ''), color: eq ? eq.color : '#fff' };
    }
    return ev;
  };

  LT.deshacer = function (estado) {
    const ev = estado.partida.eventos.pop();
    if (ev && estado.partida.aviso && estado.partida.aviso.id === ev.id) estado.partida.aviso = null;
    return ev || null;
  };

  /* ---------- Cuenta atrás ---------- */

  LT.restante = function (timer, ahora) {
    ahora = ahora || Date.now();
    if (timer.estado === 'corriendo' && timer.finEn) return Math.max(0, timer.finEn - ahora);
    return Math.max(0, timer.restanteMs);
  };

  LT.elegirMision = function (estado, misionId) {
    const m = LT.juego(estado).misiones.find(x => x.id === misionId);
    if (!m) return;
    const p = estado.partida;
    p.mision = m.id;
    if (p.timer.estado !== 'corriendo') {
      p.timer = { estado: 'parado', duracionMs: m.minutos * 60000, restanteMs: m.minutos * 60000, finEn: null };
    }
  };

  LT.iniciar = function (estado) {
    const t = estado.partida.timer;
    if (t.estado === 'corriendo') return;
    if (t.estado === 'parado' || t.estado === 'terminado') {
      estado.partida.ronda += 1;
      t.restanteMs = t.duracionMs;
    }
    t.estado = 'corriendo';
    t.finEn = Date.now() + t.restanteMs;
    estado.partida.fase = 'juego';
  };

  LT.pausar = function (estado) {
    const t = estado.partida.timer;
    if (t.estado !== 'corriendo') return;
    t.restanteMs = LT.restante(t);
    t.estado = 'pausado';
    t.finEn = null;
  };

  LT.terminarRonda = function (estado) {
    const t = estado.partida.timer;
    t.estado = 'terminado';
    t.restanteMs = 0;
    t.finEn = null;
  };

  LT.ajustarMinutos = function (estado, minutos) {
    const t = estado.partida.timer;
    if (t.estado === 'corriendo') return;
    t.duracionMs = Math.max(1, Math.min(60, minutos)) * 60000;
    if (t.estado !== 'pausado') t.restanteMs = t.duracionMs;
  };

  /* ---------- Agente Doble ---------- */

  LT.cambiarDeBando = function (estado) {
    const ag = estado.partida.agente;
    const j = estado.jugadores.find(x => x.id === ag.jugadorId);
    if (!j || !ag.equipoDestino || ag.cambiado) return false;
    ag.equipoOrigen = j.equipo;
    j.equipo = ag.equipoDestino;
    ag.cambiado = true;
    return true;
  };

  LT.revelarAgente = function (estado) {
    const ag = estado.partida.agente;
    if (!ag.jugadorId) return false;
    ag.revelado = true;
    ag.reveladoEn = Date.now();
    return true;
  };

  /* ---------- Cálculos ---------- */

  LT.nombreVisible = function (estado, j) {
    if (estado.ajustes && estado.ajustes.mostrar === 'alias' && j.alias) return j.alias;
    return j.nombre;
  };

  LT.estadisticas = function (estado) {
    const p = estado.partida;
    const porId = {};
    estado.jugadores.forEach(j => {
      porId[j.id] = { id: j.id, nombre: j.nombre, equipo: j.equipo, pts: 0, imp: 0, toq: 0, cap: 0, elim: 0, esc: 0, sup: 0, racha: 0, _r: 0, ronda: 0 };
    });
    const equipos = {};
    estado.equipos.forEach(e => { equipos[e.id] = 0; });
    p.eventos.forEach(ev => {
      const s = porId[ev.j];
      if (equipos[ev.e] !== undefined) equipos[ev.e] += ev.p;
      if (!s) return;
      s.pts += ev.p;
      if (ev.r === p.ronda) s.ronda += ev.p;
      if (ev.a === 'impacto') { s.imp++; s._r++; if (s._r > s.racha) s.racha = s._r; }
      if (ev.a === 'eliminado') { s.elim++; s._r = 0; }
      if (ev.a === 'toque') s.toq++;
      if (ev.a === 'captura' || ev.a === 'bandera') s.cap++;
      if (ev.a === 'escolta') s.esc++;
      if (ev.a === 'superviviente') s.sup++;
    });
    return { jugadores: Object.values(porId), equipos };
  };

  /* Rankings a partir de la lista pública de jugadores (sirve igual en panel y tele). */
  LT.rankings = function (jugadores) {
    const by = (k, dir) => (a, b) => (dir === 'asc' ? a[k] - b[k] : b[k] - a[k]) || b.pts - a.pts || a.n.localeCompare(b.n);
    const top = (arr, n) => arr.slice(0, n);
    return {
      general: [...jugadores].sort(by('pts')),
      francotirador: top([...jugadores].filter(j => j.imp > 0).sort(by('imp')), 10),
      ladron: top([...jugadores].filter(j => j.cap + j.toq > 0).sort((a, b) => (b.cap - a.cap) || (b.toq - a.toq) || (b.pts - a.pts)), 10),
      superviviente: top([...jugadores].sort(by('elim', 'asc')), 10),
      racha: top([...jugadores].filter(j => j.racha > 0).sort(by('racha')), 10),
      heroe: top([...jugadores].filter(j => j.ronda !== 0).sort(by('ronda')), 10)
    };
  };

  LT.ganador = function (estado) {
    const { equipos } = LT.estadisticas(estado);
    let mejor = null;
    Object.entries(equipos).forEach(([id, pts]) => { if (mejor === null || pts > equipos[mejor]) mejor = id; });
    return mejor;
  };

  /* Cierra la partida: bonus del Agente Doble si su nuevo equipo gana, premios y resumen al historial. */
  LT.finalizar = function (estado) {
    const p = estado.partida;
    if (LT.restante(p.timer) > 0 && p.timer.estado === 'corriendo') LT.terminarRonda(estado);
    let bonus = null;
    const ganador = LT.ganador(estado);
    const ag = p.agente;
    const yaBonus = p.eventos.some(e => e.a === 'agente');
    if (ag.jugadorId && ag.cambiado && !yaBonus) {
      const j = estado.jugadores.find(x => x.id === ag.jugadorId);
      if (j && j.equipo === ganador && LT.juego(estado).acciones.agente) bonus = LT.puntuar(estado, j.id, 'agente');
    }
    if (ag.jugadorId) LT.revelarAgente(estado);
    p.ganador = LT.ganador(estado);
    p.fase = 'premios';
    p.aviso = null;
    LT.archivar(estado);
    return bonus;
  };

  LT.resumen = function (estado) {
    const pub = LT.publico(estado);
    const r = LT.rankings(pub.jugadores);
    return {
      id: estado.partida.id,
      fecha: new Date(estado.partida.inicio).toISOString(),
      juego: estado.juego,
      rondas: estado.partida.ronda,
      jugadores: pub.jugadores.length,
      ganador: pub.partida.ganador,
      equipos: pub.equipos.map(e => ({ nombre: e.nombre, color: e.color, pts: e.pts })),
      podio: r.general.slice(0, 3).map(j => ({ n: j.n, pts: j.pts, e: j.e })),
      clasificacion: r.general.map(j => ({ n: j.n, e: j.e, pts: j.pts, imp: j.imp, cap: j.cap, elim: j.elim }))
    };
  };

  LT.archivar = function (estado) {
    const p = estado.partida;
    if (!p.eventos.length) return;
    const res = LT.resumen(estado);
    estado.historial = estado.historial.filter(h => h.id !== res.id);
    estado.historial.unshift(res);
    estado.historial = estado.historial.slice(0, 200);
    p.archivada = true;
  };

  LT.reiniciarPartida = function (estado) {
    const p = estado.partida;
    if (p.eventos.length && !p.archivada) LT.archivar(estado);
    // Si hubo Agente Doble, vuelve a su equipo original.
    const ag = p.agente;
    if (ag.cambiado && ag.equipoOrigen) {
      const j = estado.jugadores.find(x => x.id === ag.jugadorId);
      if (j) j.equipo = ag.equipoOrigen;
    }
    estado.partida = LT.nuevaPartida(LT.juego(estado));
  };

  /* Lo que se sube a la web pública: sin nombres completos si se usan alias,
     y sin la identidad del Agente Doble hasta que se revela. */
  LT.publico = function (estado) {
    const juego = LT.juego(estado);
    const p = estado.partida;
    const st = LT.estadisticas(estado);
    const ag = p.agente;
    const ahora = Date.now();
    const jugadores = st.jugadores.map(s => {
      const j = estado.jugadores.find(x => x.id === s.id);
      let e = j.equipo;
      if (ag.jugadorId === j.id && ag.cambiado && !ag.revelado) e = ag.equipoOrigen;
      return { id: j.id, n: LT.nombreVisible(estado, j), e, pts: s.pts, imp: s.imp, toq: s.toq, cap: s.cap, elim: s.elim, esc: s.esc, racha: s.racha, ronda: s.ronda };
    });
    const mision = juego.misiones.find(m => m.id === p.mision) || juego.misiones[0];
    let agente = null;
    if (ag.revelado && ag.jugadorId) {
      const j = estado.jugadores.find(x => x.id === ag.jugadorId);
      const de = estado.equipos.find(e => e.id === (ag.equipoOrigen || (j && j.equipo)));
      const a = estado.equipos.find(e => e.id === (j && j.equipo));
      if (j) agente = { id: j.id, n: LT.nombreVisible(estado, j), de: de && de.id, a: a && a.id, t: ag.reveladoEn, cambiado: ag.cambiado };
    }
    return {
      v: 1,
      juego: { id: juego.id, nombre: juego.nombre, historia: juego.historia, lema: juego.lema, titulos: juego.titulos },
      marca: ahora,
      partida: {
        id: p.id, ronda: p.ronda, fase: p.fase, ganador: p.ganador,
        mision: { id: mision.id, nombre: mision.nombre, descripcion: mision.descripcion, reglas: mision.reglas || [], historia: mision.historia || '', video: mision.video || '' },
        timer: { estado: p.timer.estado, restanteMs: LT.restante(p.timer, ahora), duracionMs: p.timer.duracionMs },
        aviso: p.aviso, agente
      },
      equipos: estado.equipos.map(e => ({ id: e.id, nombre: e.nombre, color: e.color, pts: st.equipos[e.id] || 0 })),
      jugadores
    };
  };

  /* Ranking de un mes a partir del historial público (data/historial.json).
     Un jugador se identifica por su nombre visible (nombre de pila o alias), sin tildes ni mayúsculas. */
  LT.rankingMensual = function (partidas, anio, mes) {
    const clave = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
    const delMes = (partidas || []).filter(h => { const f = new Date(h.fecha); return f.getFullYear() === anio && f.getMonth() === mes; });
    const js = new Map(), eqs = new Map();
    delMes.forEach(h => {
      const ganador = h.equipos && h.equipos.length ? [...h.equipos].sort((a, b) => b.pts - a.pts)[0] : null;
      (h.equipos || []).forEach(e => {
        const k = clave(e.nombre); if (!k) return;
        const x = eqs.get(k) || { nombre: e.nombre, color: e.color, pts: 0, partidas: 0, victorias: 0 };
        x.pts += e.pts; x.partidas++; if (ganador && ganador.nombre === e.nombre && e.pts > 0) x.victorias++;
        eqs.set(k, x);
      });
      (h.clasificacion || []).forEach((c, i) => {
        const k = clave(c.n); if (!k) return;
        const x = js.get(k) || { n: c.n, pts: 0, partidas: 0, mejor: -Infinity, imp: 0, cap: 0, podios: 0 };
        x.pts += c.pts; x.partidas++; x.mejor = Math.max(x.mejor, c.pts); x.imp += c.imp || 0; x.cap += c.cap || 0;
        if (i < 3) x.podios++;
        js.set(k, x);
      });
    });
    const jugadores = [...js.values()].sort((a, b) => b.pts - a.pts || b.podios - a.podios || a.n.localeCompare(b.n, 'es'));
    const equipos = [...eqs.values()].sort((a, b) => b.victorias - a.victorias || b.pts - a.pts);
    return { partidas: delMes.length, jugadores, equipos };
  };

  LT.formatoTiempo = function (ms) {
    const s = Math.ceil(ms / 1000);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };

  LT.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
})();
