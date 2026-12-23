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
['funciones', 'quien', 'obras', 'conquista', 'pide', 'cotiza'].forEach(id => seccion.observe($(id)));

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
    $('pantalla').innerHTML = `<button class="afiche" type="button" style="--f:${esc(o.afiche.fondo)};--l:${esc(o.afiche.letra)}" aria-label="Reproducir ${esc(o.titulo)}"><b>${esc(o.titulo)}</b><img src="${esc(o.afiche.foto)}" alt="" fetchpriority="low"><i>${o.video.entera ? 'Ver completa' : 'Ver fragmento'}</i></button>`;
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

/* ---------- Conquista ---------- */
{
  const PIROPOS = [
    'Tengo una sola ceja, pero la levanto por usted.',
    'Quién fuera geranio, para vivir en ese balcón.',
    'Usted es como las fiestas del pueblo: uno todo el año esperando.',
    'Por usted me baño hasta el día que no toca.',
    'Usted es como el último bus para la vereda: si se me va, no duermo.',
    'Con usted al lado, hasta la misa de siete me parece corta.',
    'Usted no camina, usted hace procesión: todo el mundo sale a mirar.'
  ];
  const NOVIA = '<svg viewBox="0 0 120 118" aria-hidden="true"><path fill="#2a1512" d="M22 118C10 70 18 14 60 12s52 56 38 106z"/><path fill="#d3141c" d="M14 118c2-20 18-27 34-29h24c16 2 32 9 34 29z"/><path fill="#b9764f" d="M49 74h22v18c-6 8-16 8-22 0z"/><ellipse cx="60" cy="54" rx="25" ry="29" fill="#d08c62"/><path fill="#2a1512" d="M33 52C32 26 48 20 62 21s27 10 25 31C80 48 72 40 68 31 60 42 46 47 33 52z"/><path fill="none" stroke="#2a1512" stroke-width="3" stroke-linecap="round" d="M44 54q5-6 10 0M66 54q5-6 10 0"/><circle cx="43" cy="64" r="5" fill="#e2604f" opacity=".55"/><circle cx="77" cy="64" r="5" fill="#e2604f" opacity=".55"/><path fill="#fff" stroke="#a50e14" stroke-width="3" stroke-linejoin="round" d="M50 67q10 4 20 0-3 11-10 11t-10-11z"/><g fill="#ffc62b"><circle cx="88" cy="28" r="6"/><circle cx="96" cy="35" r="6"/><circle cx="86" cy="38" r="6"/></g><circle cx="90" cy="34" r="4.500" fill="#d3141c"/></svg>';
  const SUEGRA = '<svg viewBox="0 0 120 118" aria-hidden="true"><path fill="#13804a" d="M8 118c2-22 20-29 38-31h28c18 2 36 9 38 31z"/><path fill="#c48a68" d="M48 72h24v18H48z"/><g fill="#a9a3a0"><circle cx="60" cy="32" r="28"/></g><g fill="#ef8fb0" stroke="#b9486f" stroke-width="2"><rect x="26" y="20" width="18" height="11" rx="5"/><rect x="51" y="5" width="18" height="11" rx="5"/><rect x="76" y="20" width="18" height="11" rx="5"/><rect x="38" y="11" width="16" height="10" rx="5"/><rect x="67" y="11" width="16" height="10" rx="5"/></g><ellipse cx="60" cy="54" rx="26" ry="27" fill="#d9a27f"/><path stroke="#5b5350" stroke-width="5" stroke-linecap="round" d="M40 43l14 6M80 43l-14 6"/><g fill="#fff" stroke="#141010" stroke-width="2.500"><circle cx="48" cy="55" r="8"/><circle cx="72" cy="55" r="8"/><path d="M56 55h8" fill="none"/></g><circle cx="49" cy="56" r="3"/><circle cx="71" cy="56" r="3"/><path fill="none" stroke="#7a2b20" stroke-width="4" stroke-linecap="round" d="M50 75q10-8 20 0"/><path fill="#2f6fb0" d="M24 86h56l-7 32H31z"/><ellipse cx="52" cy="86" rx="28" ry="6" fill="#8fd3ee" stroke="#1f4f82" stroke-width="3"/></svg>';
  const BALCON = '<svg class="balcon" viewBox="0 0 150 52" aria-hidden="true"><g fill="var(--c)"><rect y="12" width="150" height="6"/><rect y="44" width="150" height="8"/>' + [...Array(10)].map((_, i) => `<path d="M${5 + i * 15} 18h5v6l2 6-2 6v8h-5v-8l-2-6 2-6z"/>`).join('') + '</g>' + [12, 32, 54, 97, 118, 138].map((x, i) => `<circle cx="${x}" cy="${12 + i % 2 * 3}" r="9" fill="#13804a"/><circle cx="${x - 4}" cy="7" r="4.500" fill="#d3141c"/><circle cx="${x + 4}" cy="9" r="4.500" fill="#ef4a4f"/>`).join('') + '</svg>';
  const FLOR = '<path fill="none" stroke="#13804a" stroke-width="5" stroke-linecap="round" d="M30 34v42"/><path fill="#13804a" d="M30 62c10-12 18-10 22-6-6 8-14 10-22 6z"/><path fill="#a50e14" d="M8 14c4 24 12 28 22 28s18-4 22-28c-8 0-12 4-14 6-2-6-6-10-8-12-2 2-6 6-8 12-2-2-6-6-14-6z"/><path fill="#ef4a4f" d="M30 8c-7 7-10 15-8 24 4 4 12 4 16 0 2-9-1-17-8-24z"/>';
  const COLOR = ['#d3141c', '#13804a', '#2f6fb0', '#2f6fb0', '#d3141c'];

  const pueblo = $('pueblo'), galan = $('galan');
  $('fachada').innerHTML = COLOR.map((c, i) => `<button class="ventana" type="button" style="--c:${c}" aria-label="Ventana ${i + 1}, cerrada"><span class="vano"></span><span class="hojas"><i class="hoja"></i><i class="hoja"></i></span>${i < 3 ? BALCON : ''}</button>`).join('');
  const V = [...pueblo.querySelectorAll('.ventana')];
  let jugando = false, fin = 0, puntos = 0, reloj = 0, ultima = -1, rondas = 0;

  const abre = (v, quien) => {
    v.querySelector('.vano').innerHTML = quien === 'novia' ? NOVIA : SUEGRA;
    v.getBoundingClientRect();
    v.dataset.quien = quien; v.classList.add('abierta');
    v.setAttribute('aria-label', `Ventana ${V.indexOf(v) + 1}, ${quien === 'novia' ? 'la enamorada' : 'la suegra'}`);
  };
  const cierra = v => { clearTimeout(v.t); delete v.dataset.quien; v.classList.remove('abierta'); v.setAttribute('aria-label', `Ventana ${V.indexOf(v) + 1}, cerrada`); };
  const centro = (el, fx = .5, fy = .5) => { const a = el.getBoundingClientRect(), b = pueblo.getBoundingClientRect(); return [a.left - b.left + a.width * fx, a.top - b.top + a.height * fy]; };

  const lanza = (v, llega) => {
    const f = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    f.setAttribute('viewBox', '0 0 60 80'); f.setAttribute('class', 'flor'); f.innerHTML = FLOR; pueblo.append(f);
    const [x0, y0] = centro(galan, .9, .38), [x1, y1] = centro(v, .5, .6), m = f.getBoundingClientRect().width / 2;
    const p = (x, y, g) => `translate(${x - m}px,${y - m}px) rotate(${g}deg)`;
    const a = f.animate([{ transform: p(x0, y0, 0) }, { transform: p((x0 + x1) / 2, Math.min(y0, y1) - 40, 200), easing: 'ease-in' }, { transform: p(x1, y1, 360) }], { duration: calma ? 1 : 340, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = () => { llega(); setTimeout(() => f.remove(), 260); };
  };
  const baldado = v => {
    const [x0, y0] = centro(v, .5, .8), [x1, y1] = centro(galan, .5, .25);
    for (let i = 0; i < 14; i++) {
      const g = document.createElement('i'); g.className = 'gota'; pueblo.append(g);
      const x = x1 + (Math.random() - .5) * galan.clientWidth * .8;
      g.animate([{ transform: `translate(${x0}px,${y0}px)`, opacity: 1 }, { transform: `translate(${x}px,${y1 + Math.random() * 40}px)`, opacity: 1, offset: .7 }, { transform: `translate(${x}px,${y1 + 120}px)`, opacity: 0 }], { duration: calma ? 1 : 520 + i * 18, easing: 'ease-in', fill: 'both' }).onfinish = () => g.remove();
    }
    if (!calma) galan.animate([-1, 1, -1, 1, 0].map(s => ({ transform: `translateX(calc(-50% + ${s * 8}px)) rotate(${s * 2}deg)` })), { duration: 420, delay: 300 });
  };

  const asoma = () => {
    if (!jugando) return;
    const queda = fin - performance.now(), ritmo = Math.max(0, Math.min(1, queda / 30000));
    const libres = V.filter((v, i) => !v.dataset.quien && i !== ultima);
    const v = libres[Math.floor(Math.random() * libres.length)];
    if (v) { ultima = V.indexOf(v); abre(v, Math.random() < .68 ? 'novia' : 'suegra'); v.t = setTimeout(() => cierra(v), 950 + 750 * ritmo); }
    setTimeout(asoma, 480 + 380 * ritmo);
  };
  const cuentaAtras = () => {
    const s = Math.max(0, Math.ceil((fin - performance.now()) / 1000));
    $('segundos').textContent = s;
    if (!s) termina();
  };
  const termina = () => {
    jugando = false; clearInterval(reloj); V.forEach(cierra); rondas++;
    const p = PIROPOS[(puntos + rondas) % PIROPOS.length], n = `${puntos} ${puntos === 1 ? 'flor' : 'flores'}`;
    $('conqP').textContent = puntos >= 18 ? `${n}. Eso ya no es conquista, es matrimonio.` : puntos >= 9 ? `${n}. Ya le contestan el saludo. Cierra con este piropo:` : `${n}. Hasta al más galán lo dejan esperando. Prueba con este piropo:`;
    $('piropo').textContent = p; $('piropo').hidden = false;
    $('mandar').href = 'https://wa.me/?text=' + encodeURIComponent(`${p}\n\nSuso me ayudó con el piropo. Conquista tú también: https://www.susoelpaspi.com.co/#conquista`);
    $('mandar').hidden = false; $('jugar').hidden = false; $('jugar').textContent = 'Otra ronda';
  };
  const empieza = () => {
    if (jugando) return;
    V.forEach(cierra); jugando = true; puntos = 0; ultima = -1; fin = performance.now() + 30000;
    $('flores').textContent = 0; $('piropo').hidden = true; $('mandar').hidden = true; $('jugar').hidden = true;
    $('conqP').textContent = 'Flor para la enamorada. A la suegra, ni la mires.';
    pueblo.scrollIntoView({ block: 'nearest', behavior: calma ? 'auto' : 'smooth' });
    clearInterval(reloj); reloj = setInterval(cuentaAtras, 200); cuentaAtras(); setTimeout(asoma, 500);
  };
  $('jugar').addEventListener('click', empieza);
  V.forEach(v => v.addEventListener('click', () => {
    if (!jugando) return empieza();
    const quien = v.dataset.quien;
    if (!quien || v.dataset.dado) return;
    v.dataset.dado = 1; clearTimeout(v.t);
    puntos = Math.max(0, puntos + (quien === 'novia' ? 1 : -1));
    lanza(v, () => { $('flores').textContent = puntos; if (quien === 'suegra') baldado(v); setTimeout(() => { delete v.dataset.dado; cierra(v); }, 300); });
  }));
  abre(V[1], 'novia'); abre(V[4], 'suegra');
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
