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
$('anio').textContent = sig ? sig.a : '';
const abierta = vienen.find(f => !f.agotado);
$('proxima').innerHTML = sig
  ? `${fecha(sig)}<p>Próxima función<b>${esc(sig.obra)}</b>${esc(sig.teatro)}, ${esc(sig.ciudad)}</p><div class="falta" data-falta="${esc(sig.id)}">${cuenta(sig)}</div>${comprar(sig)}`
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
['funciones', 'quien', 'embolar', 'pide', 'cotiza'].forEach(id => seccion.observe($(id)));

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

/* ---------- Embolar ---------- */
{
  const CUERPO = 'M110 334C96 276 100 204 120 138C124 126 136 124 146 132C196 164 262 158 314 112L352 78C360 72 370 74 376 82C412 134 456 178 528 204C612 230 716 236 748 292C756 308 756 322 754 334Z';
  const LENGUA = 'M306 122L344 58C352 48 372 52 384 64L420 128L360 140Z';
  const COSTURA = 'M606 226C584 262 582 298 594 334M618 230C596 264 594 300 606 334M118 236C174 240 214 278 222 334M352 82C336 150 356 232 470 262C510 272 560 268 588 262M146 142C200 176 268 168 322 124';
  const CORDON = [[366, 98, 420, 86], [384, 122, 440, 112], [406, 146, 464, 138], [432, 168, 490, 162]];
  const estrella = (x, y, r, d) => `<path class="destello" style="--d:${d}s" fill="#fff" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z"/>`;
  const dibuja = (c, limpio) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 473" width="1200" height="660"${limpio ? ' role="img" aria-label="Zapato de cuero embolado"' : ''}><g transform="translate(6 34)">
    <defs><linearGradient id="g${limpio}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    ${limpio ? '<ellipse cx="430" cy="406" rx="370" ry="14" fill="#c98d00"/>' : ''}
    <path d="M112 350H296L288 400H120Z" fill="${c[4]}"/><path d="M100 332H758C776 334 774 362 752 364H440C400 366 360 372 296 372H112C98 370 94 340 100 332Z" fill="${c[4]}"/><path d="M104 342H766" stroke="${c[3]}" stroke-width="3" stroke-dasharray="9 6"/>
    <path d="${LENGUA}" fill="${c[2]}"/><path d="${CUERPO}" fill="url(#g${limpio})"/>
    <path d="M352 82C336 150 356 232 470 262C510 272 560 268 590 260C540 236 470 206 420 160Z" fill="${c[2]}" opacity=".5"/>
    <path d="${COSTURA}" fill="none" stroke="${c[3]}" stroke-width="3" stroke-dasharray="8 5"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${[640, 632, 628, 628, 630, 636][i]}" cy="${[244, 260, 276, 292, 308, 323][i]}" r="4" fill="${c[4]}"/>`).join('')}
    ${CORDON.map(l => `<path d="M${l[0]} ${l[1]}Q${(l[0] + l[2]) / 2} ${l[1] - 26} ${l[2]} ${l[3]}" fill="none" stroke="${c[4]}" stroke-width="11" stroke-linecap="round"/>`).join('')}
    ${limpio
      ? `<path d="M648 246C690 246 726 262 738 292C712 274 682 264 646 264Z" fill="url(#b)"/><path d="M430 186C480 222 540 236 596 236C540 252 470 240 424 200Z" fill="#fff" opacity=".55"/><path d="M130 158C122 200 118 240 122 284C134 240 136 200 142 164Z" fill="#fff" opacity=".7"/><path d="M190 196C240 204 290 192 326 166C326 184 330 200 336 212C290 226 230 222 190 196Z" fill="#fff" opacity=".28"/><path d="M240 318H560" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".22"/>${estrella(700, 246, 44, 0)}${estrella(136, 172, 34, .25)}${estrella(500, 214, 28, .5)}`
      : `<path d="M650 262l58 20M640 290l80 6M170 200l70 22M190 226l44 40M250 200l60 62M470 292l70 10M300 300l80-12M140 290l50 16M520 226l40 14" stroke="#d9c7b0" stroke-width="7" stroke-linecap="round" opacity=".55"/><path d="M104 334C200 300 300 322 420 306S640 310 754 322V334Z" fill="#b79a78" opacity=".8"/>`}
  </g></svg>`;
  // [luz, tono, sombra, costura, suela]
  const PARES = [['#e2323a', '#a50e14', '#5e070b', '#ffb9a0', '#2a1712'], ['#4a4344', '#1d1819', '#060505', '#8c8283', '#3a2115'], ['#4f97dc', '#1f4f82', '#0e2947', '#b9dcf5', '#2a1712']];
  const OPACO = ['#8d7868', '#75614f', '#5b4a3c', '#a8937d', '#4a3a2e'];

  const caja = $('zapato'), lienzo = $('polvo'), cx = lienzo.getContext('2d');
  const ESC = 1200 / 860, forma = new Path2D(CUERPO);
  let par = 0, celdas = [], total = 1, listo = false, t0 = 0, ult = null, turno = 0;

  const avance = () => {
    const v = Math.min(1, (total - celdas.length) / total / .93);
    $('medidor').style.setProperty('--v', v);
    $('medidor').setAttribute('aria-valuenow', Math.round(v * 100));
    return v;
  };
  const arranca = () => {
    const esta = ++turno;
    listo = false; t0 = 0; ult = null; caja.classList.remove('listo');
    $('brillante').innerHTML = dibuja(PARES[par], 1);
    celdas = [];
    for (let y = 60; y < 334; y += 16) for (let x = 96; x < 756; x += 16) if (cx.isPointInPath(forma, x, y)) celdas.push([(x + 6) * ESC, (y + 34) * ESC]);
    total = celdas.length;
    avance();
    $('embP').textContent = 'Frota el trapo de lado a lado hasta que brille.';
    const i = new Image();
    i.onload = () => {
      if (esta !== turno) return;
      cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, 1200, 660); cx.drawImage(i, 0, 0, 1200, 660); cx.globalCompositeOperation = 'destination-out';
    };
    i.src = 'data:image/svg+xml,' + encodeURIComponent(dibuja(OPACO, 0));
  };
  const termina = solo => {
    listo = true; celdas = []; avance();
    cx.clearRect(0, 0, 1200, 660); caja.classList.add('listo');
    const s = Math.max(1, Math.round((performance.now() - t0) / 1000));
    $('embP').textContent = solo ? 'Quedó como un espejo. Se nota la experiencia.' : `Quedó como un espejo. Te tomó ${s} ${s === 1 ? 'segundo' : 'segundos'}.`;
  };
  const RADIO = 74;
  const frota = (x, y) => {
    if (listo) return;
    t0 ||= performance.now();
    const [ax, ay] = ult || [x, y];
    cx.lineWidth = RADIO * 2; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(ax, ay); cx.lineTo(x + .1, y); cx.stroke();
    const dx = x - ax, dy = y - ay, l2 = dx * dx + dy * dy || 1;
    celdas = celdas.filter(([a, b]) => {
      const t = Math.max(0, Math.min(1, ((a - ax) * dx + (b - ay) * dy) / l2));
      return Math.hypot(a - ax - t * dx, b - ay - t * dy) > RADIO;
    });
    ult = [x, y];
  };
  const trapo = (px, py, giro) => { caja.style.setProperty('--tx', px + 'px'); caja.style.setProperty('--ty', py + 'px'); caja.style.setProperty('--tr', giro + 'deg'); };
  const pasa = e => {
    if (listo) return;
    const r = lienzo.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    trapo(px, py, Math.sin(px / 22) * 14);
    frota(px * 1200 / r.width, py * 660 / r.height);
    if (avance() >= 1) termina(false);
  };
  caja.addEventListener('pointerdown', e => { ult = null; pasa(e); });
  caja.addEventListener('pointermove', pasa);
  caja.addEventListener('pointerleave', () => { ult = null; });
  $('otro').addEventListener('click', () => { par = (par + 1) % PARES.length; arranca(); });
  $('solo').addEventListener('click', () => {
    arranca(); t0 = performance.now();
    if (calma) return termina(true);
    const esta = turno, k = () => {
      if (esta !== turno || listo) return;
      const t = (performance.now() - t0) / 2600;
      if (t >= 1) return termina(true);
      const x = 130 + 960 * t, y = 330 + 170 * Math.sin(t * 60);
      trapo(x * lienzo.clientWidth / 1200, y * lienzo.clientHeight / 660, Math.sin(t * 60) * 16);
      frota(x, y); avance(); requestAnimationFrame(k);
    };
    // Espera a que el zapato opaco esté pintado antes de empezar a frotar.
    setTimeout(() => { t0 = performance.now(); k(); }, 120);
  });
  arranca();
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
