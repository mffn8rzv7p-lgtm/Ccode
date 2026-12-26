/* Interfaz */
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), lec = $('#leccion'), modal = $('#modal');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bocina = (txt, c = '') => hayVoz() ? `<button class="bocina ${c}" data-decir="${esc(txt)}" aria-label="Escuchar">${pic('speaker-high-volume')}</button>` : '';
const conAyuda = s => s.split(/(\s+)/).map(t => { const k = t.toLowerCase().replace(/’/g, "'").replace(/[^a-z']/g, ''); return GLOSARIO[k] ? `<button class="pal" data-gl="${esc(GLOSARIO[k])}">${esc(t)}</button>` : esc(t); }).join('');
const avisar = m => { const a = $('#aviso'); a.textContent = m; a.className = 've'; clearTimeout(avisar.t); avisar.t = setTimeout(() => a.className = '', 3200); };
const abrir = (h, c = '') => { modal.className = c; modal.innerHTML = h; if (!modal.open) modal.showModal(); };
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

/* ---------- Bienvenida ---------- */
function bienvenida() {
  document.body.className = 'intro';
  app.innerHTML = `<main class="hola"><div class="cuadro">${escena('sidney', 'xMax')}${guaca('fiesta')}</div>
  <form id="alta"><h1>Aprende inglés viajando con Guaca</h1><p>Lecciones de cinco minutos, desde cero. Seis ciudades, seis sellos en tu pasaporte.</p>
  <label for="nombre">¿Cómo te llamas?</label><input id="nombre" maxlength="24" autocomplete="given-name" placeholder="Tu nombre" required>
  <fieldset><legend>¿Cuánto quieres practicar al día?</legend>${[[15, 'Suave', '1 lección'], [30, 'Constante', '2 lecciones'], [50, 'Intenso', '3 lecciones']].map(([v, a, b]) => `<label class="meta"><input type="radio" name="meta" id="meta${v}" value="${v}" ${v === 30 ? 'checked' : ''}><span><b>${a}</b>${b}</span></label>`).join('')}</fieldset>
  <button class="btn oro">Empezar el viaje</button></form></main>`;
  $('#alta').onsubmit = e => { e.preventDefault(); const n = $('#nombre').value.trim(); if (!n) return; S.nombre = n; S.meta = +$('[name=meta]:checked').value; guardar(); document.body.className = ''; pintar(); };
}

/* ---------- Marco ---------- */
const VISTAS = [['mapa', 'Mapa', 'world-map'], ['practica', 'Práctica', 'brain'], ['tienda', 'Tienda', 'shopping-cart'], ['perfil', 'Pasaporte', 'passport-control']];
let vista = 'mapa';
function pintar(arriba) {
  if (!S.nombre) return bienvenida();
  const h = location.hash.slice(1); vista = VISTAS.some(v => v[0] === h) ? h : 'mapa';
  app.innerHTML = `<div class="marco ${vista}"><nav aria-label="Secciones"><a class="logo" href="#mapa">${guaca('normal')}<b>Guaca</b></a>${VISTAS.map(([k, n, i]) => `<a href="#${k}" ${k === vista ? 'aria-current="page"' : ''}>${pic(i)}<span>${n}</span></a>`).join('')}</nav>
  <header class="datos"><span title="Racha de días">${pic('fire', S.racha ? '' : 'gris')}<b>${S.racha}</b><i>${S.racha === 1 ? 'día' : 'días'}</i></span><span title="Gemas">${pic('gem-stone')}<b>${S.gemas}</b><i>gemas</i></span><button data-act="vidas" title="Vidas">${pic('red-heart')}<b id="nvidas">${S.op.relax ? 'Sin límite' : S.vidas}</b><i>${S.op.relax ? '' : 'vidas'}</i></button><button data-act="ajustes" aria-label="Ajustes">${pic('gear')}</button></header>
  <main>${({ mapa: vMapa, practica: vPractica, tienda: vTienda, perfil: vPerfil })[vista]()}</main></div>`;
  if (arriba) scrollTo(0, 0);
  if (vista === 'mapa' && arriba) { const a = $('.nodo.ahora'), i = actual(); if (a && i && (i[0] || i[1] > 1)) a.scrollIntoView({ block: 'center' }); }
}
addEventListener('hashchange', () => { if (lec.hidden) pintar(true); });

function panelHoy() {
  const d = hoy(), pct = Math.min(100, d.xp / S.meta * 100), cob = S.cobro[fecha()] || [];
  return `<aside><section class="metad"><div class="anillo" style="--p:${pct}">${pic(pct >= 100 ? 'trophy' : 'high-voltage')}</div><div><h2>Meta de hoy</h2><p><b>${d.xp}</b> de ${S.meta} XP</p></div></section>
  <section><h2>Misiones del día</h2>${misiones().map(([k, n, t, i]) => { const v = Math.min(n, d[k]), ok = v >= n, ya = cob.includes(k); return `<div class="mision">${pic(i)}<div><p>${t}</p><div class="barra"><i style="width:${v / n * 100}%"></i></div></div>${ya ? '<small>Cobrada</small>' : ok ? `<button class="btn oro mini" data-act="cobrar" data-k="${k}">+15 ${pic('gem-stone')}</button>` : `<small>${v}/${n}</small>`}</div>`; }).join('')}</section>
  <section class="dato"><h2>Palabra del día</h2>${(() => { const w = PAL[Math.floor(Date.parse(fecha() + 'T12:00Z') / DIA) * 7 % PAL.length]; return `<div class="pdia">${pic(w.d)}<div><b lang="en">${w.en}</b><p>${w.es}. Suena «${w.son}»</p></div>${bocina(w.en)}</div>`; })()}</section></aside>`;
}

const XS = [150, 78, 150, 222, 150], ALTO = 132;
function vMapa() {
  const ac = actual();
  return `<div class="mapa">${CURSO.map((u, i) => {
    const libre = abierta(i), sello = S.sellos[u.id];
    const nodos = [0, 1, 2, 3, 4].map(n => {
      const id = `${u.id}-${n}`, st = n === 4 ? (sello ? 3 : 0) : S.hecho[id] || 0, ahora = ac && ac[0] === i && ac[1] === n;
      const ok = libre && (n === 0 || S.hecho[`${u.id}-${n - 1}`]);
      const dib = n === 4 ? 'trophy' : n === 3 ? 'speech-balloon' : u.palabras[n * 4][2], nom = n === 4 ? 'Reto del sello' : u.lecciones[n];
      return `<div class="paso" style="left:${XS[n]}px;top:${n * ALTO}px"><button class="nodo ${st ? 'hecho' : ''} ${ahora ? 'ahora' : ''} ${ok ? '' : 'cerrado'}" data-act="nodo" data-u="${i}" data-n="${n}" ${ok ? '' : 'aria-disabled="true"'} aria-label="${esc(nom)}${ok ? '' : ', bloqueada'}">${pic(dib)}${ok ? '' : pic('locked', 'candado')}</button><b>${esc(nom)}</b>${st && n < 4 ? `<span class="estrellas" aria-label="${st} de 3 estrellas">${rep(3, k => pic('star', k < st ? '' : 'gris'))}</span>` : ''}</div>${ahora ? `<div class="aqui" style="top:${n * ALTO - 18}px;left:${XS[n] > 150 ? 20 : XS[n] + 58}px">${guaca('normal', S.gorro)}</div>` : ''}`;
    }).join('');
    const pts = XS.map((x, n) => [x, n * ALTO + 40]), linea = pts.map(([x, y], n) => n ? `C${pts[n - 1][0]} ${y - 60} ${x} ${y - 70} ${x} ${y}` : `M${x} ${y}`).join('');
    return `<section class="unidad ${libre ? '' : 'lejos'}" style="--suelo:${ESCENAS[u.escena].suelo}"><div class="portada">${escena(u.escena)}</div><header><div><p>${esc(u.lugar)}</p><h2>${esc(u.titulo)}</h2><p>${esc(u.meta)}</p></div><button class="btn claro" data-act="guia" data-u="${i}">${pic('spiral-notepad')}Guía</button></header>
    <div class="ruta" style="height:${5 * ALTO + 10}px"><svg viewBox="0 0 300 ${5 * ALTO}" aria-hidden="true"><path d="${linea}"/></svg>${nodos}</div>
    ${libre && !sello && !S.hecho[`${u.id}-3`] ? `<button class="salto" data-act="saltar" data-u="${i}">¿Ya sabes esto? Presenta el reto y salta la unidad</button>` : ''}</section>`;
  }).join('')}</div>${panelHoy()}`;
}

function vPractica() {
  const v = vencidas().length, e = Object.keys(S.err).length, c = Object.values(S.pal), n = c.length;
  const cajas = [['Nuevas', x => x <= 1], ['En camino', x => x === 2 || x === 3], ['Dominadas', x => x >= 4]].map(([t, f]) => [t, c.filter(p => f(p[0])).length]);
  return `<div class="hoja"><h1>Práctica</h1><section class="repaso"><div><h2>${n ? v ? `${plural(v, 'palabra lista', 'palabras listas')} para repasar` : 'Tu memoria está al día' : 'Aún no hay nada que repasar'}</h2><p>${n ? `Guaca te trae cada palabra justo antes de que se te olvide${e ? `, junto con ${plural(e, 'frase que fallaste', 'frases que fallaste')}` : ''}. Repasar no gasta vidas: te devuelve una.` : 'Termina tu primera lección y aquí aparecerán tus palabras, justo cuando toque repasarlas.'}</p><button class="btn oro" data-act="${n ? 'repaso' : 'seguir'}">${n ? 'Repasar ahora' : 'Ir a la primera lección'}</button></div>${guaca(v ? 'normal' : 'feliz', S.gorro)}</section>
  <h2>Minijuegos</h2><div class="juegos"><button data-act="lluvia" class="j1">${pic('balloon')}<b>Lluvia de palabras</b><span>Traduce cada globo antes de que toque el suelo.</span><small>Récord: ${S.record.lluvia}</small></button><button data-act="memoria" class="j2">${pic('puzzle-piece')}<b>Memorama</b><span>Encuentra cada palabra y su dibujo.</span><small>${S.record.memoria ? `Récord: ${S.record.memoria} intentos` : 'Sin récord aún'}</small></button></div>
  <h2>Tu vocabulario</h2>${n ? `<div class="cajas">${cajas.map(([t, k]) => `<div><b>${k}</b>${t}</div>`).join('')}</div><ul class="vocab">${PAL.filter(w => S.pal[w.en]).map(w => `<li>${pic(w.d)}<div><b lang="en">${w.en}</b><span>${w.es}</span></div><span class="fuerza" aria-label="Fuerza ${S.pal[w.en][0]} de 5">${rep(5, i => `<i class="${i < S.pal[w.en][0] ? 'on' : ''}"></i>`)}</span>${bocina(w.en)}</li>`).join('')}</ul>` : `<p>Vas a aprender ${PAL.length} palabras a lo largo del viaje. Cada una que veas quedará guardada aquí.</p>`}</div>`;
}

function vTienda() {
  const it = (i, t, d, p, act, k, dis) => `<li>${pic(i)}<div><b>${t}</b><p>${d}</p></div><button class="btn ${dis ? '' : 'oro'} mini" data-act="${act}" data-k="${k}" ${dis === true ? 'disabled' : ''}>${typeof dis === 'string' ? dis : dis ? 'Listo' : `${p} ${pic('gem-stone')}`}</button></li>`;
  return `<div class="hoja"><h1>Tienda</h1><p>Tienes <b>${plural(S.gemas, 'gema', 'gemas')}</b>. Se ganan con lecciones, misiones y logros. Aquí nada se paga con dinero.</p>
  <ul class="tienda">${it('red-heart', 'Recargar vidas', 'Vuelve a tener las cinco.', 30, 'comprar', 'vidas', S.vidas >= MAXV || S.op.relax)}${it('snowflake', 'Protector de racha', `Guarda tu racha si faltas un día. Tienes ${S.escudos} de 2.`, 40, 'comprar', 'escudo', S.escudos >= 2)}</ul>
  <h2>El guardarropa de Guaca</h2><div class="ropero"><div class="maniqui">${guaca('feliz', S.gorro)}</div><ul class="tienda">${Object.entries(GORROS).map(([k, [n, p]]) => it(k, n, S.gorro === k ? 'Lo lleva puesto.' : S.gorros.includes(k) ? 'Ya es tuyo.' : 'Para viajar con estilo.', p, 'gorro', k, S.gorro === k ? 'Quitar' : S.gorros.includes(k) ? 'Poner' : false)).join('')}</ul></div></div>`;
}

function vPerfil() {
  const nv = nivel(S.xp), h = fecha(), dow = (new Date().getDay() + 6) % 7, lun = masDias(h, -dow), xp = f => S.dias[f]?.xp || 0;
  const sem = [...'LMXJVSD'].map((l, i) => [l, xp(masDias(lun, i)), i]), tot = sem.reduce((a, x) => a + x[1], 0), prev = rep(7, i => xp(masDias(lun, i - 7)) + ' ').trim().split(' ').reduce((a, x) => a + +x, 0), max = Math.max(S.meta, ...sem.map(x => x[1]));
  return `<div class="hoja"><section class="carne"><div class="foto">${guaca('normal', S.gorro)}</div><div><p>Pasaporte de</p><h1>${esc(S.nombre)}</h1><p>Nivel ${nv.n}, ${rango(nv.n)}</p><div class="barra"><i style="width:${nv.tengo / nv.falta * 100}%"></i></div><p>${nv.falta - nv.tengo} XP para el nivel ${nv.n + 1}</p></div></section>
  <h2>Sellos</h2><div class="sellos">${CURSO.map((u, i) => S.sellos[u.id] ? `<div class="sello" style="--c:${ESCENAS[u.escena].suelo};--r:${[-7, 5, -3, 8, -5, 4][i]}deg"><b>${u.lugar}</b>${pic('airplane')}<span>${S.sellos[u.id].split('-').reverse().join('/')}</span></div>` : `<div class="sello vacio"><b>${u.lugar}</b><span>Por visitar</span></div>`).join('')}</div>
  <h2>Tu semana</h2><p>${tot} XP esta semana. ${prev ? tot >= prev ? `Ya superaste los ${prev} de la semana pasada.` : `Te faltan ${prev - tot} para superar tu semana pasada.` : 'La próxima semana competirás contra este número.'}</p>
  <div class="semana">${sem.map(([l, x, i]) => `<div class="${i === dow ? 'hoy' : ''}"><span>${x || ''}</span><i style="height:${x / max * 110 + 4}px"></i><b>${l}</b></div>`).join('')}</div>
  <div class="cajas"><div><b>${S.xp}</b>XP en total</div><div><b>${S.mejor}</b>mejor racha</div><div><b>${Object.keys(S.pal).length}</b>palabras vistas</div><div><b>${S.stats.combo}</b>mejor combo</div></div>
  <h2>Logros</h2><ul class="logros">${LOGROS.map(([t, d, i], k) => `<li class="${S.logros.includes(k) ? '' : 'no'}">${pic(i)}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul></div>`;
}

/* ---------- Lección ---------- */
let L = null, reloj = 0;
const VERDE = ['¡Muy bien!', '¡Eso es!', '¡Perfecto!', '¡Vas volando!', '¡Correcto!'];
function iniciar(tipo, pasos, extra = {}) {
  if (!pasos.length) return avisar('Todavía no hay nada para practicar.');
  if (tipo === 'leccion' && !S.op.relax && S.vidas < 1) return sinVidas();
  L = { tipo, pasos, i: 0, total: pasos.length, hechos: 0, bien: 0, mal: 0, combo: 0, maxc: 0, pb: new Set(), pm: new Set(), rep: 0, ...extra };
  document.body.classList.add('en-leccion'); lec.hidden = false; app.inert = true; paso();
}
function salir() { clearInterval(reloj); cancelAnimationFrame(reloj); try { speechSynthesis.cancel(); } catch { } L = null; lec.hidden = true; lec.innerHTML = ''; app.inert = false; document.body.classList.remove('en-leccion'); pintar(true); }
const TIT = { consejo: 'Consejo de Guaca', nueva: 'Palabra nueva', dibujo: 'Elige el dibujo', significa: '¿Qué significa?', oido: '¿Qué palabra oyes?', parejas: 'Une las parejas', hueco: 'Completa la frase', hablar: 'Dilo en voz alta', escribir: 'Escríbelo en inglés', dictado: 'Arma lo que escuchas', pregunta: '¿Entendiste?' };
const ops = (arr, f, c = '') => `<div class="ops ${c}" role="group">${arr.map((o, i) => `<button class="op" data-op="${i}" aria-pressed="false">${f(o)}</button>`).join('')}</div>`;

const DIB = {
  consejo: s => `<div class="consejo">${guaca('feliz', S.gorro)}<div class="globo"><h3>${s.c[0]}</h3><p>${s.c[1]}</p><ul>${s.c[2].map(([a, b]) => `<li>${bocina(a)}<div><b lang="en">${a}</b><span>${b}</span></div></li>`).join('')}</ul></div></div>`,
  nueva: s => `<div class="carta">${pic(s.w.d)}<div><b lang="en">${s.w.en}</b><p>${s.w.es}</p><p class="son">Suena como «${s.w.son}»</p></div>${bocina(s.w.en, 'grande')}</div>`,
  dibujo: s => `<p class="enun" lang="en">${bocina(s.w.en)}${s.w.en}</p>${ops(s.o, o => pic(o.d) + `<span class="oculto">${o.es}</span>`, 'dibs')}`,
  significa: s => `<p class="enun" lang="en">${bocina(s.w.en)}${s.w.en}</p>${ops(s.o, o => o.es)}`,
  oido: s => `<div class="oir">${bocina(s.w.en, 'grande')}<button class="bocina" data-lento="${s.w.en}" aria-label="Escuchar lento">${pic('turtle')}</button></div>${ops(s.o, o => `<span lang="en">${o.en}</span>`)}<button class="enlace" data-act="nooir" data-t="${esc(s.w.en)}">No puedo escuchar ahora</button>`,
  parejas: s => `<div class="parejas"><div>${s.a.map(w => `<button class="op" data-par="${w.en}" data-lado="a" lang="en">${w.en}</button>`).join('')}</div><div>${s.b.map(w => `<button class="op" data-par="${w.en}" data-lado="b">${w.es}</button>`).join('')}</div></div>`,
  hueco: s => `<p class="enun frase" lang="en">${s.h.t.split('___').map(conAyuda).join('<span class="hueco" id="hueco"></span>')}</p><p class="trad">${s.h.es}</p>${ops(s.o, o => `<span lang="en">${o}</span>`, 'cortas')}`,
  orden: s => `<p class="enun frase" lang="${s.dir === 'en' ? 'es' : 'en'}">${s.dir === 'en' ? s.f.es : bocina(s.f.en) + `<span>${conAyuda(s.f.en)}</span>`}</p><div class="linea" id="linea" aria-label="Tu respuesta"></div><div class="fichas" id="fichas" lang="${s.dir}"></div>`,
  dictado: s => `<div class="oir">${bocina(s.f.en, 'grande')}<button class="bocina" data-lento="${esc(s.f.en)}" aria-label="Escuchar lento">${pic('turtle')}</button></div><div class="linea" id="linea" aria-label="Tu respuesta"></div><div class="fichas" id="fichas" lang="en"></div><button class="enlace" data-act="nooir" data-t="${esc(s.f.es)}">No puedo escuchar ahora</button>`,
  escribir: s => `<p class="enun frase">${s.f.es}</p><textarea id="texto" lang="en" rows="2" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Escribe en inglés" aria-label="Tu respuesta en inglés"></textarea>`,
  hablar: s => `<p class="enun frase" lang="en">${bocina(s.f.en)}<span>${conAyuda(s.f.en)}</span></p><p class="trad">${s.f.es}</p><button class="mic" data-act="mic">${pic('microphone')}<span>Toca y habla</span></button><p id="oi" class="trad" role="status"></p><button class="enlace" data-act="nohablar">No puedo hablar ahora</button>`,
  charla: s => { const T = s.c.turnos, b = (t, es, yo) => `<div class="dice ${yo ? 'yo' : ''}">${yo ? '' : pic(s.c.dibujo)}<div><p lang="en">${yo ? '' : bocina(t)}${conAyuda(t)}</p>${es ? `<details><summary>Ver traducción</summary>${es}</details>` : ''}</div></div>`; return `${s.i ? '' : `<p class="ambiente">${s.c.escena}</p>`}<div class="chat">${T.slice(0, s.i).map(t => b(t[0]) + b(t[2][0], '', 1)).join('')}${b(T[s.i][0], T[s.i][1])}</div>${ops(s.o, o => `<span lang="en">${o}</span>`)}`; },
  pregunta: s => `<p class="enun frase">${s.p[0]}</p>${ops(s.o, o => o)}`
};
function paso() {
  const s = L.pasos[L.i]; L.resp = null; L.fase = 'resp';
  const titulo = s.t === 'orden' ? (s.dir === 'en' ? 'Tradúcelo al inglés' : 'Tradúcelo al español') : s.t === 'charla' ? `Conversación con ${s.c.quien}` : TIT[s.t];
  lec.innerHTML = `<header><button class="cerrar" data-act="cerrar" aria-label="Salir de la lección"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="barra" role="progressbar" aria-label="Avance" aria-valuenow="${Math.round(L.hechos / L.total * 100)}"><i style="width:${L.hechos / L.total * 100}%"></i></div>${L.combo > 2 ? `<span class="combo">${pic('fire')}${L.combo}</span>` : ''}<span class="v">${L.tipo === 'leccion' && !S.op.relax ? pic('red-heart') + S.vidas : ''}</span></header>
  <main class="t-${s.t}"><h2 tabindex="-1">${esc(titulo)}${s.rep ? '<small>Otra oportunidad</small>' : ''}</h2>${DIB[s.t](s)}</main>
  <footer id="pie"><div><p id="veredicto" role="status"></p><button class="btn oro" id="ok" ${s.libre ? '' : 'disabled'}>${s.libre ? 'Entendido' : 'Comprobar'}</button></div></footer>`;
  lec.scrollTop = 0; if (s.t === 'charla') $('.chat', lec).lastElementChild.scrollIntoView({ block: 'nearest' });
  if (s.fichas) fichas(s);
  if (s.t === 'escribir') $('#texto').focus({ preventScroll: true }); else $('h2', lec).focus({ preventScroll: true });
  const auto = { nueva: s.w?.en, oido: s.w?.en, dictado: s.f?.en, charla: s.t === 'charla' && s.c.turnos[s.i][0] }[s.t];
  if (auto && S.op.oir) decir(auto);
}
function fichas(s) {
  $('#linea').innerHTML = s.sel.map(i => `<button class="ficha" data-quita="${i}">${esc(s.fichas[i])}</button>`).join('');
  $('#fichas').innerHTML = s.fichas.map((f, i) => `<button class="ficha" data-pon="${i}" ${s.sel.includes(i) ? 'disabled' : ''}>${esc(f)}</button>`).join('');
  L.resp = s.sel.length ? s.sel.map(i => s.fichas[i]).join(' ') : null; $('#ok').disabled = !s.sel.length;
}
function revisar() {
  const s = L.pasos[L.i];
  if (L.fase === 'fin' || s.libre) return avanzar();
  if (L.resp === null) return;
  let ok, sol = '', nota = '';
  if (s.w) { ok = s.o[L.resp].en === s.w.en; sol = `<b lang="en">${s.w.en}</b> es «${s.w.es}».`; if (!ok && s.t !== 'oido') nota = ` Elegiste <b lang="en">${s.o[L.resp].en}</b>, «${s.o[L.resp].es}».`; }
  else if (s.t === 'hueco') { ok = s.o[L.resp] === s.h.o[0]; sol = s.h.pq; }
  else if (s.t === 'charla') { const t = s.c.turnos[s.i]; ok = s.o[L.resp] === t[2][0]; sol = `${ok ? '' : `<b lang="en">${t[2][0]}</b><br>`}«${t[3]}» ${t[4]}`; }
  else if (s.t === 'pregunta') { ok = s.o[L.resp] === s.p[1][0]; sol = `Respuesta: ${s.p[1][0]}.`; }
  else {
    const en = s.t === 'escribir' || s.t === 'dictado' || s.dir === 'en', buena = en ? s.f.en : s.f.es, r = s.t === 'escribir' ? corregir(L.resp, [s.f.en, ...s.f.alt]) : { ok: [buena, ...(s.dir === 'en' && s.t === 'orden' ? s.f.alt : [])].some(b => norma(b) === norma(L.resp)) };
    ok = r.ok; sol = `<b lang="${en ? 'en' : 'es'}">${esc(buena)}</b>${s.t === 'dictado' ? ` ${s.f.es}` : ''}`;
    if (r.casi) nota = ` Ojo con la ortografía: <b>${r.casi}</b>.`;
  }
  if (s.o) lec.querySelectorAll('.op').forEach((b, i) => { b.disabled = true; const o = s.o[i], good = s.w ? o.en === s.w.en : o === (s.h?.o || s.p?.[1] || s.c?.turnos[s.i][2])[0]; if (good) b.classList.add('si'); else if (i === L.resp) b.classList.add('no'); });
  resultado(ok, sol + nota);
}
function resultado(ok, txt, neutro) {
  const s = L.pasos[L.i]; L.fase = 'fin'; L.ok = ok;
  lec.querySelectorAll('.ficha,#texto,.mic,[data-act=nooir],[data-act=nohablar]').forEach(b => b.disabled = true);
  if (!neutro) {
    if (ok) { L.combo++; L.maxc = Math.max(L.maxc, L.combo); if (!s.rep) L.bien++; if (s.k) L.pb.add(s.k); if (s.id && L.tipo === 'repaso') delete S.err[s.id]; FX.bien(); }
    else { L.combo = 0; if (!s.rep) L.mal++; if (s.k) L.pm.add(s.k); if (s.id && !/^hablar$/.test(s.t)) S.err[s.id] = 1; if (L.tipo === 'leccion') quitarVida(); FX.mal(); guardar(); }
  }
  $('#pie').className = ok ? 'si' : 'no';
  $('#veredicto').innerHTML = `<strong>${neutro ? 'Seguimos' : ok ? (L.combo > 0 && L.combo % 5 === 0 ? `¡Combo de ${L.combo}!` : azar(VERDE)) : 'Casi. Así es:'}</strong><span>${txt}</span>`;
  $('#pie > div').insertAdjacentHTML('afterbegin', guaca(ok ? 'feliz' : 'triste', S.gorro));
  const b = $('#ok'); b.disabled = false; b.textContent = 'Continuar'; b.focus({ preventScroll: true });
  if (L.tipo === 'leccion' && !S.op.relax) $('header .v', lec).innerHTML = pic('red-heart') + S.vidas;
}
function avanzar() {
  const s = L.pasos[L.i];
  const repite = !s.libre && !L.ok && (L.tipo === 'leccion' || L.tipo === 'repaso') && s.t !== 'charla' && s.t !== 'pregunta';
  if (repite) { const c = { ...s, rep: true }; if (c.sel) { c.sel = []; c.fichas = mezcla(c.fichas); } if (c.o) c.o = mezcla(c.o); L.pasos.push(c); } else L.hechos++;
  if (L.tipo === 'leccion' && !S.op.relax && S.vidas < 1 && !L.ok && !s.libre) return sinVidas();
  L.i++; L.ok = true;
  L.i < L.pasos.length ? paso() : terminar();
}
function sinVidas() {
  const min = Math.max(1, Math.ceil((REGEN - (Date.now() - S.vidaT)) / MIN)), tiene = Object.keys(S.pal).length || L?.pb.size;
  abrir(`${guaca('triste', S.gorro)}<h2>Te quedaste sin vidas</h2><p>Equivocarse es parte de aprender. Recuperas una en ${plural(min, 'minuto', 'minutos')}, o ahora mismo:</p>${tiene ? '<button class="btn oro" data-act="repaso">Repasar y ganar una vida</button>' : ''}<button class="btn" data-act="comprar" data-k="vidas" ${S.gemas < 30 ? 'disabled' : ''}>Recargar por 30 ${pic('gem-stone')}</button><button class="btn" data-act="relax">Activar modo sin vidas</button><button class="enlace" data-act="irse">${L ? 'Salir de la lección' : 'Volver al mapa'}</button>`);
  if (L) { anotarPalabras(L.pb, L.pm); guardar(); }
}

function premiar({ xp, gemas = 0, tipo }) {
  const d = hoy(), n0 = nivel(S.xp).n, antes = d.xp;
  S.xp += xp; d.xp += xp; S.gemas += gemas;
  if (tipo === 'juego') { d.j++; S.stats.juegos++; }
  const extra = [];
  if (S.ultimo !== fecha()) { S.racha = S.ultimo === masDias(fecha(), -1) ? S.racha + 1 : 1; S.ultimo = fecha(); S.mejor = Math.max(S.mejor, S.racha); extra.push(['fire', S.racha === 1 ? 'Empezaste una racha' : `Racha de ${S.racha} días`, S.racha === 1 ? 'Vuelve mañana para que crezca.' : 'Tu constancia es lo que más enseña.']); }
  if (antes < S.meta && d.xp >= S.meta) { S.gemas += 10; extra.push(['trophy', 'Meta del día cumplida', '+10 gemas']); }
  const n1 = nivel(S.xp).n; if (n1 > n0) { S.gemas += 10; extra.push(['high-voltage', `Subiste al nivel ${n1}`, `${rango(n1)}. +10 gemas`]); }
  LOGROS.forEach(([t, de, i, f], k) => { if (!S.logros.includes(k) && f(S)) { S.logros.push(k); S.gemas += 20; extra.push([i, `Logro: ${t}`, `${de}. +20 gemas`]); } });
  guardar(); return extra;
}
const confeti = () => quieto ? '' : `<div class="confeti" aria-hidden="true">${rep(36, i => `<i style="left:${(i * 37) % 100}%;background:${['#ffc21a', '#1f66f0', '#ff5a4d', '#35b26b'][i % 4]};animation-delay:${(i * 53) % 900}ms;rotate:${i * 40}deg"></i>`)}</div>`;
function final({ animo, titulo, texto, cifras, extra, botones, sello = '' }) {
  if (animo !== 'triste') FX.fin(); else FX.mal();
  lec.innerHTML = `<main class="final">${animo === 'fiesta' ? confeti() : ''}${sello || guaca(animo, S.gorro)}<h2 tabindex="-1">${titulo}</h2><p>${texto}</p><div class="cajas">${cifras.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</div>${extra.map(([i, a, b]) => `<div class="extra">${pic(i)}<div><b>${a}</b><span>${b}</span></div></div>`).join('')}<div class="botones">${botones}</div></main>`;
  lec.scrollTop = 0; $('h2', lec).focus({ preventScroll: true }); L = null;
}
function terminar() {
  const { tipo, u, n, bien, mal, maxc } = L, pct = Math.round(bien / Math.max(1, bien + mal) * 100), d = hoy(), charla = n === 3;
  anotarPalabras(L.pb, L.pm); d.c = Math.max(d.c, maxc); S.stats.combo = Math.max(S.stats.combo, maxc);
  const volver = '<button class="btn oro" data-act="irse">Continuar</button>';
  if (tipo === 'reto') {
    const U = CURSO[u];
    if (pct < 80) { guardar(); return final({ animo: 'triste', titulo: 'Este sello se resiste', texto: `Necesitas 80% y sacaste ${pct}%. Repasa la guía o las lecciones y vuelve cuando quieras: no pierdes nada.`, cifras: [[bien, 'aciertos'], [mal, 'errores']], extra: [], botones: `<button class="btn oro" data-act="reto" data-u="${u}">Intentar otra vez</button><button class="btn" data-act="irse">Volver al mapa</button>` }); }
    const nuevo = !S.sellos[U.id]; S.sellos[U.id] ??= fecha(); for (let i = 0; i < 4; i++) S.hecho[`${U.id}-${i}`] ||= 1;
    const g = nuevo ? 30 : 5, extra = premiar({ xp: 25, gemas: g }), sig = CURSO[u + 1];
    return final({ animo: 'fiesta', sello: `<div class="sello grande" style="--c:${ESCENAS[U.escena].suelo};--r:-6deg"><b>${U.lugar}</b>${pic('airplane')}<span>${fecha().split('-').reverse().join('/')}</span></div>`, titulo: '¡Sello conseguido!', texto: nuevo ? sig ? `Próximo destino: ${sig.lugar}.` : 'Completaste el viaje entero. Sigue repasando para que no se te olvide.' : `Volviste a superar el reto de ${U.lugar}.`, cifras: [[pct + '%', 'precisión'], ['+25', 'XP'], ['+' + g, 'gemas']], extra, botones: volver });
  }
  let xp, gemas = 5;
  if (tipo === 'repaso') { d.r++; xp = 10; if (S.vidas < MAXV) S.vidas++; }
  else {
    const id = `${CURSO[u].id}-${n}`; S.hecho[id] = Math.max(S.hecho[id] || 0, pct >= 95 ? 3 : pct >= 80 ? 2 : 1);
    d.l++; S.stats.lecciones++; if (charla) S.stats.charlas++; if (!mal) { d.p++; S.stats.perfectas++; }
    xp = 12;
  }
  const bono = (mal ? 0 : 5) + (maxc >= 8 ? 3 : 0); xp += bono;
  const extra = premiar({ xp, gemas });
  if (tipo === 'repaso' && !S.op.relax) extra.unshift(['red-heart', 'Recuperaste una vida', `Tienes ${S.vidas} de ${MAXV}.`]);
  final({ animo: 'fiesta', titulo: tipo === 'repaso' ? 'Repaso terminado' : mal ? charla ? '¡Buena conversación!' : '¡Lección terminada!' : '¡Impecable, sin errores!', texto: mal ? 'Lo que fallaste volverá en tus repasos hasta que se quede contigo.' : bono ? `Incluye ${bono} XP extra por tu precisión.` : '', cifras: [[pct + '%', 'precisión'], ['+' + xp, 'XP'], [maxc, 'mejor combo'], ['+' + gemas, 'gemas']], extra, botones: volver });
}

/* ---------- Voz del estudiante ---------- */
function escuchar(b) {
  const s = L.pasos[L.i]; if (b.classList.contains('oyendo')) return;
  try { speechSynthesis.cancel(); } catch { }
  const r = new Rec(), mio = L, id = L.i; let algo = false; r.lang = 'en-US'; r.maxAlternatives = 4;
  const vigente = () => L === mio && L.i === id && L.fase === 'resp';
  b.classList.add('oyendo'); $('span', b).textContent = 'Te escucho…';
  r.onresult = e => { if (!vigente()) return; algo = true; const meta = norma(s.f.en).split(' '); let mejor = 0, txt = '';
    for (const a of e.results[0]) { const o = norma(a.transcript).split(' '), p = meta.filter(w => o.includes(w)).length / meta.length; if (p >= mejor) { mejor = p; txt = a.transcript; } }
    if (mejor >= .6) { S.stats.habladas++; resultado(true, `Te entendí: «${esc(txt)}».`); } else { L.fallos = (L.fallos || 0) + 1; $('#oi').textContent = `Oí «${txt}». Escucha el modelo e inténtalo otra vez.`; if (L.fallos >= 3) { L.fallos = 0; resultado(true, 'Lo retomaremos en otra lección. No pierdes vidas por esto.', true); } } };
  r.onerror = e => { if (!vigente()) return; algo = true; if (/not-allowed|service|audio-capture|language/.test(e.error)) { micOk = false; resultado(true, 'El micrófono no está disponible aquí. Practica en voz alta por tu cuenta.', true); } else $('#oi').textContent = 'No te oí bien. Toca y habla de nuevo.'; };
  r.onend = () => { b.classList.remove('oyendo'); if (vigente()) { $('span', b).textContent = 'Toca y habla'; if (!algo) $('#oi').textContent = 'No te oí bien. Toca y habla de nuevo.'; } };
  try { r.start(); } catch { micOk = false; resultado(true, 'El micrófono no está disponible aquí.', true); }
}

/* ---------- Parejas ---------- */
let par = null;
function pareja(b) {
  if (b.disabled) return;
  if (b.dataset.lado === 'a' && S.op.oir) decir(b.dataset.par);
  if (!par || !par.isConnected || par.dataset.lado === b.dataset.lado) { par?.classList.remove('sel'); par = b; b.classList.add('sel'); return; }
  const a = par; par = null; a.classList.remove('sel');
  if (a.dataset.par === b.dataset.par) { for (const x of [a, b]) { x.classList.add('si'); x.disabled = true; } FX.toque(); if (!$('.parejas .op:not(:disabled)')) resultado(true, 'Todas las parejas en su sitio.'); }
  else { for (const x of [a, b]) { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 500); } FX.mal(); }
}

/* ---------- Minijuegos ---------- */
const mazo = () => { const c = PAL.filter(w => S.pal[w.en]); return c.length >= 8 ? c : PAL.filter(w => w.u === 'u1'); };
function marcoJuego(t, cuerpo) { document.body.classList.add('en-leccion'); lec.hidden = false; app.inert = true; lec.innerHTML = `<header><button class="cerrar" data-act="irse" aria-label="Salir del juego"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><b class="tj">${t}</b><span class="v" id="marca"></span></header>${cuerpo}`; }
function lluvia() {
  marcoJuego('Lluvia de palabras', `<main class="juego"><div class="cielo" id="cielo">${escena('dublin')}<button class="globito" id="globo" tabindex="-1"></button></div><div class="ops cortas" id="resp"></div></main>`);
  const ws = mazo(); let pts = 0, vid = 3, y = 0, w, antes = 0, vel = .1, pausa = 0;
  const marca = () => $('#marca').innerHTML = `<b>${pts}</b> ${rep(3, i => pic('red-heart', i < vid ? '' : 'gris'))}`;
  const nueva = () => { const ant = w; do w = azar(ws); while (w === ant); y = 0; const g = $('#globo'); g.className = 'globito'; g.style.background = azar(['#d8412f', '#1b4fd1', '#7a3fae', '#0b7f86']); g.style.left = 8 + Math.random() * 50 + '%'; g.textContent = w.en; if (S.op.oir) decir(w.en); $('#resp').innerHTML = mezcla([w, ...otras(w, 2)]).map(o => `<button class="op" data-ll="${o.en}">${o.es}</button>`).join(''); };
  const falla = () => { vid--; FX.mal(); marca(); for (const b of $('#resp').children) if (b.dataset.ll === w.en) b.classList.add('si'); S.pal[w.en] && (S.pal[w.en] = [Math.max(0, S.pal[w.en][0] - 1), Date.now()]); pausa = 1300; };
  $('#resp').onclick = e => { const b = e.target.closest('[data-ll]'); if (!b || pausa) return; if (b.dataset.ll === w.en) { pts++; vel += .004; FX.bien(); marca(); b.classList.add('si'); $('#globo').classList.add('pop'); pausa = 300; } else { b.classList.add('no'); falla(); } };
  const tick = t => { const g = $('#globo'); if (!g) return; const dt = Math.min(50, t - (antes || t)); antes = t;
    if (pausa) { pausa -= dt; if (pausa <= 0) { pausa = 0; if (!vid) return fin(); nueva(); } } else { y += vel * dt / 1000; if (y >= 1) falla(); }
    g.style.top = Math.min(1, y) * ($('#cielo').clientHeight - 62) + 'px'; reloj = requestAnimationFrame(tick); };
  const fin = () => { const rec = pts > S.record.lluvia; S.record.lluvia = Math.max(pts, S.record.lluvia); const xp = Math.min(15, pts), extra = premiar({ xp, tipo: 'juego' }); final({ animo: pts > 5 ? 'fiesta' : 'feliz', titulo: rec ? '¡Nuevo récord!' : 'Fin de la lluvia', texto: `Atrapaste ${plural(pts, 'palabra', 'palabras')}.`, cifras: [[pts, 'puntos'], [S.record.lluvia, 'récord'], ['+' + xp, 'XP']], extra, botones: '<button class="btn oro" data-act="lluvia">Jugar otra vez</button><button class="btn" data-act="irse">Salir</button>' }); };
  marca(); nueva(); reloj = requestAnimationFrame(tick);
}
function memoria() {
  const ws = []; for (const w of mezcla(mazo())) if (ws.length < 6 && !ws.some(x => x.d === w.d)) ws.push(w);
  const c = mezcla(ws.flatMap(w => [[w, 0], [w, 1]])); let a = null, espera = false, int = 0, ok = 0;
  marcoJuego('Memorama', `<main class="juego"><div class="memo" id="memo">${c.map((_, i) => `<button data-i="${i}" aria-label="Carta ${i + 1}"></button>`).join('')}</div></main>`);
  const marca = () => $('#marca').textContent = plural(int, 'intento', 'intentos'); marca();
  $('#memo').onclick = e => { const b = e.target.closest('button'); if (!b || espera || b.classList.contains('ab')) return; const [w, k] = c[b.dataset.i]; b.classList.add('ab'); b.innerHTML = k ? `<span lang="en">${w.en}</span>` : pic(w.d); b.setAttribute('aria-label', k ? w.en : w.es); if (k && S.op.oir) decir(w.en);
    if (!a) { a = b; return; } const o = a; a = null; int++; marca();
    if (c[o.dataset.i][0] === w) { o.classList.add('si'); b.classList.add('si'); FX.bien(); if (++ok === 6) { const rec = !S.record.memoria || int < S.record.memoria; if (rec) S.record.memoria = int; const xp = Math.max(6, 18 - int); setTimeout(() => { if (!$('#memo')) return; const extra = premiar({ xp, tipo: 'juego' }); final({ animo: 'fiesta', titulo: rec ? '¡Nuevo récord!' : '¡Todas encontradas!', texto: `Lo lograste en ${int} intentos.`, cifras: [[int, 'intentos'], [S.record.memoria, 'récord'], ['+' + xp, 'XP']], extra, botones: '<button class="btn oro" data-act="memoria">Jugar otra vez</button><button class="btn" data-act="irse">Salir</button>' }); }, 700); } }
    else { espera = true; setTimeout(() => { for (const x of [o, b]) { x.className = ''; x.innerHTML = ''; x.setAttribute('aria-label', `Carta ${+x.dataset.i + 1}`); } espera = false; }, 900); } };
}

/* ---------- Acciones ---------- */
function ajustes() {
  const f = (k, t, d) => `<label class="aj"><span><b>${t}</b>${d}</span><input type="checkbox" id="op-${k}" data-op-aj="${k}" ${S.op[k] ? 'checked' : ''}></label>`;
  abrir(`<h2>Ajustes</h2>${f('sonido', 'Efectos de sonido', 'Tonos al acertar o fallar')}${f('oir', 'Audio en inglés', hayVoz() ? 'Pronunciación y ejercicios de escucha' : 'Este navegador no tiene una voz en inglés')}${f('hablar', 'Ejercicios de hablar', micOk ? 'Usa tu micrófono' : 'No disponible en este navegador')}${f('relax', 'Modo sin vidas', 'Aprende sin límite de errores')}<label class="aj"><span><b>Meta diaria</b>XP por día</span><select id="op-meta">${[15, 30, 50].map(v => `<option ${v === S.meta ? 'selected' : ''}>${v}</option>`).join('')}</select></label><button class="btn oro" data-act="cerrar-modal">Listo</button><button class="enlace" data-act="borrar1">Borrar mi progreso</button>`);
}
const ACT = {
  nodo: b => { const u = +b.dataset.u, n = +b.dataset.n; if (b.getAttribute('aria-disabled')) return avisar(abierta(u) ? 'Termina primero la lección anterior.' : `Consigue antes el sello de ${CURSO[u - 1].lugar}.`); if (n === 4) return ACT.saltar(b); iniciar('leccion', n === 3 ? armarCharla(CURSO[u]) : armarLeccion(CURSO[u], n), { u, n }); },
  saltar: b => { const u = +b.dataset.u; abrir(`${guaca('normal', S.gorro)}<h2>Reto de ${CURSO[u].lugar}</h2><p>12 preguntas de toda la unidad, sin pistas ni segundas oportunidades. Con 80% ganas el sello y sigues el viaje. No gasta vidas.</p><button class="btn oro" data-act="reto" data-u="${u}">Empezar el reto</button><button class="enlace" data-act="cerrar-modal">Ahora no</button>`); },
  reto: b => { modal.close(); iniciar('reto', armarReto(CURSO[+b.dataset.u]), { u: +b.dataset.u }); },
  guia: b => { const u = CURSO[+b.dataset.u]; abrir(`<h2>Guía de ${u.lugar}</h2>${u.consejos.map(c => `<h3>${c[0]}</h3><p>${c[1]}</p><ul class="ej">${c[2].map(([a, e]) => `<li>${bocina(a)}<div><b lang="en">${a}</b><span>${e}</span></div></li>`).join('')}</ul>`).join('')}<h3>Palabras de la unidad</h3><ul class="ej dos">${u.palabras.map(p => `<li>${pic(p[2])}<div><b lang="en">${p[0]}</b><span>${p[1]}, «${p[3]}»</span></div></li>`).join('')}</ul><button class="btn oro" data-act="cerrar-modal">Cerrar</button>`, 'guia'); },
  repaso: () => { modal.close(); iniciar('repaso', armarRepaso()); },
  seguir: () => { const a = actual(); if (a) ACT.nodo({ dataset: { u: a[0], n: a[1] }, getAttribute: () => null }); },
  lluvia, memoria, ajustes,
  vidas: () => { if (S.op.relax) return avisar('Estás en modo sin vidas. Puedes cambiarlo en Ajustes.'); if (S.vidas < 1) return sinVidas(); avisar(S.vidas >= MAXV ? 'Tienes todas tus vidas.' : `Recuperas una vida en ${plural(Math.max(1, Math.ceil((REGEN - (Date.now() - S.vidaT)) / MIN)), 'minuto', 'minutos')}.`); },
  cobrar: b => { const k = b.dataset.k, c = S.cobro[fecha()] ??= []; if (c.includes(k)) return; c.push(k); S.gemas += 15; guardar(); FX.fin(); pintar(); avisar('Misión cumplida: +15 gemas'); },
  comprar: b => { const p = b.dataset.k === 'vidas' ? 30 : 40; if (S.gemas < p) return avisar(`Te faltan ${plural(p - S.gemas, 'gema', 'gemas')}.`); S.gemas -= p; if (b.dataset.k === 'vidas') S.vidas = MAXV; else S.escudos++; guardar(); FX.fin(); seguirLec(); },
  relax: () => { S.op.relax = true; guardar(); seguirLec(); },
  gorro: b => { const k = b.dataset.k; if (S.gorro === k) S.gorro = ''; else { if (!S.gorros.includes(k)) { const p = GORROS[k][1]; if (S.gemas < p) return avisar(`Te faltan ${plural(p - S.gemas, 'gema', 'gemas')}.`); S.gemas -= p; S.gorros.push(k); FX.fin(); } S.gorro = k; } guardar(); pintar(); },
  cerrar: () => { if (!L.bien && !L.mal) return salir(); abrir(`${guaca('triste', S.gorro)}<h2>¿Salir de la lección?</h2><p>Perderás el avance de esta lección. Tus palabras quedan guardadas.</p><button class="btn oro" data-act="cerrar-modal">Seguir aprendiendo</button><button class="enlace" data-act="irse">Salir</button>`); },
  irse: () => { if (L?.bien) { anotarPalabras(L.pb, L.pm); guardar(); } if (modal.open) modal.close(); salir(); },
  'cerrar-modal': () => modal.close(),
  nooir: b => { b.insertAdjacentHTML('beforebegin', `<p class="trad">${b.dataset.t}</p>`); b.remove(); },
  nohablar: () => { micOk = false; resultado(true, 'No te pediré hablar hasta que vuelvas a abrir la app.', true); },
  mic: escuchar,
  borrar1: () => abrir(`<h2>¿Borrar todo tu progreso?</h2><p>Perderás tu racha, sellos, gemas y vocabulario. No se puede deshacer.</p><button class="btn rojo" data-act="borrar2">Sí, borrar todo</button><button class="btn" data-act="cerrar-modal">Conservarlo</button>`),
  borrar2: () => { S = NUEVO(); guardar(); modal.close(); location.hash = ''; pintar(true); }
};
function seguirLec() { if (modal.open) modal.close(); if (L) { L.i++; L.ok = true; L.i < L.pasos.length ? paso() : terminar(); } else pintar(); }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) { $('.pista')?.remove(); return; }
  const d = b.dataset;
  if (d.decir) return decir(d.decir);
  if (d.lento) return decir(d.lento, true);
  $('.pista')?.remove();
  if (d.gl) { const p = document.createElement('span'); p.className = 'pista'; p.textContent = d.gl; b.append(p); const r = p.getBoundingClientRect(), dx = r.left < 8 ? 8 - r.left : r.right > innerWidth - 8 ? innerWidth - 8 - r.right : 0; p.style.marginLeft = dx * 2 + 'px'; return; }
  if (d.act) return ACT[d.act]?.(b);
  if (b.id === 'ok') return revisar();
  if (!L || L.fase !== 'resp') return;
  const s = L.pasos[L.i];
  if (d.op) { lec.querySelectorAll('.op').forEach(x => x.setAttribute('aria-pressed', x === b)); L.resp = +d.op; $('#ok').disabled = false; FX.toque(); if (s.t === 'hueco') $('#hueco').textContent = s.o[L.resp]; }
  else if (d.par) pareja(b);
  else if (d.pon) { s.sel.push(+d.pon); if ((s.dir === 'en') && S.op.oir) decir(s.fichas[+d.pon]); fichas(s); }
  else if (d.quita) { s.sel = s.sel.filter(i => i !== +d.quita); fichas(s); }
});
document.addEventListener('input', e => { if (e.target.id === 'texto' && L) { L.resp = e.target.value.trim() || null; $('#ok').disabled = !L.resp; } });
document.addEventListener('change', e => { const k = e.target.dataset.opAj; if (k) S.op[k] = e.target.checked; else if (e.target.id === 'op-meta') S.meta = +e.target.value; else return; if (k === 'hablar' && S.op.hablar) micOk = !!Rec; guardar(); });
modal.addEventListener('close', () => { if (!L && lec.hidden) pintar(); });
modal.addEventListener('cancel', e => { if (L && S.vidas < 1 && !S.op.relax && L.tipo === 'leccion') e.preventDefault(); });
modal.addEventListener('click', e => { if (e.target === modal && !(L && S.vidas < 1)) modal.close(); });
addEventListener('keydown', e => {
  if (!L || modal.open) return;
  if (e.key === 'Enter' && !e.target.closest?.('button:not(#ok,[aria-pressed=true])') && e.target.tagName !== 'SUMMARY') { e.preventDefault(); if (!$('#ok')?.disabled) revisar(); }
  else if (/^[1-4]$/.test(e.key) && e.target.id !== 'texto') $(`.op[data-op="${e.key - 1}"]:not(:disabled)`, lec)?.click();
});
setInterval(() => { const a = S.vidas; refrescar(); if (a !== S.vidas) { guardar(); const n = $('#nvidas'); if (n && !S.op.relax) n.textContent = S.vidas; } }, 15e3);

const est = refrescar(); if (S.nombre) guardar();
pintar(true);
if (est === 'escudo') avisar('Un protector salvó tu racha. ¡Qué suerte!');
if (est === 'perdida') avisar('Tu racha volvió a cero, pero tus palabras siguen aquí.');
conectarNube(() => { if (lec.hidden && !modal.open) { refrescar(); pintar(true); } });
