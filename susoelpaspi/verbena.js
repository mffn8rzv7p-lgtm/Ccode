/* ============================================================
   LA VERBENA. Juego de ritmo.
   La cumbia es original y la toca el navegador (Web Audio):
   no hay archivos de música ni derechos que pagar.
   ============================================================ */
{
const $ = id => document.getElementById(id);
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Dificultad ---------- */
const TEMPOS = [92, 104, 116, 128];           // pulsos por minuto de cada tema
const COMPASES = 8;                           // compases por tema, 8 corcheas cada uno
const PASOS = [                               // en qué corcheas cae un paso, compás por compás
  [[0, 4], [0, 4], [0, 4], [0, 2, 4], [0, 4], [0, 2, 4], [0, 2, 4], [0, 2, 4, 6]],
  [[0, 2, 4, 6], [0, 2, 4], [0, 2, 4, 6], [0, 3, 4], [0, 2, 4, 6], [0, 3, 4], [0, 2, 4, 6], [0, 2, 4, 6]],
  [[0, 2, 4, 6], [0, 3, 4, 6], [0, 2, 4, 6], [0, 2, 3, 4], [0, 2, 4, 6], [0, 3, 4, 6], [0, 2, 3, 4, 6], [0, 2, 4, 6]],
  [[0, 2, 4, 6], [0, 2, 3, 4, 6], [0, 3, 4, 6], [0, 2, 4, 5, 6], [0, 2, 4, 6], [0, 2, 3, 4, 6], [0, 2, 4, 5, 6], [0, 2, 4]]
];
const REPITE = [0, .1, .18, .22];             // probabilidad de repetir el mismo pie
const VIAJE = 1.8;                            // segundos que tarda una huella en llegar
const BIEN = .14, CLAVADO = .06;              // margen en segundos
const PISOTONES = 3, PERDON = 20;             // 20 pasos seguidos perdonan un pisotón

/* ---------- La cumbia ---------- */
const BAJO = [[45, 52, 48], [45, 52, 48], [40, 47, 44], [45, 52, 48], [38, 45, 41], [45, 52, 48], [40, 47, 44], [45, 52, 45]];
const ACORDE = [[57, 60, 64], [57, 60, 64], [56, 59, 62], [57, 60, 64], [57, 62, 65], [57, 60, 64], [56, 59, 62], [57, 60, 64]];
const MELODIA = [
  [69, 0, 72, 76, 0, 76, 74, 72], [71, 0, 72, 69, 0, 0, 64, 0], [68, 0, 71, 74, 0, 74, 72, 71], [72, 0, 71, 69, 0, 0, 0, 0],
  [74, 0, 77, 81, 0, 81, 79, 77], [76, 0, 77, 76, 0, 72, 69, 0], [71, 0, 74, 72, 0, 71, 68, 0], [69, 0, 0, 69, 69, 0, 0, 0]
];
let ctx, salida, ruido, sonido = true;
const hz = m => 440 * 2 ** ((m - 69) / 12);
function prepara() {
  const A = window.AudioContext || window.webkitAudioContext;
  if (ctx || !A) return;
  ctx = new A();
  salida = ctx.createGain(); salida.gain.value = sonido ? .55 : 0;
  const c = ctx.createDynamicsCompressor(); salida.connect(c).connect(ctx.destination);
  ruido = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
  const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function envuelve(t, vol, dura, ataque = .004) {
  const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  g.connect(salida); return g;
}
function golpe(t, f0, f1, vol, dura) {
  const o = ctx.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dura * .6);
  o.connect(envuelve(t, vol, dura)); o.start(t); o.stop(t + dura);
}
function raspa(t, vol, dura) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = 1.4;
  s.connect(f).connect(envuelve(t, vol, dura, .012)); s.start(t, Math.random() * .2); s.stop(t + dura);
}
function nota(t, m, vol, dura, tipo, corte) {
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corte; f.connect(envuelve(t, vol, dura, .015));
  for (const det of [-7, 7]) { const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = hz(m); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dura); }
}
function toca(p, t) {
  const { tema, compas: b, corchea: e, dura: q } = p;
  raspa(t, e % 2 ? .1 : .2, e % 2 ? .05 : .11); if (e % 2) raspa(t + q / 2, .1, .05);      // guacharaca
  if (e % 4 === 2) golpe(t, 420, 300, .32, .12);                                             // llamador
  if (e === 0 || e === 6) golpe(t, 130, 52, .85, .3); if (e === 3 && tema) golpe(t, 120, 60, .4, .18);  // tambora
  if (e === 0) nota(t, BAJO[b][0], .5, q * 3, 'triangle', 700);
  if (e === 4) nota(t, BAJO[b][1], .45, q * 1.7, 'triangle', 700);
  if (e === 6) nota(t, BAJO[b][2], .45, q * 1.7, 'triangle', 700);
  if (e % 4 === 2) ACORDE[b].forEach(m => nota(t, m, .05, q * .8, 'sawtooth', 1800));        // acordeón
  const m = MELODIA[b][e]; if (m) { nota(t, m, .15, q * 1.5, 'square', 2300); if (tema > 1) nota(t, m + 12, .05, q * 1.2, 'square', 3400); }
  if (tema > 0 && b % 4 === 3 && e > 3) nota(t, ACORDE[b][e % 3] + 12, .09, q * .8, 'sawtooth', 2600);  // respuesta de los vientos
}

/* ---------- Dibujos ---------- */
const HUELLA = '<path d="M30 4c14 0 20 14 19 30-1 14-6 20-7 32H18C17 54 9 46 10 28 11 14 18 4 30 4zM19 74h22c2 14-3 24-11 24s-13-10-11-24z"/>';
const huella = (pie, extra = '') => `<svg viewBox="0 0 60 102" aria-hidden="true" ${extra}><g${pie ? '' : ' transform="translate(60 0) scale(-1 1)"'}>${HUELLA}</g></svg>`;
$('pareja').innerHTML = `<svg viewBox="0 0 420 350" role="img" aria-label="Suso y su pareja bailando en la plaza">
<defs><pattern id="pataG" width="16" height="16" patternUnits="userSpaceOnUse"><path fill="#58b4d8" d="M0 0h16v16H0z"/><path fill="#141010" d="M0 0h8v8H0zM8 0h4L8 4zM16 0v4l-4 4H8zM0 8h4L0 12zM8 8v4l-4 4H0z"/></pattern></defs>
<ellipse cx="140" cy="338" rx="74" ry="9" fill="#000" opacity=".3"/><ellipse class="sombraD" cx="290" cy="338" rx="86" ry="9" fill="#000" opacity=".3"/>
<g class="susoD">
  <g class="pieI"><path d="M122 226l-8 96" stroke="#8c1c26" stroke-width="30"/><path fill="#141010" d="M84 336c0-15 13-18 24-20h22v20z"/></g>
  <g class="pieD"><path d="M156 226l8 96" stroke="#a3232f" stroke-width="30"/><path fill="#141010" d="M196 336c0-15-13-18-24-20h-22v20z"/></g>
  <path d="M96 142C66 160 56 190 82 208" fill="none" stroke="url(#pataG)" stroke-width="29" stroke-linecap="round"/>
  <path fill="#ffc62b" d="M112 122h54l8 112h-70z"/>
  <path fill="url(#pataG)" d="M100 124c12-7 22-9 28-10l10 124H88c-3-42-2-82 12-114zM178 124c-12-7-22-9-28-10l-10 124h52c3-42 2-82-14-114z"/>
  <path d="M82 206l8 2" stroke="#ffc62b" stroke-width="27"/><circle cx="102" cy="211" r="13" fill="#c98a5e"/>
  <path fill="#7a1230" d="M128 114l-18 14 24 46zM150 114l18 14-24 46z"/><path fill="none" stroke="#141010" stroke-opacity=".35" stroke-width="3" d="M139 176v62M98 206h22M160 206h22"/>
  <g class="cabezaS">
    <path fill="#b9764f" d="M124 92h30v26c-8 8-22 8-30 0z"/>
    <path fill="#1c1210" d="M104 54h70v32h-70z"/><circle cx="104" cy="76" r="8" fill="#c98a5e"/><circle cx="174" cy="76" r="8" fill="#c98a5e"/>
    <path fill="#d2946a" d="M107 52h64v30c0 22-14 36-32 36s-32-14-32-36z"/>
    <ellipse cx="126" cy="74" rx="8" ry="7" fill="#fff"/><ellipse cx="153" cy="74" rx="8" ry="7" fill="#fff"/><circle cx="129" cy="75" r="4"/><circle cx="156" cy="75" r="4"/>
    <path fill="none" stroke="#141010" stroke-width="8" stroke-linecap="round" d="M114 62q12-8 25-1 13-7 25 1"/>
    <path fill="none" stroke="#a9683f" stroke-width="4" stroke-linecap="round" d="M140 78q8 10-2 12"/>
    <g class="risa"><path fill="#5e1414" d="M120 96q20 6 40-1-4 18-20 18t-20-17z"/><path fill="#fff" d="M123 97q6 2 12 2v7h-9zM144 99q8 0 13-2l-3 8h-10z"/></g>
    <path class="triste" fill="none" stroke="#5e1414" stroke-width="5" stroke-linecap="round" d="M124 107q15-13 30 0"/>
    <path fill="#f1ece2" d="M106 44c0-34 18-40 34-40s34 8 34 40z"/><path fill="#d8d0c2" d="M92 58c6-16 24-22 48-22s42 6 48 22c-14-7-30-10-48-10s-34 3-48 10z"/><path fill="none" stroke="#c3baa9" stroke-width="3" d="M108 36q32-8 64 0M126 8q-6 12-5 24"/>
  </g>
  <path fill="#d3141c" d="M116 112q23 14 46 0l5 12q-28 17-56 0z"/><path fill="#d3141c" d="M122 124l14 4-5 58-17-2z"/><path stroke="#ffc62b" stroke-width="4" d="M120 138l15 3M118 154l15 3M116 170l15 3"/><path stroke="#d3141c" stroke-width="3" d="M116 184l-3 14M121 185l-1 14M127 186l1 13"/>
</g>
<g class="ellaD">
  <g class="pieE"><path d="M276 292v32M308 292v32" stroke="#a9683f" stroke-width="11"/><path fill="#d3141c" d="M264 336q0-14 14-14h6v14zM322 336q0-14-14-14h-6v14z"/></g>
  <path d="M322 146C356 158 366 188 346 210" fill="none" stroke="#a9683f" stroke-width="15" stroke-linecap="round"/>
  <path fill="#fff" d="M262 142q30-14 60 0l-7 62h-46z"/>
  <g class="pollera"><path fill="#d3141c" d="M268 200h48c12 32 34 66 62 92-52 28-120 28-172 0 28-26 50-60 62-92z"/><path fill="none" stroke="#ffc62b" stroke-width="7" d="M238 254q54 22 108 0"/><path fill="none" stroke="#fff" stroke-width="7" d="M222 274q70 28 140 0"/><path fill="none" stroke="#a50e14" stroke-width="4" d="M280 206l-22 90M292 206v100M304 206l22 90"/></g>
  <path fill="#ffc62b" d="M266 196h52v11h-52z"/>
  <path fill="#fff" d="M250 144q42-24 84 0l4 20q-11 8-20 0-12 9-24 0-12 9-24 0-10 8-22 0z"/><path fill="none" stroke="#d3141c" stroke-width="4" d="M254 158q38 14 78 0"/>
  <g class="cabezaE">
    <path fill="#2a1512" d="M258 128C248 84 260 50 292 50s46 34 34 78c-18 12-50 12-68 0z"/><path fill="#955a36" d="M281 114h22v22q-11 8-22 0z"/>
    <ellipse cx="292" cy="92" rx="25" ry="30" fill="#b9764f"/><path fill="#2a1512" d="M266 90c-2-26 12-36 28-35s26 12 25 33c-8-3-16-11-20-20-8 11-20 17-33 22z"/>
    <g class="feliz"><path fill="none" stroke="#2a1512" stroke-width="3.500" stroke-linecap="round" d="M276 92q5-6 10 0M298 92q5-6 10 0"/><path fill="#fff" stroke="#a50e14" stroke-width="3" d="M282 104q10 4 20 0-3 10-10 10t-10-10z"/></g>
    <g class="ay"><path fill="none" stroke="#2a1512" stroke-width="4" stroke-linecap="round" d="M275 86l9 6-9 5M309 86l-9 6 9 5"/><ellipse cx="292" cy="109" rx="7" ry="8" fill="#5e1414"/></g>
    <g fill="#ffc62b"><circle cx="320" cy="60" r="8"/><circle cx="331" cy="69" r="8"/><circle cx="318" cy="74" r="8"/></g><circle cx="323" cy="68" r="5" fill="#d3141c"/>
  </g>
  <path class="brazoE" d="M264 150C246 160 232 152 218 140" fill="none" stroke="#b9764f" stroke-width="15" stroke-linecap="round"/>
</g>
<g class="susoBrazo"><path d="M178 142C194 156 204 150 212 142" fill="none" stroke="url(#pataG)" stroke-width="28" stroke-linecap="round"/><circle cx="220" cy="138" r="13" fill="#d2946a"/></g>
</svg>`;
{ // banderines y bombillos colgados de lado a lado
  const C = ['#ffc62b', '#d3141c', '#fff', '#2f6fb0'], y = (x, h, a) => h + a * (1 - ((x % 400) / 200 - 1) ** 2);
  let s = '<g fill="none" stroke="#0b1630" stroke-width="3"><path d="M0 6Q200 70 400 6T800 6" /><path d="M400 6Q600 70 800 6"/></g>'.replace('T800 6" />', '"/>');
  for (let x = 12; x < 790; x += 32) s += `<path fill="${C[x / 32 % 4 | 0]}" d="M${x} ${y(x, 6, 32)}L${x + 24} ${y(x + 24, 6, 32)}L${x + 12} ${y(x + 12, 6, 32) + 34}z"/>`;
  $('banderines').innerHTML = s;
}
document.querySelectorAll('#juego .pisa').forEach((b, i) => b.insertAdjacentHTML('afterbegin', huella(i)));

/* ---------- El juego ---------- */
const juego = $('juego'), tabla = $('tabla'), linea = $('linea'), aviso = $('gritos');
let estado = 'quieto', partitura, huellas, iPaso, iHuella, conAudio, t0, pausaEn, dados, racha, mejor, fallas, perdon, temaVisto, cuadro, vuelta = 0;
const ahora = () => conAudio ? ctx.currentTime : performance.now() / 1000;
const reloj = () => ahora() - t0;
// Lo que se oye va un poco detrás de lo que se programa: se mide con eso, no con el reloj crudo.
const oido = () => reloj() - (conAudio ? ctx.outputLatency || ctx.baseLatency || 0 : 0);
let record = 0; try { record = +localStorage.getItem('verbena-record') || 0; } catch {}
const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;

function escribe() {
  partitura = []; huellas = [];
  let t = 4 * 60 / TEMPOS[0], pie = 0, antes = -9;
  TEMPOS.forEach((bpm, tema) => {
    const dura = 30 / bpm;
    for (let compas = 0; compas < COMPASES; compas++) for (let corchea = 0; corchea < 8; corchea++) {
      partitura.push({ t, tema, compas, corchea, dura });
      if (PASOS[tema][compas].includes(corchea)) {
        if (t - antes < dura * 1.5 || Math.random() >= REPITE[tema]) pie = 1 - pie;
        huellas.push({ t, pie, tema }); antes = t;
      }
      t += dura;
    }
  });
}
const pulso = t => { // en qué pulso va la canción, con decimales, para mover a la pareja
  if (t < partitura[0].t) return (t - partitura[0].t) * TEMPOS[0] / 60;
  const i = Math.max(0, Math.min(iPaso, partitura.length) - 1);
  let k = i; while (k && partitura[k].t > t) k--;
  return (k + (t - partitura[k].t) / partitura[k].dura) / 2;
};
function pinta() {
  $('racha').textContent = racha;
  $('pisotones').innerHTML = [0, 1, 2].map(i => huella(1, i < fallas ? 'class="gastada"' : '')).join('');
  $('pisotones').setAttribute('aria-label', `${plural(fallas, 'pisotón').replace('pisotóns', 'pisotones')} de ${PISOTONES}`);
}
function grita(txt, malo) {
  aviso.textContent = txt; aviso.className = malo ? 'malo' : '';
  aviso.getAnimations().forEach(a => a.cancel());
  aviso.animate([{ opacity: 0, transform: 'translate(-50%,20%) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: .2 }, { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: .7 }, { opacity: 0, transform: 'translate(-50%,-20%) scale(1)' }], { duration: malo ? 750 : 520, fill: 'both' });
}
function quita(h, clase) {
  h.hecha = true; if (!h.el) return;
  const el = h.el; el.classList.add(clase); setTimeout(() => el.remove(), 260);
}
function pisoton(h) {
  quita(h, 'mala'); racha = 0; perdon = 0; fallas++; pinta(); grita('¡Pisotón!', true);
  juego.classList.add('dolio'); clearTimeout(juego.t); juego.t = setTimeout(() => juego.classList.remove('dolio'), 600);
  if (conAudio) golpe(ctx.currentTime, 90, 40, .9, .3);
  if (navigator.vibrate) navigator.vibrate(120);
  if (fallas >= PISOTONES) termina(false);
}
function pisa(pie) {
  const b = document.querySelectorAll('#juego .pisa')[pie];
  b.classList.add('ya'); setTimeout(() => b.classList.remove('ya'), 110);
  if (estado !== 'bailando') return;
  const c = pie ? 'alzaD' : 'alzaI'; juego.classList.remove('alzaD', 'alzaI'); void juego.offsetWidth; juego.classList.add(c);
  const t = oido(), cerca = huellas.filter(h => !h.hecha && Math.abs(h.t - t) <= BIEN).sort((a, z) => Math.abs(a.t - t) - Math.abs(z.t - t));
  const h = cerca.find(x => x.pie === pie);
  if (!h) { if (cerca.length) pisoton(cerca[0]); return; } // pie equivocado; un toque al aire no castiga
  quita(h, 'buena'); dados++; racha++; mejor = Math.max(mejor, racha);
  if (fallas && ++perdon >= PERDON) { fallas--; perdon = 0; grita('Te perdonó uno'); }
  else if (racha % 10 === 0) grita(['¡Eso!', '¡Sabroso!', '¡Qué galán!', '¡Dele, maestro!'][racha / 10 % 4]);
  else if (Math.abs(h.t - t) <= CLAVADO) grita('¡Clavado!');
  pinta();
}
function latido() {
  if (estado !== 'bailando') return;
  const t = reloj(), v = oido(), alto = tabla.clientHeight, meta = linea.offsetTop + linea.offsetHeight / 2;
  while (iPaso < partitura.length && partitura[iPaso].t < t + .18) {
    const p = partitura[iPaso++]; if (conAudio) toca(p, Math.max(ctx.currentTime, t0 + p.t));
  }
  while (iHuella < huellas.length && huellas[iHuella].t < v + VIAJE) {
    const h = huellas[iHuella++], el = document.createElement('i');
    el.className = 'huella ' + (h.pie ? 'der' : 'izq'); el.innerHTML = huella(h.pie); h.el = el; tabla.append(el);
  }
  for (let i = 0; i < iHuella; i++) {
    const h = huellas[i]; if (h.hecha) continue;
    h.el.style.transform = `translate(-50%,-50%) translateY(${meta * (1 - (h.t - v) / VIAJE)}px)`;
    if (v - h.t > BIEN) { pisoton(h); if (estado !== 'bailando') return; }
  }
  const actual = partitura[Math.max(0, iPaso - 1)].tema;
  if (v >= partitura[0].t && actual !== temaVisto) { temaVisto = actual; $('tema').textContent = `Tema ${actual + 1} de ${TEMPOS.length}`; if (actual) grita('¡Más rápido!'); }
  const p = pulso(v);
  if (v < partitura[0].t) { const n = Math.ceil(-p); if (aviso.dataset.n !== '' + n) { aviso.dataset.n = n; grita(n > 0 && n < 4 ? n : 'Listos'); if (conAudio) golpe(ctx.currentTime, 420, 300, .3, .1); } }
  if (!calma) { juego.style.setProperty('--s', Math.sin(p * Math.PI).toFixed(3)); juego.style.setProperty('--b', Math.abs(Math.cos(p * Math.PI)).toFixed(3)); }
  if (v > huellas[huellas.length - 1].t + .9) return termina(true);
  cuadro = requestAnimationFrame(latido);
}
async function empieza() {
  if (estado === 'bailando' || estado === 'afinando') return;
  estado = 'afinando'; const esta = ++vuelta;
  prepara(); conAudio = false;
  if (ctx) { await Promise.race([ctx.resume().catch(() => {}), new Promise(r => setTimeout(r, 600))]); conAudio = ctx.state === 'running'; }
  if (esta !== vuelta) return;
  tabla.querySelectorAll('.huella').forEach(e => e.remove());
  escribe(); iPaso = iHuella = dados = racha = mejor = fallas = perdon = 0; temaVisto = -1; aviso.dataset.n = '';
  juego.classList.remove('solo', 'gano'); juego.classList.add('jugando');
  $('tarjeta').hidden = true; $('tema').textContent = 'Afinando'; pinta();
  juego.scrollIntoView({ block: 'center', behavior: calma ? 'auto' : 'smooth' });
  t0 = ahora() + .15; estado = 'bailando'; cuadro = requestAnimationFrame(latido);
}
const TITULOS = [[0, 'Dos pies izquierdos'], [25, 'Bailarín de matrimonio'], [60, 'El que abre la pista'], [95, 'Galán de verbena']];
function tarjeta(titulo, texto, boton) { $('tarjetaT').textContent = titulo; $('tarjetaP').textContent = texto; $('bailar').textContent = boton; $('tarjeta').hidden = false; }
function termina(gano) {
  estado = 'final'; cancelAnimationFrame(cuadro); juego.classList.remove('jugando');
  juego.classList.add(gano ? 'gano' : 'solo'); juego.style.setProperty('--s', 0); juego.style.setProperty('--b', 0);
  tabla.querySelectorAll('.huella').forEach(e => e.remove());
  const nuevo = dados > record; if (nuevo) { record = dados; try { localStorage.setItem('verbena-record', record); } catch {} }
  const titulo = gano ? 'Cerraste la verbena' : TITULOS.filter(x => dados >= x[0]).pop()[1];
  $('retar').href = 'https://wa.me/?text=' + encodeURIComponent(`Saqué a bailar en la verbena de Suso y di ${plural(dados, 'paso')} antes de que ${gano ? 'se acabara la música' : 'me dejaran en la pista'}. Quedé de «${titulo}». ¿Tú cuánto aguantas? https://www.susoelpaspi.com.co/#verbena`);
  setTimeout(() => {
    if (estado !== 'final') return;
    $('retar').hidden = false;
    tarjeta(titulo, (gano ? 'Los músicos ya guardaron y ustedes siguen bailando. ' : 'Tres pisotones y te dejaron solo en la pista. ') + `Diste ${plural(dados, 'paso')} y tu mejor racha fue de ${mejor}. ` + (nuevo ? 'Es tu mejor baile.' : `Tu mejor baile: ${record}.`), 'Bailar otra vez');
    $('bailar').focus({ preventScroll: true });
  }, calma ? 0 : 1300);
}
function pausa() {
  if (estado !== 'bailando') return;
  estado = 'pausa'; pausaEn = reloj(); cancelAnimationFrame(cuadro); if (ctx) ctx.suspend();
  $('retar').hidden = true; tarjeta('Paró la música', 'La pareja te espera en la pista.', 'Seguir bailando');
}
async function sigue() {
  estado = 'afinando'; if (conAudio) await ctx.resume();
  t0 = ahora() - pausaEn; $('tarjeta').hidden = true; estado = 'bailando'; cuadro = requestAnimationFrame(latido);
}
$('bailar').addEventListener('click', () => estado === 'pausa' ? sigue() : empieza());
$('sonido').addEventListener('click', () => { sonido = !sonido; if (salida) salida.gain.value = sonido ? .55 : 0; $('sonido').textContent = sonido ? 'Quitar sonido' : 'Poner sonido'; });
juego.addEventListener('pointerdown', e => {
  if (estado !== 'bailando' || e.target.closest('#sonido')) return;
  e.preventDefault(); const r = juego.getBoundingClientRect(); pisa(e.clientX - r.left > r.width / 2 ? 1 : 0);
});
document.querySelectorAll('#juego .pisa').forEach((b, i) => b.addEventListener('click', e => { if (!e.detail) pisa(i); })); // teclado y lectores
addEventListener('keydown', e => {
  if (estado !== 'bailando') return;
  const pie = { ArrowLeft: 0, a: 0, f: 0, ArrowRight: 1, d: 1, j: 1 }[e.key.length > 1 ? e.key : e.key.toLowerCase()];
  if (e.key === 'Escape') pausa();
  if (pie === undefined) return;
  e.preventDefault(); if (!e.repeat) pisa(pie);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
new IntersectionObserver(([e]) => { if (!e.isIntersecting) pausa(); }, { threshold: .15 }).observe(juego);
fallas = racha = 0; pinta();
}
