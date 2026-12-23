{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const WA = 'https://wa.me/573122859269?text=';

/* ---------- Funciones ---------- */
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const HORA = 36e5;

const todas = (window.FUNCIONES || []).map(f => {
  const [a, m, d] = f.fecha.split('-').map(Number);
  const [h, min] = f.hora.split(':').map(Number);
  // El instante lleva el huso del teatro: la cuenta regresiva da igual en Medellín o en Madrid.
  const inicio = new Date(`${f.fecha}T${f.hora}:00${f.utc}`);
  return { ...f, a, d, inicio, mes: MES[m - 1], mesLargo: MESES[m - 1], dia: DIAS[new Date(a, m - 1, d).getDay()],
    reloj: `${h % 12 || 12}:${String(min).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}` };
}).sort((x, y) => x.inicio - y.inicio);
const DURA = 2 * HORA;
const vienen = todas.filter(f => +f.inicio + DURA > Date.now());
const pasaron = todas.filter(f => !vienen.includes(f)).reverse();

const falta = f => {
  const ms = f.inicio - Date.now();
  if (ms <= 0) return ['Ya', 'se abrió el telón'];
  const dias = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / HORA), min = Math.floor(ms % HORA / 6e4);
  if (dias) return [`${dias} ${dias === 1 ? 'día' : 'días'}`, `y ${h} ${h === 1 ? 'hora' : 'horas'} para que se abra el telón`];
  return [`${h} h ${min} min`, 'para que se abra el telón'];
};
const cuenta = f => { const [n, t] = falta(f); return `${n}<small>${t}</small>`; };
const sello = d => d.toISOString().replace(/[-:]|\.\d+/g, '');
const calendario = f => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(`${f.obra}: ${f.artista}`) +
  `&dates=${sello(f.inicio)}/${sello(new Date(+f.inicio + DURA))}&location=` + encodeURIComponent(`${f.teatro}, ${f.ciudad}`) + '&details=' + encodeURIComponent('Boletas: ' + f.boletas);
const mapa = f => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${f.teatro} ${f.ciudad}`);
const invitar = f => 'https://wa.me/?text=' + encodeURIComponent(`¿Vamos a ver ${f.obra} con ${f.artista}? Es el ${f.dia} ${f.d} de ${f.mesLargo}, ${f.reloj}, en el ${f.teatro} (${f.ciudad}). Boletas: ${f.boletas}`);
const fecha = f => `<span class="dia">${f.d}<small>${f.mes}</small></span>`;
const comprar = f => f.agotado ? '<strong class="precio">Agotado</strong>' : `<a class="btn" href="${esc(f.boletas)}">Comprar boletas</a>`;

const sig = vienen[0];
const anio = String(sig ? sig.a : new Date().getFullYear());
$('anio').innerHTML = `<span>${anio.slice(0, 2)}</span><span>${anio.slice(2)}</span>`;
$('tituloTour').textContent = 'SusoTour ' + anio;
const abierta = vienen.find(f => !f.agotado);
$('proxima').innerHTML = sig
  ? `${fecha(sig)}<p>En vivo y en el teatro<b>${esc(sig.obra)}</b>${esc(sig.teatro)}, ${esc(sig.ciudad)}</p><div class="falta" data-falta="${esc(sig.id)}">${cuenta(sig)}</div>${comprar(sig)}`
  : '<p>SusoTour<b>Nuevas fechas muy pronto</b></p>';
if (abierta) document.querySelectorAll('[data-comprar]').forEach(a => a.href = vienen.length > 1 ? '#funciones' : abierta.boletas);
else document.querySelectorAll('[data-comprar]').forEach(a => { a.textContent = 'Ver funciones'; });

$('lista').innerHTML = vienen.map(f => `<article class="boleta" id="${esc(f.id)}">
  <img src="${esc(f.foto)}" width="900" height="1125" loading="lazy" alt="${esc(f.artista)}">
  <div class="cu">
    <h3>${esc(f.obra)}</h3>
    <div>${fecha(f)}<p><strong>${esc(f.artista)}</strong><br>${f.dia}, ${f.reloj}</p></div>
    <dl>${[['Teatro', f.teatro], ['Ciudad', `${f.ciudad}, ${f.pais}`], ['Dirección', f.direccion], ['Público', f.publico]].filter(x => x[1]).map(([t, v]) => `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="utiles"><a href="${esc(invitar(f))}">Invitar por WhatsApp</a><a href="${esc(calendario(f))}">Añadir al calendario</a><a href="${esc(mapa(f))}">Ver en el mapa</a></div>
  </div>
  <div class="talon"><div class="falta" data-falta="${esc(f.id)}">${cuenta(f)}</div>
    <div>${f.precio && !f.agotado ? `<p class="precio">Desde $${f.precio.toLocaleString('es-CO')}</p>` : ''}${comprar(f)}</div></div>
</article>`).join('') || `<div class="vacia"><h3>Nuevas fechas muy pronto</h3><p>Suso está armando la próxima gira. Síguelo en Instagram para enterarte primero.</p><a class="btn rojo" href="https://www.instagram.com/susoelpaspi/">Seguir a Suso</a></div>`;

if (pasaron.length) $('pasadas').innerHTML = '<h3>Ya bajó el telón</h3><div>' + pasaron.slice(0, 5).map(f => `<p>${f.d} ${f.mes} ${f.a} · <strong>${esc(f.obra)}</strong>, ${esc(f.artista)} · ${esc(f.teatro)}, ${esc(f.ciudad)}</p>`).join('') + '</div>';

setInterval(() => document.querySelectorAll('[data-falta]').forEach(el => { el.innerHTML = cuenta(vienen.find(f => f.id === el.dataset.falta)); }), 3e4);

/* Datos para que Google muestre las funciones como eventos */
if (vienen.length) {
  const s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(vienen.map(f => ({
    '@context': 'https://schema.org', '@type': 'ComedyEvent', name: `${f.obra}, ${f.artista}`,
    startDate: `${f.fecha}T${f.hora}:00${f.utc}`, eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: new URL(f.foto, 'https://www.susoelpaspi.com.co/').href, performer: { '@type': 'Person', name: f.artista },
    location: { '@type': 'PerformingArtsTheater', name: f.teatro, address: { '@type': 'PostalAddress', streetAddress: f.direccion, addressLocality: f.ciudad, addressCountry: f.pais } },
    offers: { '@type': 'Offer', url: f.boletas, price: f.precio, priceCurrency: f.precio && 'COP', availability: 'https://schema.org/' + (f.agotado ? 'SoldOut' : 'InStock') }
  })));
  document.head.append(s);
}

/* ---------- Menú ---------- */
const menu = $('menu'), hamb = $('abreMenu');
const alternar = v => { menu.classList.toggle('abierto', v); hamb.setAttribute('aria-expanded', v); };
hamb.addEventListener('click', () => alternar(!menu.classList.contains('abierto')));
menu.addEventListener('click', () => alternar(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { alternar(false); hamb.focus(); } });
const seccion = new IntersectionObserver(es => es.forEach(e => {
  menu.querySelector(`[href="#${e.target.id}"]`).classList.toggle('aqui', e.isIntersecting);
}), { rootMargin: '-45% 0px -50%' });
['funciones', 'quien', 'obras', 'juegos', 'pide', 'cotiza'].forEach(id => seccion.observe($(id)));

/* ---------- Cartel: profundidad con el puntero ---------- */
const cartel = $('cartel');
if (!calma && matchMedia('(hover:hover)').matches) cartel.addEventListener('pointermove', e => {
  const r = cartel.getBoundingClientRect();
  cartel.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
  cartel.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
});

/* ---------- Reflector ---------- */
{
  const foco = $('foco'), sala = $('sala'), img = sala.querySelector('img');
  let manual = false, visible = false;
  // Dónde queda la cara en pantalla, según cómo el recorte acomode la foto.
  const cara = () => {
    const movil = matchMedia('(max-width:700px)').matches;
    const [fx, fy, prop] = movil ? [.45, .37, 900 / 1178] : [.483, .47, 1900 / 1065];
    const w = img.clientWidth, h = img.clientHeight, W = Math.max(w, h * prop), H = W / prop;
    return [(w - W) * .5 + fx * W, (h - H) * .4 + fy * H];
  };
  const luz = (on, hallado) => {
    foco.classList.toggle('on', on);
    $('focoT').textContent = on ? (hallado ? '¡Ahí estaba! Ahora faltas tú' : 'Con luz es más fácil. Ahora faltas tú') : 'Se fue la luz. ¿Dónde está Suso?';
    $('focoP').textContent = on ? 'Así se ve un teatro lleno desde donde trabaja Suso.' : 'Mueve el reflector por el teatro hasta que lo encuentres.';
    $('luz').textContent = on ? 'Apagar la luz' : 'Prender la luz';
  };
  const apunta = (x, y) => { sala.style.setProperty('--x', x + 'px'); sala.style.setProperty('--y', y + 'px'); };
  const mueve = e => {
    if (foco.classList.contains('on')) return;
    const r = sala.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, [cx, cy] = cara();
    manual = true; apunta(x, y);
    if (Math.hypot(x - cx, y - cy) < r.width * .045 + 12) luz(true, true);
  };
  sala.addEventListener('pointermove', mueve);
  sala.addEventListener('pointerdown', mueve);
  $('luz').addEventListener('click', () => { manual = false; luz(!foco.classList.contains('on')); });
  // Solo, el reflector pasea por las gradas de arriba y nunca delata a Suso.
  const pasea = t => {
    if (visible && !manual && !foco.classList.contains('on')) apunta(sala.clientWidth * (.5 + .36 * Math.sin(t / 2300)), sala.clientHeight * (.14 + .05 * Math.sin(t / 1100)));
    if (visible) requestAnimationFrame(pasea);
  };
  if (!calma) new IntersectionObserver(([e]) => { const antes = visible; visible = e.isIntersecting; if (visible && !antes) requestAnimationFrame(pasea); }).observe(sala);
}

/* ---------- Obras ---------- */
{
  const OBRAS = window.OBRAS || [];
  const ver = id => 'https://www.youtube.com/watch?v=' + encodeURIComponent(id);
  const accion = o => (o.video?.entera ? `<a class="btn rojo" href="#cine" data-ver="${esc(o.id)}">Verla gratis</a>`
    : o.funciones ? '<a class="btn" href="#funciones">Ver fechas</a>'
    : o.cotizar ? `<a class="btn" href="#cotiza" data-quien="${esc(o.cotizar)}">Cotizarla</a>` : '')
    + (o.miembros ? `<a class="btn blanco" href="${esc(ver(o.miembros))}">Ver en YouTube</a><small>Solo para miembros del canal</small>` : '')
    + (o.video && !o.video.entera ? `<a class="enlace" href="#cine" data-ver="${esc(o.id)}">Ver ${esc(o.video.dura)} gratis</a>` : '');
  $('listaObras').innerHTML = OBRAS.map(o => `<article class="obra"><div><h3>${esc(o.titulo)}</h3><p class="dato">${esc(o.dato)}</p></div><p>${esc(o.resena)}</p><div class="accion">${accion(o)}</div></article>`).join('');

  const gratis = [...OBRAS.filter(o => o.video?.entera), ...(window.OTROS_VIDEOS || []), ...OBRAS.filter(o => o.video && !o.video.entera)];
  const elegir = (id, enfocar) => {
    const o = gratis.find(x => x.id === id);
    $('boleteria').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.obra === id));
    $('enYoutube').href = ver(o.video.id);
    $('pantalla').innerHTML = `<button class="afiche ${esc(o.afiche.trama)}" type="button" style="--f:${esc(o.afiche.fondo)};--l:${esc(o.afiche.letra)}" aria-label="Reproducir ${esc(o.titulo)}"><b>${esc(o.titulo)}</b><i>${o.video.entera ? 'Ver completa' : 'Ver fragmento'}</i></button>`;
    // El video de YouTube solo se carga cuando alguien le da play.
    const boton = $('pantalla').firstChild;
    boton.addEventListener('click', () => {
      $('pantalla').innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(o.video.id)}?autoplay=1&rel=0" title="${esc(o.titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    });
    if (enfocar) boton.focus({ preventScroll: true });
  };
  $('boleteria').innerHTML = gratis.map(o => `<button type="button" data-obra="${esc(o.id)}">${esc(o.titulo)}<small>${o.video.entera ? '' : 'Fragmento, '}${esc(o.video.dura)}</small></button>`).join('');
  $('boleteria').addEventListener('click', e => { const b = e.target.closest('button'); if (b) elegir(b.dataset.obra); });
  document.querySelectorAll('[data-ver]').forEach(a => a.addEventListener('click', () => elegir(a.dataset.ver, true)));
  if (gratis.length) elegir(gratis[0].id); else $('cine').hidden = true;
}

/* ---------- Juegos: uno a la vez ---------- */
{
  const tabs = [...document.querySelectorAll('.cuales [role=tab]')], panel = t => $(t.getAttribute('aria-controls'));
  const abre = t => tabs.forEach(x => { const si = x === t; x.setAttribute('aria-selected', si); x.tabIndex = si ? 0 : -1; panel(x).hidden = !si; });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => abre(t));
    t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const o = tabs[(i + d + tabs.length) % tabs.length]; abre(o); o.focus(); } });
  });
  // Los retos de WhatsApp traen el juego en el enlace: #llegar, #noterias o #verbena
  const enlace = () => { const t = tabs.find(x => '#' + x.getAttribute('aria-controls') === location.hash); if (t) { abre(t); requestAnimationFrame(() => panel(t).scrollIntoView({ behavior: 'instant' })); } };
  addEventListener('hashchange', enlace); addEventListener('load', enlace); enlace();
}

/* ---------- Pide a Suso ---------- */
$('fPide').addEventListener('submit', async e => {
  e.preventDefault();
  const ciudad = $('ciudad').value.trim(), aviso = $('avisoPide');
  if (!ciudad) { aviso.textContent = 'Escribe primero tu ciudad.'; $('ciudad').focus(); return; }
  const msg = `Suso, ¡trae el SusoTour a ${ciudad}!`;
  const ir = '<a href="https://ig.me/m/susoelpaspi">Abrir el chat de Suso en Instagram</a>';
  // Instagram no deja llegar con el mensaje escrito, por eso se copia.
  try { await navigator.clipboard.writeText(msg); aviso.innerHTML = `Copiamos «${esc(msg)}». Pégalo en el chat. ${ir}`; }
  catch { aviso.innerHTML = `Escríbele: «${esc(msg)}». ${ir}`; }
  aviso.querySelector('a').focus();
});

/* ---------- Cotiza ---------- */
const fc = $('fCotiza');
const hoy = new Date();
$('cuando').min = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
const redacta = () => {
  const v = Object.fromEntries(new FormData(fc)), [a, m, d] = (v.cuando || '').split('-').map(Number);
  const msg = `Hola, quiero cotizar ${v.tipo} con ${v.quien}` + (v.donde.trim() ? ` en ${v.donde.trim()}` : '') + (a ? ` para el ${d} de ${MESES[m - 1]} de ${a}` : '') + (v.cuantos.trim() ? `, para unas ${v.cuantos.trim()} personas` : '') + '.';
  $('mensaje').textContent = msg; $('enviar').href = WA + encodeURIComponent(msg);
};
fc.addEventListener('input', redacta);
fc.addEventListener('submit', e => { e.preventDefault(); $('enviar').click(); });
document.querySelectorAll('[data-quien]').forEach(a => a.addEventListener('click', () => { fc.elements.quien.value = a.dataset.quien; redacta(); }));
redacta();
}
