/* Ranking mensual público para el móvil. Lee data/historial.json de la rama de datos (sin token). */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = LT.esc;
  const cfg = (window.LT_CONFIG && window.LT_CONFIG.github) || {};
  const res = (window.LT_CONFIG && window.LT_CONFIG.reservas) || {};
  if (res.url) $('reserva').href = res.url;

  const URL_HIST = 'https://raw.githubusercontent.com/' + cfg.owner + '/' + cfg.repo + '/' + (cfg.rama || 'datos') + '/data/historial.json';
  const hoy = new Date();
  let anio = hoy.getFullYear(), mes = hoy.getMonth();
  let partidas = [];
  let pestana = 'jugadores';
  let buscar = '';

  const clave = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const nombreMes = (a, m) => { const t = new Date(a, m, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }); return t.charAt(0).toUpperCase() + t.slice(1); };

  function pintar() {
    const r = LT.rankingMensual(partidas, anio, mes);
    $('mesTxt').firstChild.textContent = nombreMes(anio, mes);
    $('mesSub').textContent = r.partidas ? r.partidas + (r.partidas === 1 ? ' partida' : ' partidas') : 'Sin partidas';
    $('sig').disabled = anio === hoy.getFullYear() && mes === hoy.getMonth();
    $('buscar').hidden = pestana !== 'jugadores';
    const c = $('contenido');
    if (!r.partidas) { c.innerHTML = '<p class="vacio">Todavía no hay partidas este mes.<br>¡Reserva y sé el primero del ranking!</p>'; return; }

    if (pestana === 'equipos') {
      c.innerHTML = '<ol class="lista">' + r.equipos.map((e, i) =>
        '<li class="fila" style="--c:' + esc(e.color) + '"><span class="p">' + (i + 1) + '</span><span class="n"><b>' + esc(e.nombre) + '</b><small>' + e.partidas + ' partidas · ' + e.pts + ' pts</small></span>' +
        '<span class="v">' + e.victorias + '<small>victorias</small></span></li>').join('') + '</ol>';
      return;
    }

    const colores = ['var(--oro)', 'var(--plata)', 'var(--bronce)'];
    const top = r.jugadores.slice(0, 3);
    const podio = top.length ? '<div class="podio">' + [1, 0, 2].map(i => top[i]
      ? '<div class="pe" style="--c:' + colores[i] + '"><b>' + esc(top[i].n) + '</b><div class="bl"><i>' + (i + 1) + '</i><span>' + top[i].pts + '</span></div></div>'
      : '<div class="pe"></div>').join('') + '</div>' : '';
    const q = clave(buscar.trim());
    const filas = r.jugadores.map((j, i) => ({ j, i })).filter(x => !q || clave(x.j.n).includes(q));
    c.innerHTML = (q ? '' : podio) + (filas.length ? '<ol class="lista">' + filas.map(({ j, i }) =>
      '<li class="fila' + (q ? ' yo' : '') + '"><span class="p">' + (i + 1) + '</span><span class="n"><b>' + esc(j.n) + '</b><small>' + j.partidas + (j.partidas === 1 ? ' partida' : ' partidas') + ' · mejor ' + j.mejor + ' · ' + j.podios + ' podios</small></span>' +
      '<span class="v">' + j.pts + '<small>pts</small></span></li>').join('') + '</ol>' : '<p class="vacio">No hay nadie con ese nombre este mes.</p>');
  }

  $('ant').addEventListener('click', () => { mes--; if (mes < 0) { mes = 11; anio--; } pintar(); });
  $('sig').addEventListener('click', () => { mes++; if (mes > 11) { mes = 0; anio++; } pintar(); });
  document.querySelector('.tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    pestana = b.dataset.t;
    document.querySelectorAll('.tabs button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    pintar();
  });
  $('buscar').addEventListener('input', (e) => { buscar = e.target.value; pintar(); });

  async function cargar() {
    try {
      const r = await fetch(URL_HIST, { cache: 'no-cache' });
      if (r.status === 404) { partidas = []; }
      else if (!r.ok) throw new Error(r.status);
      else partidas = (await r.json()).partidas || [];
      pintar();
    } catch (e) {
      $('contenido').innerHTML = '<p class="vacio">No se ha podido cargar el ranking. Revisa la conexión y vuelve a intentarlo.</p>';
    }
  }
  cargar();
  setInterval(cargar, 5 * 60 * 1000);
})();
