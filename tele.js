/* Pantalla pública de la tele: recibe el marcador y rota entre rankings. */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = LT.esc;
  const ROTACION_MS = 10000;
  const LECTURA_MS = 16000;   // reglas y normas: más tiempo para leerlas
  const HISTORIA_MS = 22000;  // la historia de la misión, con su vídeo
  let normaTurno = 0;

  const ICONOS = {
    mira: '<svg viewBox="0 0 64 64" class="ico" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="32" r="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M32 2v14M32 48v14M2 32h14M48 32h14" stroke="currentColor" stroke-width="4"/></svg>',
    nucleo: '<svg viewBox="0 0 64 64" class="ico" aria-hidden="true"><path d="M32 4 56 32 32 60 8 32Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="32" r="9" fill="currentColor"/></svg>',
    escudo: '<svg viewBox="0 0 64 64" class="ico" aria-hidden="true"><path d="M32 4 54 12v18c0 15-10 25-22 30C20 55 10 45 10 30V12Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="m22 32 7 7 13-14" fill="none" stroke="currentColor" stroke-width="4"/></svg>',
    llama: '<svg viewBox="0 0 64 64" class="ico" aria-hidden="true"><path d="M32 4c4 12 18 18 18 34a18 18 0 0 1-36 0c0-9 5-14 9-18 0 7 3 10 6 11-1-10 1-19 3-27Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>',
    estrella: '<svg viewBox="0 0 64 64" class="ico" aria-hidden="true"><path d="m32 4 8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 24l20-2Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>'
  };

  const ESPECIALES = [
    { id: 'francotirador', tit: 'Francotirador', sub: 'Más impactos', campo: 'imp', unidad: 'impactos', icono: 'mira', color: '#7cf7ff' },
    { id: 'ladron', tit: 'Ladrón de núcleos', sub: 'Más núcleos capturados', campo: 'cap', unidad: 'núcleos', icono: 'nucleo', color: '#b37bff' },
    { id: 'superviviente', tit: 'Superviviente', sub: 'Menos veces eliminado', campo: 'elim', unidad: 'eliminaciones', icono: 'escudo', color: '#3dff8f' },
    { id: 'racha', tit: 'Racha de fuego', sub: 'Más impactos seguidos sin ser eliminado', campo: 'racha', unidad: 'seguidos', icono: 'llama', color: '#ff9a52' },
    { id: 'heroe', tit: 'Héroe de la misión', sub: 'Más puntos en esta ronda', campo: 'ronda', unidad: 'puntos', icono: 'estrella', color: '#ffd23d' }
  ];

  let datos = null;
  let slides = [];
  let idx = 0;
  let rotTimer = null;
  let finLocal = null;      // fin de la cuenta atrás en el reloj de la tele
  let ultimoAviso = null;
  let ultimoAgente = null;
  let posAnteriores = null;
  const suben = new Map();  // id -> caduca
  let primeraCarga = true;

  /* ---------- Vídeos promocionales (clips libres, sin sonido, uno tras otro en bucle) ---------- */
  const cfgVideo = (window.LT_CONFIG && window.LT_CONFIG.video) || {};
  const CLIPS = (cfgVideo.clips || []).filter(u => /^https:\/\/\S+\.mp4$/i.test(u));
  const VIDEO = CLIPS.length > 0;
  if (VIDEO) {
    const v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.loop = CLIPS.length === 1;
    let n = 0, fallos = 0;
    const poner = () => { v.src = CLIPS[n]; const p = v.play(); if (p) p.catch(() => {}); };
    const siguiente = () => { n = (n + 1) % CLIPS.length; poner(); };
    v.addEventListener('ended', siguiente);
    v.addEventListener('playing', () => { fallos = 0; });
    v.addEventListener('error', () => { if (++fallos < CLIPS.length * 2) setTimeout(siguiente, 1000); else setTimeout(() => { fallos = 0; siguiente(); }, 60000); });
    $('videoMarco').appendChild(v);
    poner();
    $('videoPie').textContent = cfgVideo.texto || '';
    $('videoCaja').hidden = false;
  }

  /* ---------- QR de reservas (siempre visible en el pie, y en grande junto al vídeo) ---------- */
  const cfgRes = (window.LT_CONFIG && window.LT_CONFIG.reservas) || {};
  function qrSvg(texto) {
    if (typeof qrcode !== 'function') return '';
    const q = qrcode(0, 'M'); q.addData(texto); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" role="img" aria-label="Código QR de reservas" shape-rendering="crispEdges"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + d + '" fill="#04050d"/></svg>';
  }
  if (/^https?:\/\//.test(cfgRes.url || '')) {
    const svg = qrSvg(cfgRes.url);
    if (svg) {
      const web = cfgRes.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const tit = esc(cfgRes.titulo || 'Reserva tu actividad');
      const tel = cfgRes.tel ? '<span class="qr-tel">' + esc(cfgRes.tel) + '</span>' : '';
      $('qrPie').innerHTML = svg + '<div class="qr-txt"><span class="qr-tit">' + tit + '</span><b>' + esc(web) + '</b>' + tel + '</div>';
      $('qrPie').hidden = false;
      $('qrGrande').innerHTML = '<span class="qr-tit">' + tit + '</span>' + svg + '<span class="qr-cta">Escanéame con el móvil</span><b>' + esc(web) + '</b>' + tel;
      $('qrGrande').hidden = false;
    }
  }

  const eqDe = (id) => (datos && datos.equipos.find(e => e.id === id)) || { nombre: '', color: '#9aa3d6' };

  /* ---------- Fondo de estrellas ---------- */
  (function estrellas() {
    const cv = $('estrellas'), cx = cv.getContext('2d');
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W, H, pts = [], fugaz = null;
    function medir() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      const n = Math.round((innerWidth * innerHeight) / 2600);
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * .9 + .1, f: Math.random() * 6.28 }));
    }
    function pinta(t) {
      cx.clearRect(0, 0, W, H);
      for (const p of pts) {
        if (!quieto) { p.x -= p.z * .25; if (p.x < 0) p.x += W; }
        const a = .35 + .65 * Math.abs(Math.sin(t / 900 * p.z + p.f));
        cx.fillStyle = 'rgba(220,230,255,' + (a * p.z).toFixed(3) + ')';
        cx.fillRect(p.x, p.y, p.z * 2.2, p.z * 2.2);
      }
      if (!quieto) {
        if (!fugaz && Math.random() < .004) fugaz = { x: Math.random() * W, y: Math.random() * H * .4, v: 14 + Math.random() * 10, l: 1 };
        if (fugaz) {
          const g = cx.createLinearGradient(fugaz.x, fugaz.y, fugaz.x + 160, fugaz.y - 60);
          g.addColorStop(0, 'rgba(181,220,42,' + fugaz.l + ')'); g.addColorStop(1, 'rgba(181,220,42,0)');
          cx.strokeStyle = g; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(fugaz.x, fugaz.y); cx.lineTo(fugaz.x + 160, fugaz.y - 60); cx.stroke();
          fugaz.x -= fugaz.v; fugaz.y += fugaz.v * .38; fugaz.l -= .02;
          if (fugaz.l <= 0) fugaz = null;
        }
        requestAnimationFrame(pinta);
      }
    }
    addEventListener('resize', medir);
    medir(); requestAnimationFrame(pinta);
  })();

  /* ---------- Reloj ---------- */
  function relojTick() {
    if (!datos) return;
    const t = datos.partida.timer;
    const ms = t.estado === 'corriendo' && finLocal ? Math.max(0, finLocal - Date.now()) : t.restanteMs;
    const est = t.estado === 'corriendo' && ms === 0 ? 'terminado' : t.estado;
    $('relojNum').textContent = LT.formatoTiempo(ms);
    $('reloj').dataset.estado = est;
    $('reloj').classList.toggle('ultimo', est === 'corriendo' && ms <= 60000);
    $('relojEstado').textContent = { parado: 'Preparados', corriendo: 'En juego', pausado: 'En pausa', terminado: 'Fin de misión' }[est] || '';
  }
  setInterval(relojTick, 250);

  /* ---------- Llegada de datos ---------- */
  function recibir(d) {
    if (!d || !d.partida) return;
    const anterior = datos;
    datos = d;
    const t = d.partida.timer;
    if (t.estado === 'corriendo') {
      // Si los relojes del móvil y la tele están en hora, se usa la marca del panel; si no, la llegada.
      const desfase = Math.abs(Date.now() - d.marca);
      finLocal = (desfase < 60000 ? d.marca : Date.now()) + t.restanteMs;
    } else finLocal = null;

    $('juegoNombre').textContent = d.juego.nombre;
    $('historia').textContent = d.juego.historia;
    $('misionNombre').textContent = d.partida.mision.nombre;
    $('rondaTxt').textContent = d.partida.ronda ? 'Ronda ' + d.partida.ronda + ' · Misión' : 'Próxima misión';
    pintarMiniEquipos();
    detectarSubidas();
    detectarAvisos(anterior);
    construirSlides(anterior);
    relojTick();
    primeraCarga = false;
  }

  function pintarMiniEquipos() {
    $('miniEquipos').innerHTML = datos.equipos.map(e =>
      '<span class="mini" style="--c:' + esc(e.color) + '"><i></i>' + esc(e.nombre) + ' <b>' + e.pts + '</b></span>').join('');
  }

  function detectarSubidas() {
    const orden = LT.rankings(datos.jugadores).general;
    const ahora = new Map(orden.map((j, i) => [j.id, i]));
    let mejor = null;
    if (posAnteriores && !primeraCarga) {
      orden.forEach((j, i) => {
        const antes = posAnteriores.get(j.id);
        if (antes !== undefined && i < antes && i < 10 && j.pts > 0) {
          suben.set(j.id, Date.now() + 5000);
          if (i < 3 && !mejor) mejor = { j, i };
        }
      });
    }
    posAnteriores = ahora;
    if (mejor) mostrarToast('<b>▲</b> ' + esc(mejor.j.n) + ' sube al ' + (mejor.i + 1) + 'º puesto');
  }

  let toastT = null;
  function mostrarToast(html) {
    const el = $('toastSube');
    el.innerHTML = html;
    el.hidden = true; void el.offsetWidth; el.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.hidden = true; }, 3500);
  }

  function detectarAvisos(anterior) {
    const av = datos.partida.aviso;
    if (av && av.id !== ultimoAviso) {
      ultimoAviso = av.id;
      if (!primeraCarga && Math.abs(Date.now() - av.t) < 120000) lanzarAviso(av.texto, av.sub, av.color, 5500);
    }
    const ag = datos.partida.agente;
    if (ag && ag.t !== ultimoAgente) {
      ultimoAgente = ag.t;
      if (!primeraCarga) {
        const de = eqDe(ag.de), a = eqDe(ag.a);
        const sub = ag.cambiado ? ag.n + ': de ' + de.nombre + ' a ' + a.nombre : ag.n + ' · ' + a.nombre;
        lanzarAviso('¡AGENTE DOBLE!', sub, a.color, 7000);
      }
    }
  }

  let avisoTimer = null;
  function lanzarAviso(txt, sub, color, ms) {
    const el = $('aviso');
    el.style.setProperty('--c', color || '#7cf7ff');
    $('avisoTxt').textContent = txt;
    $('avisoSub').textContent = sub || '';
    el.hidden = true; void el.offsetWidth; el.hidden = false;
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => { el.hidden = true; }, ms);
  }

  /* ---------- Slides ---------- */
  function construirSlides(anterior) {
    const r = LT.rankings(datos.jugadores);
    const lista = [];
    if (datos.partida.fase === 'premios') {
      lista.push({ id: 'premios', pinta: () => slidePremios(r) });
    } else if (!datos.jugadores.length || !datos.partida.ronda && datos.jugadores.every(j => j.pts === 0)) {
      lista.push({ id: 'portada', pinta: slidePortada });
      if (hayHistoria()) lista.push({ id: 'historia', pinta: slideHistoria, ms: HISTORIA_MS });
      if (hayReglas()) lista.push({ id: 'reglas', pinta: slideReglas, ms: LECTURA_MS });
      if (hayNormas()) lista.push({ id: 'normas', pinta: slideNormas, ms: LECTURA_MS });
      if (QR_RANKING) lista.push({ id: 'mes', pinta: slideMes });
      if (datos.jugadores.length) lista.push({ id: 'equipos', pinta: slideEquipos });
    } else {
      lista.push({ id: 'general', pinta: () => slideGeneral(r) });
      lista.push({ id: 'equipos', pinta: slideEquipos });
      if (hayHistoria()) lista.push({ id: 'historia', pinta: slideHistoria, ms: HISTORIA_MS });
      if (hayReglas()) lista.push({ id: 'reglas', pinta: slideReglas, ms: LECTURA_MS });
      if (VIDEO) lista.push({ id: 'video', pinta: () => '' });
      ESPECIALES.forEach(es => { if (r[es.id] && r[es.id].length && (es.id !== 'superviviente' || datos.partida.ronda)) lista.push({ id: es.id, pinta: () => slideEspecial(es, r[es.id]) }); });
      if (hayNormas()) lista.push({ id: 'normas', pinta: slideNormas, ms: LECTURA_MS });
      if (QR_RANKING) lista.push({ id: 'mes', pinta: slideMes });
    }
    const actual = slides[idx] && slides[idx].id;
    slides = lista;
    const nuevo = slides.findIndex(s => s.id === actual);
    if (nuevo >= 0) { idx = nuevo; repintar(true); }
    else { idx = 0; mostrar(); }
  }

  function mostrar() {
    clearTimeout(rotTimer);
    repintar(false);
    const s = slides[idx];
    if (slides.length > 1) rotTimer = setTimeout(() => {
      if (s && s.id === 'normas') normaTurno++;   // la próxima vez sale la siguiente tanda de normas
      idx = (idx + 1) % slides.length; mostrar();
    }, (s && s.ms) || ROTACION_MS);
  }

  /* Repinta el slide actual. Si solo cambian datos, mantiene la posición y anima las filas que se mueven. */
  function repintar(actualizar) {
    const s = slides[idx];
    if (!s) return;
    $('escena').dataset.video = !VIDEO ? '' : s.id === 'portada' ? 'portada' : s.id === 'video' ? 'solo' : '';
    const esc_ = $('escenario');
    const rects = new Map();
    if (actualizar) esc_.querySelectorAll('[data-id]').forEach(el => rects.set(el.dataset.id, el.getBoundingClientRect().top));
    esc_.innerHTML = '<section class="slide' + (actualizar ? ' quieto' : '') + '" data-slide="' + s.id + '">' + s.pinta() + '</section>';
    if (actualizar) {
      const sl = esc_.firstChild;
      sl.style.animation = 'none';
      sl.querySelectorAll('.bloque,.lleno,.cab').forEach(b => { b.style.animation = 'none'; });
      sl.querySelectorAll('[data-id]').forEach(el => {
        const antes = rects.get(el.dataset.id);
        if (antes === undefined) return;
        const d = antes - el.getBoundingClientRect().top;
        if (Math.abs(d) < 2) return;
        el.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
    }
    const hv = esc_.querySelector('.cuento-video');
    if (hv) ponerVideoHistoria(hv, datos.partida.mision.video);
    else if (videoHistoria) videoHistoria.pause();
    $('puntosSlide').innerHTML = slides.length > 1 ? slides.map((_, i) => '<i class="' + (i === idx ? 'on' : '') + '"></i>').join('') : '';
  }

  const titulo = (t, sub, brillo) => '<div class="slide-tit" style="--brillo:' + (brillo || 'rgba(181,220,42,.5)') + '"><h2>' + esc(t) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>';

  /* ---------- Reglas de la misión y normas ---------- */
  const juegoCfg = () => (datos && LT.JUEGOS && LT.JUEGOS[datos.juego.id]) || null;
  const hayHistoria = () => !!datos.partida.mision.historia;
  const hayReglas = () => !!(datos.partida.mision.reglas && datos.partida.mision.reglas.length);
  const hayNormas = () => { const j = juegoCfg(); return !!(j && j.normas && j.normas.length); };

  function slideReglas() {
    const m = datos.partida.mision;
    const j = juegoCfg();
    const mj = j && j.misiones.find(x => x.id === m.id);
    const puntos = mj ? mj.acciones.map(a => j.acciones[a]).filter(Boolean) : [];
    return titulo('Reglas de la misión', m.nombre) +
      '<div class="reglas"><ol class="reglas-lista">' + m.reglas.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol>' +
      (puntos.length ? '<div class="reglas-puntos"><h3>Puntos</h3>' + puntos.map(a =>
        '<div class="rp' + (a.puntos < 0 ? ' menos' : '') + '"><span>' + esc(a.nombre) + '</span><b class="num">' + (a.puntos > 0 ? '+' : '') + a.puntos + '</b></div>').join('') + '</div>' : '') +
      '</div>';
  }

  /* ---------- Historia de la misión, con su vídeo (el elemento <video> se reutiliza para no cortar el clip) ---------- */
  let videoHistoria = null;
  function ponerVideoHistoria(caja, url) {
    if (!/^https:\/\/\S+\.mp4$/i.test(url || '')) { caja.remove(); return; }
    if (!videoHistoria) {
      videoHistoria = document.createElement('video');
      videoHistoria.muted = true; videoHistoria.defaultMuted = true; videoHistoria.loop = true; videoHistoria.playsInline = true; videoHistoria.preload = 'auto';
      videoHistoria.setAttribute('muted', ''); videoHistoria.setAttribute('playsinline', ''); videoHistoria.setAttribute('aria-hidden', 'true');
    }
    if (videoHistoria.getAttribute('src') !== url) videoHistoria.src = url;
    caja.appendChild(videoHistoria);
    const p = videoHistoria.play(); if (p) p.catch(() => {});
  }

  function slideHistoria() {
    const m = datos.partida.mision;
    const frases = String(m.historia).split(/(?<=[.!?…])\s+/);
    return titulo('La historia', m.nombre) +
      '<div class="cuento' + (m.video ? '' : ' sin-video') + '"><div class="cuento-txt">' +
      frases.map((f, i) => '<p style="animation-delay:' + (0.2 + i * 0.5).toFixed(1) + 's">' + esc(f) + '</p>').join('') + '</div>' +
      (m.video ? '<div class="cuento-video video-marco"></div>' : '') + '</div>';
  }

  function slideNormas() {
    const lista = juegoCfg().normas;
    const n = lista[normaTurno % lista.length];
    return titulo(n.titulo, 'Para que todos lo pasemos genial', n.color + '88') +
      '<ul class="normas" style="--c:' + esc(n.color) + '">' + n.items.map((t, i) =>
        '<li style="animation-delay:' + (0.15 + i * 0.12).toFixed(2) + 's"><i>' + (i + 1) + '</i><span>' + esc(t) + '</span></li>').join('') + '</ul>';
  }

  /* ---------- Ranking del mes (historial público) con QR a la página del móvil ---------- */
  const URL_RANKING = new URL('ranking.html', location.href).href;
  const QR_RANKING = qrSvg(URL_RANKING);
  let historial = [];
  async function cargarHistorial() {
    const g = (window.LT_CONFIG && window.LT_CONFIG.github) || {};
    try {
      const r = await fetch('https://raw.githubusercontent.com/' + g.owner + '/' + g.repo + '/' + (g.rama || 'datos') + '/data/historial.json', { cache: 'no-cache' });
      if (r.ok) historial = (await r.json()).partidas || [];
    } catch (e) { /* sin conexión: se queda el último */ }
  }
  if (QR_RANKING) { cargarHistorial(); setInterval(cargarHistorial, 5 * 60 * 1000); }

  function slideMes() {
    const hoy = new Date();
    const r = LT.rankingMensual(historial, hoy.getFullYear(), hoy.getMonth());
    const mesTxt = hoy.toLocaleDateString('es-ES', { month: 'long' });
    const top = r.jugadores.slice(0, 6);
    const lista = top.length
      ? '<ol class="lista">' + top.map((j, i) => '<li class="fila" style="--c:var(--marca)"><span class="p num">' + (i + 1) + '</span><span class="c"></span><span class="n">' + esc(j.n) + '</span><span class="v num">' + j.pts + '<small>pts</small></span></li>').join('') + '</ol>'
      : '<div class="mes-vacio">Todavía no hay partidas este mes.<br><b>¡El primer puesto está libre!</b></div>';
    return titulo('Ranking de ' + mesTxt, r.partidas ? r.partidas + (r.partidas === 1 ? ' partida jugada' : ' partidas jugadas') + ' este mes' : 'Suma puntos en cada partida') +
      '<div class="mes-slide">' + lista + '<div class="qr-grande mes-qr"><span class="qr-tit">Mira tu puesto</span>' + QR_RANKING +
      '<span class="qr-cta">Escanéame con el móvil</span><b>Ranking mensual</b></div></div>';
  }

  function slidePortada() {
    return '<div class="portada"><span class="eyebrow">' + esc(datos.juego.nombre) + ' · Complejo Altomira</span><h2>' + esc(datos.juego.historia) + '</h2><p>' + esc(datos.juego.lema || '') + '</p>' +
      '<div class="nucleos">' + datos.equipos.map(e => '<div class="nucleo" style="--c:' + esc(e.color) + '"></div>').join('') + '</div></div>';
  }

  function podio(top3, conTitulos) {
    const tits = datos.juego.titulos || ['1º', '2º', '3º'];
    const colores = ['var(--oro)', 'var(--plata)', 'var(--bronce)'];
    const orden = [1, 0, 2];
    return '<div class="podio">' + orden.map(i => {
      const j = top3[i];
      if (!j) return '<div class="peana"></div>';
      const eq = eqDe(j.e);
      return '<div class="peana" style="--c:' + colores[i] + '" data-id="p' + j.id + '">' +
        '<div class="cab"><span class="titulo">' + esc(tits[i]) + '</span><span class="quien">' + esc(j.n) + '</span><span class="eq" style="color:' + esc(eq.color) + '">' + esc(eq.nombre) + '</span></div>' +
        '<div class="bloque"><span class="pos">' + (i + 1) + '</span><span class="pts num">' + j.pts + '</span></div></div>';
    }).join('') + '</div>';
  }

  function fila(j, pos, valor, unidad) {
    const eq = eqDe(j.e);
    const sube = (suben.get(j.id) || 0) > Date.now();
    return '<li class="fila' + (sube ? ' sube' : '') + '" data-id="' + esc(j.id) + '" style="--c:' + esc(eq.color) + '"><span class="p num">' + pos + '</span><span class="c"></span><span class="n">' + esc(j.n) + '</span><span class="v num">' + valor + (unidad ? '<small>' + esc(unidad) + '</small>' : '') + '</span></li>';
  }

  function slideGeneral(r) {
    const g = r.general;
    return titulo('Ranking general', 'Top 10 · ' + datos.jugadores.length + ' agentes en juego') +
      '<div class="general">' + podio(g.slice(0, 3)) +
      '<ol class="lista">' + g.slice(3, 10).map((j, i) => fila(j, i + 4, j.pts, 'pts')).join('') + '</ol></div>';
  }

  function slideEquipos() {
    const eqs = [...datos.equipos].sort((a, b) => b.pts - a.pts);
    const max = Math.max(1, ...eqs.map(e => Math.max(0, e.pts)));
    return titulo('Batalla de equipos', 'Puntos totales de cada equipo') +
      '<div class="equipos">' + eqs.map((e, i) =>
        '<div class="barra-eq' + (i === 0 && e.pts > 0 ? ' lidera' : '') + '" style="--c:' + esc(e.color) + ';--w:' + Math.max(2, Math.round(Math.max(0, e.pts) / max * 100)) + '%" data-id="eq' + esc(e.id) + '">' +
        '<span class="nombre">' + esc(e.nombre) + '</span><div class="pista"><div class="lleno"></div></div><span class="v num">' + e.pts + '</span></div>').join('') + '</div>';
  }

  function slideEspecial(es, lista) {
    const l = lista[0];
    const eq = eqDe(l.e);
    return titulo(es.tit, es.sub, es.color + '88') +
      '<div class="especial" style="--c:' + es.color + '">' +
      '<div class="lider" style="color:var(--tinta)"><span style="color:' + es.color + '">' + ICONOS[es.icono] + '</span>' +
      '<span class="quien">' + esc(l.n) + '</span><span class="eq" style="color:' + esc(eq.color) + '">' + esc(eq.nombre) + '</span>' +
      '<span class="dato num">' + l[es.campo] + '</span><span class="unidad">' + esc(es.unidad) + '</span></div>' +
      '<ol class="lista">' + lista.slice(1, 8).map((j, i) => fila(j, i + 2, j[es.campo], es.unidad)).join('') + '</ol></div>';
  }

  function slidePremios(r) {
    const g = datos.partida.ganador ? eqDe(datos.partida.ganador) : null;
    const gal = ESPECIALES.filter(e => e.id !== 'heroe').map(es => {
      const j = r[es.id] && r[es.id][0];
      return j ? '<div class="galardon"><span>' + esc(es.tit) + '</span><b>' + esc(j.n) + '</b></div>' : '';
    }).join('');
    return titulo('Entrega de premios', 'Complejo Altomira · ' + datos.juego.historia, 'rgba(255,210,61,.6)') +
      '<div class="premios">' +
      (g ? '<div class="ganador" style="--c:' + esc(g.color) + '">Equipo ganador: <b>' + esc(g.nombre) + '</b></div>' : '<div></div>') +
      podio(r.general.slice(0, 3), true) +
      '<div class="galardones">' + gal + '</div></div>';
  }

  /* ---------- Conexión ---------- */
  function estadoConexion(e) {
    const el = $('directo');
    el.classList.toggle('ok', e === 'ok' || e === 'demo');
    el.classList.toggle('mal', e === 'offline' || e === 'error');
    el.querySelector('span').textContent = { ok: 'En directo', demo: 'Modo demo', offline: 'Reconectando…', error: 'Revisa la conexión' }[e] || 'Conectando…';
  }

  function configurar() {
    const cfg = LT.cfgGitHub();
    $('cOwner').value = cfg.owner || '';
    $('cRepo').value = cfg.repo || '';
    $('cToken').value = cfg.token || '';
    $('config').hidden = false;
    $('configForm').onsubmit = (ev) => {
      ev.preventDefault();
      LT.guardarCfgGitHub({ owner: $('cOwner').value.trim(), repo: $('cRepo').value.trim(), token: $('cToken').value.trim() });
      location.hash = ''; location.reload();
    };
    $('cDemo').onclick = () => { LT.guardarCfgGitHub({ demo: true }); location.hash = ''; location.reload(); };
  }

  if (location.hash === '#config') configurar();
  addEventListener('hashchange', () => { if (location.hash === '#config') configurar(); });
  // Tecla C (mando o teclado) abre la configuración de esta pantalla.
  addEventListener('keydown', (e) => { if (e.key === 'c' || e.key === 'C') configurar(); });

  const sync = LT.crearSync('tele');
  sync.onEstado = estadoConexion;
  sync.escuchar(recibir);

  // Portada de espera mientras el panel aún no ha subido nada (o no hay conexión).
  setTimeout(() => {
    if (!datos) {
      recibir(LT.publico(LT.nuevoEstado('laser-tag')));
      if (sync.tipo !== 'demo') { primeraCarga = true; posAnteriores = null; }
    }
  }, 600);
  try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch (e) {}
})();
