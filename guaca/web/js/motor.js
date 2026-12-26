/* Estado, guardado, audio, corrección de respuestas y armado de ejercicios. Sin interfaz. */
const CLAVE = 'guaca.v1', MIN = 60e3, DIA = 864e5, MAXV = 5, REGEN = 20 * MIN;
const fecha = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const masDias = (f, n) => { const [a, m, d] = f.split('-').map(Number); return fecha(new Date(a, m - 1, d + n, 12)); };
const azar = a => a[Math.floor(Math.random() * a.length)];
const mezcla = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---------- Estado ---------- */
const NUEVO = () => ({ v: 1, nombre: '', meta: 30, xp: 0, gemas: 20, vidas: MAXV, vidaT: 0, racha: 0, ultimo: '', mejor: 0, escudos: 1, hecho: {}, sellos: {}, pal: {}, err: {}, dias: {}, cobro: {}, logros: [], gorro: '', gorros: [], record: { lluvia: 0, memoria: 0 }, stats: { lecciones: 0, perfectas: 0, juegos: 0, charlas: 0, habladas: 0, combo: 0 }, op: { sonido: true, oir: true, hablar: true, relax: false } });
const completar = d => { const n = NUEVO(); for (const k in n) if (n[k] && typeof n[k] === 'object' && !Array.isArray(n[k])) n[k] = { ...n[k], ...d?.[k] }; else if (d?.[k] !== undefined) n[k] = d[k]; return n; };
let S = NUEVO();
try { S = completar(JSON.parse(localStorage.getItem(CLAVE))); } catch { }
const nube_ = { doc: null, ocupado: false, sucio: false };
async function subir() {                                   // copia privada cuando corre como artifact
  if (!nube_.doc) return;
  if (nube_.ocupado) { nube_.sucio = true; return; }
  nube_.ocupado = true;
  try { await nube_.doc.set(JSON.parse(JSON.stringify(S))); } catch { }
  await new Promise(r => setTimeout(r, 1200));
  nube_.ocupado = false;
  if (nube_.sucio) { nube_.sucio = false; subir(); }
}
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { } subir(); };
async function conectarNube(alCambiar) {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = db && user && await user.id();
    if (!id) return;
    const doc = db.doc(`data/users/${id}/progreso`), snap = await doc.get();
    if (snap.metadata?.fromCache) return;                  // sin lectura real no se sobrescribe nada
    if (snap.exists && (snap.data().xp || 0) > S.xp) { S = completar(JSON.parse(JSON.stringify(snap.data()))); try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { } alCambiar(); }
    nube_.doc = doc;
    if (S.nombre) subir();
  } catch { }
}

const hoy = () => S.dias[fecha()] ??= { xp: 0, l: 0, p: 0, c: 0, j: 0, r: 0 };
function refrescar() {                                      // vidas que vuelven y racha
  if (S.vidas < MAXV) { const n = Math.floor((Date.now() - S.vidaT) / REGEN); if (n > 0) { S.vidas = Math.min(MAXV, S.vidas + n); S.vidaT += n * REGEN; } }
  if (S.racha && S.ultimo) {
    const h = fecha(); let faltan = 0;
    for (let d = masDias(S.ultimo, 1); d < h; d = masDias(d, 1)) faltan++;
    if (faltan) { if (faltan <= S.escudos) { S.escudos -= faltan; S.ultimo = masDias(h, -1); return 'escudo'; } S.racha = 0; S.ultimo = ''; return 'perdida'; }
  }
}
const quitarVida = () => { if (S.op.relax) return; if (S.vidas === MAXV) S.vidaT = Date.now(); S.vidas = Math.max(0, S.vidas - 1); };
const nivel = xp => { let n = 1, t = 0; while (xp >= t + n * 50) { t += n * 50; n++; } return { n, tengo: xp - t, falta: n * 50 }; };
const RANGOS = ['Polluelo', 'Mochilero', 'Turista curioso', 'Viajera frecuente', 'Trotamundos', 'Guía local', 'Leyenda del cielo'];
const rango = n => RANGOS[Math.min(RANGOS.length - 1, Math.floor((n - 1) / 2))];

/* Misiones del día: 3, fijas según la fecha */
const MISIONES = [
  ['xp', 40, 'Gana 40 XP', 'high-voltage'], ['l', 2, 'Termina 2 lecciones', 'books'], ['p', 1, 'Haz una lección sin errores', 'bullseye'],
  ['c', 8, 'Llega a un combo de 8', 'fire'], ['j', 1, 'Juega un minijuego', 'video-game'], ['r', 1, 'Haz un repaso', 'brain']];
const misiones = () => { const n = Math.floor(Date.parse(fecha() + 'T12:00Z') / DIA) % 6; return [0, 2, 5].map(k => MISIONES[(n + k) % 6]); };
const LOGROS = [
  ['Primer vuelo', 'Termina tu primera lección', 'airplane', s => s.stats.lecciones >= 1], ['Sin turbulencia', 'Una lección sin errores', 'bullseye', s => s.stats.perfectas >= 1],
  ['En llamas', 'Racha de 3 días', 'fire', s => s.mejor >= 3], ['Semana completa', 'Racha de 7 días', 'calendar', s => s.mejor >= 7],
  ['Combo de 15', '15 respuestas seguidas', 'high-voltage', s => s.stats.combo >= 15], ['Conversador', '3 conversaciones', 'speech-balloon', s => s.stats.charlas >= 3],
  ['A viva voz', 'Pronuncia 10 frases', 'microphone', s => s.stats.habladas >= 10], ['25 palabras', 'Conoce 25 palabras', 'books', s => Object.keys(s.pal).length >= 25],
  ['Buena memoria', '10 palabras dominadas', 'brain', s => Object.values(s.pal).filter(p => p[0] >= 3).length >= 10], ['Bajo la lluvia', '20 puntos en Lluvia de palabras', 'balloon', s => s.record.lluvia >= 20],
  ['Pasaporte sellado', 'Primer sello', 'passport-control', s => Object.keys(s.sellos).length >= 1], ['Vuelta al mundo', 'Los 6 sellos', 'trophy', s => Object.keys(s.sellos).length >= 6]];

/* ---------- Sonido y voz ---------- */
let ac; const tono = (notas, tipo = 'sine') => { if (!S.op.sonido) return; try { ac ??= new (window.AudioContext || webkitAudioContext)(); notas.forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(.12, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + d); o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d); }); } catch { } };
const FX = { bien: () => tono([[660, 0, .12], [990, .09, .2]]), mal: () => tono([[220, 0, .18], [165, .12, .25]], 'triangle'), fin: () => tono([[523, 0, .15], [659, .12, .15], [784, .24, .15], [1047, .36, .4]]), toque: () => tono([[440, 0, .05]]) };
const voz = { v: null, tts: null, lista: false };
const buscarVoz = () => { const vs = window.speechSynthesis?.getVoices() || []; voz.v = vs.find(v => /en[-_]US/i.test(v.lang) && /natural|samantha|google|aria|jenny/i.test(v.name)) || vs.find(v => /^en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; };
buscarVoz(); try { speechSynthesis.addEventListener('voiceschanged', buscarVoz); } catch { }
window.claude?.use?.('tts').then(t => { voz.tts = t; }).catch(() => { });
const hayVoz = () => !!(voz.v || voz.tts);
function decir(txt, lento) {
  txt = txt.replace(/’/g, "'");
  if (voz.v) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.voice = voz.v; u.lang = voz.v.lang; u.rate = lento ? .55 : .9; speechSynthesis.speak(u); }
  else if (voz.tts) voz.tts.speak(txt, { rate: lento ? .7 : 1, language: 'en' }).catch(() => { });
}
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
let micOk = !!Rec;

/* ---------- Corrección ---------- */
const CONTR = { "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is', "it's": 'it is', "we're": 'we are', "they're": 'they are', "i'd": 'i would', "isn't": 'is not', "aren't": 'are not', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "wasn't": 'was not', "weren't": 'were not', "where's": 'where is', "what's": 'what is', "there's": 'there is', "name's": 'name is' };
const NUM = { 2: 'two', 5: 'five', 6: 'six', 7: 'seven', 10: 'ten', 20: 'twenty', 30: 'thirty' };
const norma = s => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-záéíóúüñ0-9' ]/g, ' ').split(/\s+/).filter(Boolean).map(w => CONTR[w] || NUM[w] || w).join(' ');
function lev(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; }
const FLEX = new Set(Object.keys(GLOSARIO).flatMap(w => [w, w + 's', w + 'ed']));
/* Perdona un dedazo en palabras largas, nunca un error de gramática (work / works) */
function corregir(txt, buenas) {
  const t = norma(txt), T = t.split(' ');
  for (const b of buenas) if (norma(b) === t) return { ok: true };
  for (const b of buenas) {
    const B = norma(b).split(' '); if (B.length !== T.length) continue;
    const d = B.map((w, i) => [w, T[i]]).filter(([x, y]) => x !== y);
    if (d.length === 1 && d[0][0].length >= 5 && !FLEX.has(d[0][1]) && lev(...d[0]) === 1 && d[0][1] !== d[0][0] + 's' && d[0][0] !== d[0][1] + 's') return { ok: true, casi: d[0][0] };
  }
  return { ok: false };
}

/* ---------- Contenido ---------- */
const PAL = CURSO.flatMap(u => u.palabras.map(([en, es, d, son], i) => ({ en, es, d, son, u: u.id, i })));
const P = Object.fromEntries(PAL.map(w => [w.en, w]));
const frase = id => { const [u, r] = id.split('-'), U = CURSO.find(x => x.id === u), x = U[r[0] === 'f' ? 'frases' : 'huecos'][+r.slice(1)]; return r[0] === 'f' ? { id, U, en: x[0], es: x[1], alt: x[2] || [] } : { id, U, t: x[0], o: x[1], es: x[2], pq: x[3] }; };
const otras = (w, n) => { const r = [], ok = x => x.en !== w.en && x.es !== w.es && x.d !== w.d && !r.some(y => y.d === x.d || y.es === x.es); for (const x of [...mezcla(PAL.filter(x => x.u === w.u)), ...mezcla(PAL)]) if (r.length < n && ok(x)) r.push(x); return r; };
const limpia = s => s.replace(/[¿?¡!.,]/g, '').split(/\s+/);

const E = {                                                 // constructores de ejercicios
  consejo: (u, i) => ({ t: 'consejo', c: u.consejos[i], libre: true }),
  nueva: w => ({ t: 'nueva', w, libre: true }),
  dibujo: w => ({ t: 'dibujo', w, k: w.en, o: mezcla([w, ...otras(w, 3)]) }),
  significa: w => ({ t: 'significa', w, k: w.en, o: mezcla([w, ...otras(w, 3)]) }),
  oido: w => ({ t: 'oido', w, k: w.en, o: mezcla([w, ...otras(w, 3)]) }),
  parejas: ws => ({ t: 'parejas', ws, a: mezcla(ws), b: mezcla(ws) }),
  orden: (id, dir) => {
    const f = frase(id), meta = dir === 'en' ? f.en : f.es, fichas = limpia(meta), usadas = new Set(fichas.map(x => x.toLowerCase()));
    const extra = mezcla(f.U.palabras.map(p => p[dir === 'en' ? 0 : 1]).filter(x => !/[ ,]/.test(x) && !usadas.has(x))).slice(0, 3);
    return { t: 'orden', f, id, dir, meta, fichas: mezcla([...fichas.map((x, i) => i || /^(I|Ana|Yo)$/.test(x) ? x : x.toLowerCase()), ...extra]), sel: [] };
  },
  dictado: id => ({ ...E.orden(id, 'en'), t: 'dictado' }),
  escribir: id => ({ t: 'escribir', f: frase(id), id }),
  hueco: id => { const h = frase(id); return { t: 'hueco', h, id, o: mezcla(h.o) }; },
  hablar: id => ({ t: 'hablar', f: frase(id), id })
};
const puedeOir = () => S.op.oir && hayVoz(), puedeHablar = () => S.op.hablar && micOk;
const vencidas = () => Object.entries(S.pal).filter(([en, p]) => P[en] && p[1] <= Date.now()).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]).map(([en]) => P[en]);

function armarLeccion(u, n) {
  const w = PAL.filter(x => x.u === u.id).slice(n * 4, n * 4 + 4), f = i => `${u.id}-f${n * 4 + i}`, h = i => `${u.id}-h${n * 2 + i}`;
  const viejas = mezcla(vencidas().filter(x => !w.includes(x))).slice(0, 2);
  return [E.consejo(u, n), E.nueva(w[0]), E.nueva(w[1]), E.dibujo(w[0]), puedeOir() ? E.oido(w[1]) : E.significa(w[1]), E.nueva(w[2]), E.nueva(w[3]), E.dibujo(w[2]), E.significa(w[3]),
    E.parejas([...w, ...viejas]), E.orden(f(0), 'es'), E.hueco(h(0)), E.orden(f(1), 'en'), ...(puedeHablar() ? [E.hablar(f(0))] : []),
    puedeOir() ? E.dictado(f(2)) : E.orden(f(2), 'es'), E.hueco(h(1)), E.orden(f(3), 'en'), ...viejas.slice(0, 1).map(E.significa), E.escribir(f(1))];
}
const armarCharla = u => [...u.charla.turnos.map((t, i) => ({ t: 'charla', c: u.charla, i, o: mezcla(t[2]) })), { t: 'pregunta', p: u.charla.pregunta, o: mezcla(u.charla.pregunta[1]) }];
function armarReto(u) {
  const w = mezcla(PAL.filter(x => x.u === u.id)), f = mezcla([...Array(12).keys()]).map(i => `${u.id}-f${i}`), h = mezcla([...Array(6).keys()]).map(i => `${u.id}-h${i}`);
  return mezcla([E.dibujo(w[0]), E.significa(w[1]), puedeOir() ? E.oido(w[2]) : E.significa(w[2]), ...h.slice(0, 4).map(E.hueco), E.orden(f[0], 'en'), E.orden(f[1], 'en'), puedeOir() ? E.dictado(f[2]) : E.orden(f[2], 'es')]).concat(E.escribir(f[3]), E.escribir(f[4]));
}
function armarRepaso() {
  let w = vencidas().slice(0, 8);
  if (w.length < 6) w = [...w, ...Object.entries(S.pal).sort((a, b) => a[1][0] - b[1][0]).map(([en]) => P[en]).filter(x => x && !w.includes(x))].slice(0, 6);
  const tipos = [E.significa, E.dibujo, puedeOir() ? E.oido : E.significa], errs = Object.keys(S.err).slice(0, 5);
  return [...w.map((x, i) => tipos[i % 3](x)), ...(w.length >= 4 ? [E.parejas(w.slice(0, 5))] : []), ...errs.map(id => id.includes('-h') ? E.hueco(id) : E.orden(id, 'en'))];
}
const ESPERA = [0, 1, 2, 4, 8, 16];                          // días entre repasos según la caja
function anotarPalabras(bien, mal) {
  for (const k of bien) if (!mal.has(k)) { const b = Math.min(5, (S.pal[k]?.[0] || 0) + 1); S.pal[k] = [b, Date.now() + ESPERA[b] * DIA - 4 * 36e5]; }
  for (const k of mal) S.pal[k] = [0, Date.now()];
}
const abierta = i => i === 0 || !!S.sellos[CURSO[i - 1].id];
const actual = () => { for (let i = 0; i < CURSO.length; i++) { const u = CURSO[i]; if (S.sellos[u.id]) continue; for (let n = 0; n < 4; n++) if (!S.hecho[`${u.id}-${n}`]) return [i, n]; return [i, 4]; } return null; };
