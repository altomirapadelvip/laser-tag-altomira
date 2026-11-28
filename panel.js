/* Panel del árbitro. Guarda el estado completo en este aparato y sube la versión pública. */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = LT.esc;
  const CLAVE = 'lt-estado';

  /* ---------- Estado ---------- */
  function cargar() {
    try {
      const e = JSON.parse(localStorage.getItem(CLAVE));
      if (e && e.v === 1 && e.partida) return e;
    } catch (x) {}
    return LT.nuevoEstado('laser-tag');
  }
  let estado = cargar();
  let sync = LT.crearSync('panel');
  sync.onEstado = pintarSync;

  function guardarLocal() { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (x) {} }
  function publicar() { sync.publicar(() => LT.publico(estado)); }
  function publicarHistorial() {
    sync.publicar(() => ({ v: 1, actualizado: Date.now(), partidas: estado.historial }), 'data/historial.json');
  }
  /* Cada cambio: se guarda aquí, se sube a la web y se repinta. */
  function cambio(opts) {
    guardarLocal();
    publicar();
    if (opts && opts.historial) publicarHistorial();
    pintar();
  }

  const juego = () => LT.juego(estado);
  const equipo = (id) => estado.equipos.find(e => e.id === id) || { nombre: '—', color: '#9aa3d6' };

  /* ---------- Utilidades de interfaz ---------- */
  let toastT;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2200);
  }
  const vibrar = (ms) => { try { navigator.vibrate && navigator.vibrate(ms || 15); } catch (e) {} };

  /* Botones con confirmación en dos toques (sin ventanas emergentes). */
  function confirmar(btn, accion) {
    btn.addEventListener('click', () => {
      if (!btn.dataset.confirmar) return accion();
      if (btn.dataset.armado === '1') { btn.dataset.armado = '0'; btn.textContent = btn.dataset.orig; accion(); return; }
      btn.dataset.orig = btn.textContent;
      btn.dataset.armado = '1';
      btn.textContent = btn.dataset.confirmar + ' Toca otra vez';
      setTimeout(() => { if (btn.dataset.armado === '1') { btn.dataset.armado = '0'; btn.textContent = btn.dataset.orig; } }, 3500);
    });
  }

  /* ---------- Navegación ---------- */
  let vista = 'marcar';
  document.querySelectorAll('.nav button').forEach(b => b.addEventListener('click', () => ir(b.dataset.v)));
  $('pReloj').addEventListener('click', () => ir('mision'));
  function ir(v) {
    vista = v;
    document.querySelectorAll('.vista').forEach(s => { s.hidden = s.id !== 'v-' + v; });
    document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    window.scrollTo(0, 0);
    pintar();
  }

  /* ---------- Marcar ---------- */
  let filtroEq = 'todos';
  let texto = '';
  $('buscar').addEventListener('input', (e) => { texto = e.target.value.trim().toLowerCase(); pintarMarcar(); });

  const CLASE_ACC = { eliminado: 'mal', captura: 'fuerte', escolta: 'fuerte', superviviente: 'fuerte', toque: 'fuerte', bandera: 'fuerte' };
  const signo = (n) => (n > 0 ? '+' : '') + n;

  function pintarChips() {
    const chips = [{ id: 'todos', nombre: 'Todos', color: '' }, ...estado.equipos];
    $('chipsEquipo').innerHTML = chips.map(c =>
      '<button class="chip' + (filtroEq === c.id ? ' on' : '') + '" data-eq="' + esc(c.id) + '"' + (c.color ? ' style="--c:' + esc(c.color) + '"' : '') + '>' + esc(c.nombre) + '</button>').join('');
  }
  $('chipsEquipo').addEventListener('click', (e) => {
    const b = e.target.closest('[data-eq]'); if (!b) return;
    filtroEq = b.dataset.eq; pintarChips(); pintarMarcar();
  });

  function pintarMarcar() {
    const st = LT.estadisticas(estado);
    const pts = Object.fromEntries(st.jugadores.map(s => [s.id, s.pts]));
    const mision = juego().misiones.find(m => m.id === estado.partida.mision) || juego().misiones[0];
    const lista = estado.jugadores
      .filter(j => filtroEq === 'todos' || j.equipo === filtroEq)
      .filter(j => !texto || (j.nombre + ' ' + (j.alias || '')).toLowerCase().includes(texto))
      .sort((a, b) => a.equipo.localeCompare(b.equipo) || a.nombre.localeCompare(b.nombre, 'es'));
    $('vacioMarcar').hidden = estado.jugadores.length > 0;
    const agId = estado.partida.agente.jugadorId;
    $('listaMarcar').innerHTML = lista.map(j => {
      const eq = equipo(j.equipo);
      return '<article class="jug" style="--c:' + esc(eq.color) + '" data-j="' + esc(j.id) + '">' +
        '<div class="jug-cab"><div class="jug-nom"><b>' + esc(j.nombre) + (j.id === agId ? '<span class="etq-agente">AGENTE</span>' : '') + '</b><span>' + esc(eq.nombre) + (j.alias ? ' · ' + esc(j.alias) : '') + '</span></div>' +
        '<span class="jug-pts num">' + (pts[j.id] || 0) + '</span><button class="jug-mas" data-mas="1" aria-label="Más acciones y corrección">⋯</button></div>' +
        '<div class="botones">' + mision.acciones.map(a => {
          const acc = juego().acciones[a];
          return '<button class="b-acc ' + (CLASE_ACC[a] || '') + '" data-a="' + a + '">' + signo(acc.puntos) + '<small>' + esc(acc.corto) + '</small></button>';
        }).join('') + '</div></article>';
    }).join('') || (estado.jugadores.length ? '<p class="vacio">Nadie coincide con la búsqueda.</p>' : '');
  }

  $('listaMarcar').addEventListener('click', (e) => {
    const card = e.target.closest('[data-j]'); if (!card) return;
    const id = card.dataset.j;
    if (e.target.closest('[data-mas]')) return abrirHojaJugador(id);
    const b = e.target.closest('[data-a]'); if (!b) return;
    marcar(id, b.dataset.a);
    b.classList.remove('golpe'); void b.offsetWidth; b.classList.add('golpe');
  });

  function marcar(id, accion, extra) {
    const ev = LT.puntuar(estado, id, accion, extra);
    if (!ev) return;
    vibrar(accion === 'captura' ? [30, 40, 30] : 15);
    cambio();
    const j = estado.jugadores.find(x => x.id === id);
    const nom = accion === 'manual' ? 'Corrección' : juego().acciones[accion].nombre;
    if (juego().acciones[accion] && juego().acciones[accion].aviso) toast(juego().acciones[accion].aviso + ' ' + j.nombre);
    $('deshacerTxt').textContent = nom + ' ' + signo(ev.p) + ' · ' + j.nombre;
  }

  confirmar($('bDeshacer'), () => {
    const ev = LT.deshacer(estado);
    if (!ev) return;
    const j = estado.jugadores.find(x => x.id === ev.j);
    toast('Deshecho: ' + (ev.a === 'manual' ? 'corrección' : juego().acciones[ev.a].nombre.toLowerCase()) + ' de ' + (j ? j.nombre : '?'));
    cambio();
    const ult = estado.partida.eventos[estado.partida.eventos.length - 1];
    $('deshacerTxt').textContent = ult ? 'Antes: ' + (ult.a === 'manual' ? 'Corrección' : juego().acciones[ult.a].nombre) + ' · ' + ((estado.jugadores.find(x => x.id === ult.j) || {}).nombre || '') : '';
  });

  /* Hoja de un jugador: todas las acciones, corrección manual y últimas jugadas. */
  function abrirHojaJugador(id) {
    const j = estado.jugadores.find(x => x.id === id); if (!j) return;
    const acc = juego().acciones;
    const ult = estado.partida.eventos.filter(e => e.j === id).slice(-5).reverse();
    $('hojaTit').textContent = j.nombre + ' · ' + equipo(j.equipo).nombre;
    $('hojaCuerpo').innerHTML =
      '<div class="botones">' + Object.keys(acc).map(a => '<button class="b-acc ' + (CLASE_ACC[a] || '') + '" data-ha="' + a + '">' + signo(acc[a].puntos) + '<small>' + esc(acc[a].corto) + '</small></button>').join('') + '</div>' +
      '<label>Corrección manual</label><div class="corr">' + [-10, -5, 5, 10].map(n => '<button class="b-acc ' + (n < 0 ? 'mal' : '') + '" data-hm="' + n + '">' + signo(n) + '</button>').join('') + '</div>' +
      '<div class="fila-form"><input id="hmPuntos" type="number" inputmode="numeric" placeholder="Otra cantidad (p. ej. -30)"><button class="btn-pri" id="hmAplicar" type="button">Aplicar</button></div>' +
      (ult.length ? '<label>Últimas jugadas</label><ol class="ult">' + ult.map(e => '<li>' + (e.a === 'manual' ? 'Corrección' : esc(acc[e.a] ? acc[e.a].nombre : e.a)) + ' ' + signo(e.p) + (e.r ? ' · ronda ' + e.r : '') + '</li>').join('') + '</ol>' : '');
    $('hoja').hidden = false;
    $('hojaCuerpo').onclick = (e) => {
      const a = e.target.closest('[data-ha]');
      const m = e.target.closest('[data-hm]');
      if (a) { marcar(id, a.dataset.ha); abrirHojaJugador(id); }
      if (m) { marcar(id, 'manual', { puntos: Number(m.dataset.hm) }); abrirHojaJugador(id); }
      if (e.target.id === 'hmAplicar') {
        const n = parseInt($('hmPuntos').value, 10);
        if (n) { marcar(id, 'manual', { puntos: n }); abrirHojaJugador(id); }
      }
    };
  }
  function cerrarHoja() { $('hoja').hidden = true; }
  $('hojaCerrar').addEventListener('click', cerrarHoja);
  $('hoja').addEventListener('click', (e) => { if (e.target.id === 'hoja') cerrarHoja(); });

  /* ---------- Misión ---------- */
  function pintarMision() {
    const p = estado.partida;
    $('listaMisiones').innerHTML = juego().misiones.map(m =>
      '<button class="mis' + (p.mision === m.id ? ' on' : '') + '" data-m="' + m.id + '"' + (p.timer.estado === 'corriendo' ? ' disabled' : '') + '><b>' + esc(m.nombre) + '</b><span>' + esc(m.descripcion) + '</span>' +
      (p.mision === m.id && m.historia ? '<span class="mis-historia">' + esc(m.historia) + '</span>' : '') +
      (p.mision === m.id && m.reglas ? '<ol class="mis-reglas">' + m.reglas.map(r => '<li>' + esc(r) + '</li>').join('') + '</ol>' + (m.montaje ? '<span class="mis-montaje"><b>Cómo se monta:</b> ' + esc(m.montaje) + '</span>' : '') : '') + '</button>').join('');
    $('mMin').textContent = Math.round(p.timer.duracionMs / 60000);
    $('bIniciar').textContent = p.timer.estado === 'pausado' ? 'Seguir' : 'Iniciar';
    $('bIniciar').disabled = p.timer.estado === 'corriendo';
    $('bPausar').disabled = p.timer.estado !== 'corriendo';
    $('bTerminar').disabled = p.timer.estado === 'parado' || p.timer.estado === 'terminado';
    $('mRonda').textContent = p.ronda ? 'Ronda ' + p.ronda : 'Sin empezar';
  }
  $('listaMisiones').addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]'); if (!b || b.disabled) return;
    LT.elegirMision(estado, b.dataset.m); cambio(); toast('Misión: ' + b.querySelector('b').textContent);
  });
  $('bIniciar').addEventListener('click', () => { LT.iniciar(estado); vibrar(40); cambio(); toast('¡Misión iniciada!'); });
  $('bPausar').addEventListener('click', () => { LT.pausar(estado); cambio(); });
  confirmar($('bTerminar'), () => { LT.terminarRonda(estado); cambio(); toast('Ronda terminada'); });
  document.querySelectorAll('[data-min]').forEach(b => b.addEventListener('click', () => {
    LT.ajustarMinutos(estado, Math.round(estado.partida.timer.duracionMs / 60000) + Number(b.dataset.min)); cambio();
  }));

  function tickReloj() {
    const t = estado.partida.timer;
    const ms = LT.restante(t);
    if (t.estado === 'corriendo' && ms <= 0) { LT.terminarRonda(estado); vibrar([80, 60, 80]); toast('¡Tiempo! Fin de la ronda'); cambio(); return; }
    const txt = LT.formatoTiempo(ms);
    const ultimo = t.estado === 'corriendo' && ms <= 60000;
    $('pReloj').textContent = txt;
    $('pReloj').dataset.estado = t.estado;
    $('pReloj').classList.toggle('ultimo', ultimo);
    $('mReloj').textContent = txt;
    const rg = document.querySelector('.reloj-grande');
    rg.classList.toggle('corriendo', t.estado === 'corriendo');
    rg.classList.toggle('ultimo', ultimo);
    $('mEstado').textContent = { parado: 'Preparados', corriendo: 'En juego', pausado: 'En pausa', terminado: 'Fin de la ronda' }[t.estado];
  }
  setInterval(tickReloj, 250);

  /* ---------- Jugadores ---------- */
  function opcionesEquipo(sel) {
    return estado.equipos.map(e => '<option value="' + esc(e.id) + '"' + (e.id === sel ? ' selected' : '') + '>' + esc(e.nombre) + '</option>').join('');
  }
  function equipoMenosPoblado() {
    const n = Object.fromEntries(estado.equipos.map(e => [e.id, 0]));
    estado.jugadores.forEach(j => { if (n[j.equipo] !== undefined) n[j.equipo]++; });
    return Object.entries(n).sort((a, b) => a[1] - b[1])[0][0];
  }
  function alta(nombre, eqId, alias) {
    nombre = nombre.trim().slice(0, 40);
    if (!nombre) return null;
    const j = { id: LT.uid(), nombre, alias: (alias || '').trim().slice(0, 24), equipo: eqId || equipoMenosPoblado(), alta: Date.now() };
    estado.jugadores.push(j);
    return j;
  }
  $('formAlta').addEventListener('submit', (e) => {
    e.preventDefault();
    const j = alta($('altaNombre').value, $('altaEquipo').value, $('altaAlias').value);
    if (!j) return;
    $('altaNombre').value = ''; $('altaAlias').value = '';
    cambio(); toast(j.nombre + ' añadido a ' + equipo(j.equipo).nombre);
    $('altaNombre').focus();
  });

  /* Reconoce el equipo escrito a mano: "verdes", "rojo", "Nebulosa", "1"… */
  function adivinarEquipo(txt) {
    if (!txt) return null;
    const t = txt.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
    const n = parseInt(t, 10);
    if (n >= 1 && n <= estado.equipos.length) return estado.equipos[n - 1].id;
    const limpio = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const eq = estado.equipos.find(e => {
      const nom = limpio(e.nombre);
      return nom.includes(t) || t.split(/\s+/).some(p => p.length > 2 && (nom.includes(p.replace(/s$/, '')) || limpio(e.id).startsWith(p.slice(0, 4))));
    });
    return eq ? eq.id : null;
  }
  $('bPegar').addEventListener('click', () => {
    const lineas = $('pegarLista').value.split(/\n+/).map(l => l.trim()).filter(Boolean);
    let n = 0;
    lineas.forEach(l => {
      const [nom, eqTxt] = l.split(/[,;\t]| - /);
      if (alta(nom.replace(/^\d+[.)]\s*/, ''), adivinarEquipo(eqTxt))) n++;
    });
    $('pegarLista').value = '';
    cambio(); toast(n + ' jugadores añadidos');
  });
  confirmar($('bRepartir'), () => {
    const mezcla = [...estado.jugadores].sort(() => Math.random() - .5);
    mezcla.forEach((j, i) => { j.equipo = estado.equipos[i % estado.equipos.length].id; });
    cambio(); toast('Equipos repartidos');
  });

  function pintarJugadores() {
    $('altaEquipo').innerHTML = opcionesEquipo(equipoMenosPoblado());
    const cuenta = estado.equipos.map(e => e.nombre.split(' ')[0] + ' ' + estado.jugadores.filter(j => j.equipo === e.id).length).join(' · ');
    $('tJugadores').textContent = estado.jugadores.length + ' jugadores' + (estado.jugadores.length ? ' · ' + cuenta : '');
    $('listaJugadores').innerHTML = [...estado.jugadores].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(j =>
      '<div class="lj" style="--c:' + esc(equipo(j.equipo).color) + '" data-j="' + esc(j.id) + '"><i></i><b>' + esc(j.nombre) + (j.alias ? '<small>' + esc(j.alias) + '</small>' : '') + '</b>' +
      '<select data-cambiar="1" aria-label="Equipo de ' + esc(j.nombre) + '">' + opcionesEquipo(j.equipo) + '</select><button data-editar="1" aria-label="Editar">✎</button></div>').join('');
  }
  $('listaJugadores').addEventListener('change', (e) => {
    if (!e.target.dataset.cambiar) return;
    const j = estado.jugadores.find(x => x.id === e.target.closest('[data-j]').dataset.j);
    j.equipo = e.target.value; cambio(); toast(j.nombre + ' → ' + equipo(j.equipo).nombre);
  });
  $('listaJugadores').addEventListener('click', (e) => {
    if (!e.target.closest('[data-editar]')) return;
    editarJugador(e.target.closest('[data-j]').dataset.j);
  });
  function editarJugador(id) {
    const j = estado.jugadores.find(x => x.id === id); if (!j) return;
    $('hojaTit').textContent = 'Editar jugador';
    $('hojaCuerpo').innerHTML =
      '<label for="eNombre">Nombre</label><input id="eNombre" value="' + esc(j.nombre) + '">' +
      '<label for="eAlias">Alias de combate</label><input id="eAlias" value="' + esc(j.alias || '') + '">' +
      '<label for="eEquipo">Equipo</label><select id="eEquipo">' + opcionesEquipo(j.equipo) + '</select>' +
      '<div class="dos"><button class="btn-pri" id="eGuardar" type="button">Guardar</button><button class="btn-sec" id="eBorrar" type="button" data-confirmar="¿Quitar jugador?">Quitar</button></div>' +
      '<p class="ayuda">Al quitarlo se borran también sus puntos de la partida actual.</p>';
    $('hoja').hidden = false;
    $('hojaCuerpo').onclick = null;
    $('eGuardar').onclick = () => {
      j.nombre = $('eNombre').value.trim().slice(0, 40) || j.nombre;
      j.alias = $('eAlias').value.trim().slice(0, 24);
      j.equipo = $('eEquipo').value;
      cerrarHoja(); cambio();
    };
    confirmar($('eBorrar'), () => {
      estado.jugadores = estado.jugadores.filter(x => x.id !== id);
      estado.partida.eventos = estado.partida.eventos.filter(ev => ev.j !== id);
      if (estado.partida.agente.jugadorId === id) estado.partida.agente = LT.nuevaPartida(juego()).agente;
      cerrarHoja(); cambio(); toast(j.nombre + ' quitado');
    });
  }

  /* ---------- Partida: Agente Doble, equipos, final, historial ---------- */
  function pintarPartida() {
    const ag = estado.partida.agente;
    const bloqueado = ag.cambiado;
    $('agJugador').innerHTML = '<option value="">— Elegir agente —</option>' + [...estado.jugadores].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(j =>
      '<option value="' + esc(j.id) + '"' + (j.id === ag.jugadorId ? ' selected' : '') + '>' + esc(j.nombre) + ' (' + esc(equipo(ag.cambiado && j.id === ag.jugadorId ? ag.equipoOrigen : j.equipo).nombre.split(' ')[0]) + ')</option>').join('');
    const jAg = estado.jugadores.find(j => j.id === ag.jugadorId);
    const origen = jAg ? (ag.cambiado ? ag.equipoOrigen : jAg.equipo) : null;
    $('agDestino').innerHTML = '<option value="">— Se pasa a… —</option>' + estado.equipos.filter(e => e.id !== origen).map(e =>
      '<option value="' + esc(e.id) + '"' + (e.id === ag.equipoDestino ? ' selected' : '') + '>' + esc(e.nombre) + '</option>').join('');
    $('agJugador').disabled = bloqueado; $('agDestino').disabled = bloqueado;
    $('bCambiar').disabled = !jAg || !ag.equipoDestino || ag.cambiado;
    $('bRevelar').disabled = !jAg || ag.revelado;
    $('agEstado').textContent = !jAg ? 'Elige en secreto quién será el Agente Doble y a qué equipo se pasará.'
      : ag.revelado ? 'Revelado en la tele: ' + jAg.nombre + (ag.cambiado ? ' pasó de ' + equipo(ag.equipoOrigen).nombre + ' a ' + equipo(jAg.equipo).nombre : '') + '.'
      : ag.cambiado ? jAg.nombre + ' ya juega con ' + equipo(jAg.equipo).nombre + '. En la tele sigue apareciendo en ' + equipo(ag.equipoOrigen).nombre + '. Si su nuevo equipo gana, suma +75 al finalizar.'
      : jAg.nombre + ' es el Agente Doble. Pulsa "Cambiar de bando" a mitad de partida.';

    $('listaEquipos').innerHTML = estado.equipos.map(e =>
      '<div class="eq-ed" data-eq="' + esc(e.id) + '"><input type="color" value="' + esc(e.color) + '" aria-label="Color de ' + esc(e.nombre) + '"><input type="text" value="' + esc(e.nombre) + '" aria-label="Nombre del equipo" maxlength="28"></div>').join('');

    const premios = estado.partida.fase === 'premios';
    $('bVolverRank').hidden = !premios;
    $('bFinalizar').hidden = premios;

    $('listaHistorial').innerHTML = estado.historial.length ? estado.historial.slice(0, 40).map(h => {
      const f = new Date(h.fecha);
      const gan = h.equipos && [...h.equipos].sort((a, b) => b.pts - a.pts)[0];
      return '<details class="hist"><summary><b>' + f.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) + '</b><span>' + h.jugadores + ' jug. · ' + h.rondas + ' rondas</span>' +
        '<span style="grid-column:1/-1">Gana ' + esc(gan ? gan.nombre : '—') + ' · ' + h.podio.map((p, i) => (i + 1) + 'º ' + esc(p.n)).join(', ') + '</span></summary>' +
        '<div class="eqs">' + h.equipos.map(e => '<span style="color:' + esc(e.color) + '">' + esc(e.nombre) + ': ' + e.pts + '</span>').join('') + '</div>' +
        '<ol>' + h.clasificacion.slice(0, 25).map(c => '<li>' + esc(c.n) + ' · ' + c.pts + ' pts</li>').join('') + '</ol></details>';
    }).join('') : '<p class="ayuda">Aquí aparecerán las partidas terminadas, para comparar cumpleaños y campamentos.</p>';
  }
  $('agJugador').addEventListener('change', (e) => {
    const ag = estado.partida.agente; if (ag.cambiado) return;
    ag.jugadorId = e.target.value || null; ag.equipoDestino = null; guardarLocal(); pintar();
  });
  $('agDestino').addEventListener('change', (e) => { estado.partida.agente.equipoDestino = e.target.value || null; guardarLocal(); pintar(); });
  confirmar($('bCambiar'), () => { if (LT.cambiarDeBando(estado)) { vibrar(40); cambio(); toast('Cambio de bando hecho en secreto'); } });
  confirmar($('bRevelar'), () => { if (LT.revelarAgente(estado)) { cambio(); toast('Agente Doble revelado en la tele'); } });

  $('listaEquipos').addEventListener('change', (e) => {
    const fila = e.target.closest('[data-eq]'); if (!fila) return;
    const eq = estado.equipos.find(x => x.id === fila.dataset.eq);
    if (e.target.type === 'color') eq.color = e.target.value;
    else eq.nombre = e.target.value.trim().slice(0, 28) || eq.nombre;
    cambio();
  });

  confirmar($('bFinalizar'), () => {
    const bonus = LT.finalizar(estado);
    cambio({ historial: true });
    toast(bonus ? 'Premios en la tele. Bonus +75 para el Agente Doble' : 'Premios en la tele');
  });
  $('bVolverRank').addEventListener('click', () => { estado.partida.fase = 'juego'; cambio(); });
  confirmar($('bNueva'), () => {
    LT.reiniciarPartida(estado);
    $('deshacerTxt').textContent = '';
    cambio({ historial: true });
    toast('Partida nueva. Jugadores y equipos se mantienen');
  });

  /* ---------- Ajustes ---------- */
  function pintarAjustes() {
    $('segJuego').innerHTML = Object.values(LT.JUEGOS).map(g =>
      '<button type="button" data-juego="' + g.id + '" class="' + (estado.juego === g.id ? 'on' : '') + '"' + (g.disponible ? '' : ' disabled') + '>' + esc(g.nombre) + (g.disponible ? '' : ' (pronto)') + '</button>').join('');
    document.querySelectorAll('[data-mostrar]').forEach(b => b.classList.toggle('on', estado.ajustes.mostrar === b.dataset.mostrar));
  }
  document.querySelectorAll('[data-mostrar]').forEach(b => b.addEventListener('click', () => { estado.ajustes.mostrar = b.dataset.mostrar; cambio(); }));

  function rellenarGit() {
    const c = LT.cfgGitHub();
    $('gOwner').value = c.owner || ''; $('gRepo').value = c.repo || ''; $('gToken').value = c.token || '';
  }
  $('formGit').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cfg = { owner: $('gOwner').value.trim(), repo: $('gRepo').value.trim(), token: $('gToken').value.trim() };
    $('gEstado').textContent = 'Probando conexión…';
    try {
      const prueba = new LT.SyncGitHub({ ...LT.cfgGitHub(), ...cfg, demo: false });
      await prueba.preparar();
      LT.guardarCfgGitHub(cfg);
      sync = LT.crearSync('panel'); sync.onEstado = pintarSync;
      publicar(); publicarHistorial();
      $('gEstado').textContent = 'Conectado. Cada pulsación se sube a la rama "datos" de ' + cfg.owner + '/' + cfg.repo + '.';
    } catch (err) {
      $('gEstado').textContent = 'No conecta: ' + err.message;
    }
  });
  $('bDemo').addEventListener('click', () => {
    LT.guardarCfgGitHub({ ...LT.cfgGitHub(), token: '', demo: true });
    sync = LT.crearSync('panel'); sync.onEstado = pintarSync; publicar(); rellenarGit();
    $('gEstado').textContent = 'Modo demo: la tele solo se actualiza si la abres en este mismo navegador.';
  });

  $('bCopiar').addEventListener('click', () => {
    const txt = JSON.stringify(estado);
    navigator.clipboard.writeText(txt).then(() => toast('Copia guardada en el portapapeles'), () => {
      $('restaurarCaja').hidden = false; $('restaurarTxt').value = txt; $('restaurarTxt').select(); toast('Copia el texto seleccionado');
    });
  });
  $('bRestaurarAbrir').addEventListener('click', () => { $('restaurarCaja').hidden = !$('restaurarCaja').hidden; });
  confirmar($('bRestaurar'), () => {
    try {
      const e = JSON.parse($('restaurarTxt').value);
      if (!e || e.v !== 1 || !e.partida) throw new Error();
      estado = e; cambio({ historial: true }); toast('Copia restaurada'); $('restaurarCaja').hidden = true;
    } catch (x) { toast('Ese texto no es una copia válida'); }
  });

  /* ---------- Estado de la subida ---------- */
  function pintarSync(e) {
    const el = $('pSync');
    el.dataset.e = e;
    el.querySelector('span').textContent = { ok: 'En la web', subiendo: 'Subiendo', offline: 'Sin red', error: 'Error', demo: 'Demo' }[e] || e;
  }

  /* ---------- Pintado general ---------- */
  function pintar() {
    const p = estado.partida;
    const mision = juego().misiones.find(m => m.id === p.mision) || juego().misiones[0];
    $('pJuego').textContent = juego().nombre + (p.ronda ? ' · Ronda ' + p.ronda : '');
    $('pMision').textContent = mision.nombre;
    $('bDeshacer').hidden = vista !== 'marcar' || !p.eventos.length;
    if (vista === 'marcar') { pintarChips(); pintarMarcar(); }
    if (vista === 'mision') pintarMision();
    if (vista === 'jugadores') pintarJugadores();
    if (vista === 'partida') pintarPartida();
    if (vista === 'ajustes') pintarAjustes();
    tickReloj();
  }

  rellenarGit();
  pintar();
  publicar();
  pintarSync(sync.tipo === 'demo' ? 'demo' : 'subiendo');
  try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch (e) {}
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch (e) {} }
  });

  // Para la vista de demostración: carga jugadores de ejemplo si se pide.
  window.LTPanel = {
    cargarEjemplo() {
      const nombres = ['Lucía', 'Hugo', 'Martina', 'Leo', 'Sofía', 'Mateo', 'Valeria', 'Daniel', 'Julia', 'Pablo', 'Carla', 'Álvaro', 'Noa', 'Marco', 'Alba', 'Adrián', 'Vega', 'Izan', 'Elena', 'Bruno', 'Aitana', 'Gael', 'Lola', 'Hugo M.', 'Irene'];
      if (estado.jugadores.length) return;
      nombres.forEach((n, i) => alta(n, estado.equipos[i % 3].id));
      cambio();
    },
    estado: () => estado
  };
})();
