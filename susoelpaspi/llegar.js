/* ============================================================
   LLEGAR A LA FUNCIÓN. Suso va tarde para el teatro.
   Dificultad: los números de aquí abajo.
   ============================================================ */
{
const RELOJ = 60;                 // segundos antes de que suba el telón
const META = 16800;               // largo del recorrido
const LENTO = 300, RAPIDO = 430;  // velocidad al salir y al llegar
const CASTIGO = 4;                // segundos que cuesta cada golpe
const SALTO = 780, GRAVEDAD = 2250;

const $ = id => document.getElementById(id);
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const caja = $('fJuego'), lienzo = $('fLienzo'), g = lienzo.getContext('2d');

/* ---------- Dibujos ---------- */
const PATA = '<defs><pattern id="p" width="14" height="14" patternUnits="userSpaceOnUse"><path fill="#58b4d8" d="M0 0h14v14H0z"/><path fill="#141010" d="M0 0h7v7H0zM7 0h3.500L7 3.500zM14 0v3.500L10.500 7H7zM0 7h3.500L0 10.500zM7 7v3.500L3.500 14H0z"/></pattern></defs>';
const imagen = (w, h, dentro) => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">${dentro}</svg>`); i.w = w; i.h = h; return i; };
const gira = (x, y, largo, a) => [x + Math.sin(a) * largo, y + Math.cos(a) * largo];
function pierna(x, y, a, b, color) {
  const [rx, ry] = gira(x, y, 27, a), [px, py] = gira(rx, ry, 27, a - b), grados = -(a - b) * 57.3;
  return `<path d="M${x} ${y}L${rx} ${ry}L${px} ${py}" fill="none" stroke="${color}" stroke-width="19" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(${px} ${py}) rotate(${grados})"><path fill="#141010" d="M-9 0h18l3 5q14 2 14 10H-9z"/></g>`;
}
function brazo(x, y, a, b) {
  const [cx, cy] = gira(x, y, 23, a), [mx, my] = gira(cx, cy, 22, a + b);
  return `<path d="M${x} ${y}L${cx} ${cy}L${mx} ${my}" fill="none" stroke="url(#p)" stroke-width="18" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="8.500" fill="#d2946a"/>`;
}
const cabeza = susto => `<path fill="#b9764f" d="M69 62h20v16H69z"/><circle cx="58" cy="46" r="6" fill="#c98a5e"/><path fill="#1c1210" d="M56 28h16v20H56z"/>
<path fill="#d2946a" d="M62 30h42v22c0 14-9 20-20 20s-22-7-22-20z"/><path fill="#d2946a" d="M102 42q12 6 1 11z"/>
<ellipse cx="84" cy="44" rx="6" ry="${susto ? 7 : 5}" fill="#fff"/><ellipse cx="98" cy="44" rx="5" ry="${susto ? 7 : 5}" fill="#fff"/><circle cx="87" cy="44" r="3"/><circle cx="100" cy="44" r="2.800"/>
<path fill="none" stroke="#141010" stroke-width="6" stroke-linecap="round" d="M76 ${susto ? 32 : 36}q8-4 15 0 6-4 12 0"/>
${susto ? '<ellipse cx="92" cy="62" rx="7" ry="7" fill="#5e1414"/>' : '<path fill="#5e1414" d="M80 57q12 3 22-1-2 12-12 12t-10-11z"/><path fill="#fff" d="M82 58q5 1 8 1v5h-6zM94 59l7-1-2 5h-5z"/>'}
<path fill="#f1ece2" d="M56 26C56 6 68 0 82 0s25 6 25 26z"/><path fill="#d8d0c2" d="M52 32q4-13 32-13 26 0 34 13-16-5-33-5t-33 5z"/>
<path fill="#d3141c" d="M62 68q18 11 34 0l3 11q-18 12-38 0z"/>`;
function suso(f, modo) {
  const t = f * Math.PI * 2, s = Math.sin(t), c = Math.cos(t);
  let a1 = s * .85, b1 = Math.max(0, c) * 1.3 + .15, a2 = -s * .85, b2 = Math.max(0, -c) * 1.3 + .15, br1 = -s * .9, br2 = s * .9, inclina = 9, x = 74, y = 116;
  if (modo === 'salta') { a1 = 1.15; b1 = 1.5; a2 = -.6; b2 = .9; br1 = 1.1; br2 = -1.1; inclina = 4; }
  if (modo === 'barre') { a1 = 1.4; b1 = .05; a2 = 1.25; b2 = .55; br1 = -.9; br2 = 1.5; inclina = -58; y = 150; }
  if (modo === 'cae') { a1 = .9; b1 = .3; a2 = -.9; b2 = 1.2; br1 = 1.2; br2 = -2.4; inclina = 26; }
  if (modo === 'llega') { a1 = .12; b1 = 0; a2 = -.12; b2 = 0; br1 = -.5; br2 = -2.7; inclina = 0; y = 108; }
  const cola = modo === 'llega' ? 'M66 78l-8 40 14 3 8-40z' : `M64 74q-24 ${-4 + s * 5}-44 ${6 - s * 7}l3 13q22-10 42-3z`;
  return imagen(170, 185, PATA + `<g transform="translate(10 6)">` + pierna(x + 2, y, a2, b2, '#7a1a24') + `<g transform="rotate(${inclina} ${x} ${y}) translate(0 ${y - 116})">` + brazo(68, 86, br2, 1) +
    `<path fill="#d3141c" d="${cola}"/><path fill="none" stroke="#ffc62b" stroke-width="3" d="${modo === 'llega' ? '' : 'M44 70l2 13M32 71l3 12'}"/><path fill="#ffc62b" d="M76 76h18l-2 44H76z"/><path fill="url(#p)" d="M56 80q12-8 24-7l-2 50H54q-4-24 2-43zM90 74q10 3 11 12l-3 37H86z"/>${cabeza(modo === 'cae')}</g>` +
    pierna(x, y, a1, b1, '#a3232f') + `<g transform="rotate(${inclina} ${x} ${y}) translate(0 ${y - 116})">${brazo(76, 88, br1, 1.2)}</g></g>`);
}
const CORRE = Array.from({ length: 10 }, (_, i) => suso(i / 10)), SALTA = suso(0, 'salta'), BARRE = suso(0, 'barre'), CAE = suso(0, 'cae'), LLEGA = suso(0, 'llega');

const COSAS = {
  hueco: { img: imagen(92, 60, '<path fill="#241a18" d="M4 50q6-10 40-10t44 10q-6 10-44 10T4 50z"/><path fill="#0b0808" d="M12 51q8-7 33-7t35 7q-8 8-35 8t-33-8z"/><path fill="#8a5a34" d="M52 52L66 4l5 2-10 48z"/><path fill="#4b9b3f" d="M66 10q-22-14-24 4 10 8 24-4zM68 8q4-12 18-6-2 14-18 6zM66 14q16 0 16 14-14-2-16-14z"/>'), y: 12, caja: [16, 0, 60, 14] },
  aguacates: { img: imagen(104, 92, '<path stroke="#6b4424" stroke-width="6" d="M10 40H0"/><path fill="#d3141c" d="M6 0h92l6 18H0z"/><path fill="#fff" d="M22 0h15l1 18H20zM54 0h15l3 18H54z"/><path stroke="#6b4424" stroke-width="4" d="M12 18v26M92 18v26"/><g fill="#3f6b2a"><ellipse cx="26" cy="41" rx="10" ry="8"/><ellipse cx="46" cy="39" rx="10" ry="8"/><ellipse cx="66" cy="41" rx="10" ry="8"/><ellipse cx="82" cy="40" rx="9" ry="8"/></g><path fill="#8a5a34" d="M8 44h88l-6 28H14z"/><path fill="#ffc62b" d="M26 50h52v14H26z"/><circle cx="28" cy="80" r="12" fill="#141010"/><circle cx="76" cy="80" r="12" fill="#141010"/><circle cx="28" cy="80" r="4" fill="#ccc"/><circle cx="76" cy="80" r="4" fill="#ccc"/>'), y: 0, caja: [14, 0, 76, 76], escala: .86 },
  suegra: { img: imagen(96, 118, '<path stroke="#8a5a34" stroke-width="5" d="M10 14l34 64"/><path fill="#e0a83c" d="M0 0l18-4 4 20-14 6z" transform="translate(0 4)"/><path fill="#6a3f7d" d="M42 56h30l14 50H30z"/><path fill="#fff" d="M46 66h22l6 36H40z"/><path stroke="#c98a5e" stroke-width="9" stroke-linecap="round" fill="none" d="M46 62L28 50M70 62q14 8 2 20"/><circle cx="56" cy="36" r="19" fill="#c98a5e"/><path fill="#cfc9c2" d="M36 38q-4-26 20-26t21 26q-8-12-21-12t-20 12z"/><circle cx="58" cy="9" r="9" fill="#cfc9c2"/><path fill="none" stroke="#141010" stroke-width="3" d="M40 32l10 4M62 36l9-4"/><circle cx="46" cy="39" r="2.500"/><circle cx="64" cy="39" r="2.500"/><path fill="#5e1414" d="M47 47q8-6 15 0v4H47z"/><path stroke="#c98a5e" stroke-width="7" d="M48 104v8M66 104v8"/><path fill="#d3141c" d="M38 110h15v8H36zM60 110h15l2 8H60z"/>'), y: 0, caja: [26, 0, 48, 92], escala: .84 },
  perro: { img: imagen(92, 46, '<path fill="none" stroke="#b77a3c" stroke-width="7" stroke-linecap="round" d="M84 34q8-6 4-16"/><path fill="#c98f4e" d="M22 28q26-14 54-4 14 6 12 20H22z"/><circle cx="20" cy="26" r="15" fill="#c98f4e"/><path fill="#7a4a1f" d="M26 12q14 2 10 18-8-2-10-18zM52 22q14-4 20 4-8 10-20-4z"/><path fill="#c98f4e" d="M0 28q8-8 18-2v12H4z"/><circle cx="3" cy="29" r="3.500"/><path stroke="#141010" stroke-width="2.500" d="M12 23h7" fill="none"/><path fill="#a56d33" d="M10 38h26v8H8zM62 38h26v8H60z"/>'), y: 0, caja: [10, 0, 70, 34], escala: .9 },
  ropa: { img: imagen(190, 130, '<path fill="none" stroke="#efe9dc" stroke-width="3" d="M0 14q95 22 190 0"/><path fill="#ffc62b" d="M14 18l30 4v66H10z"/><path fill="#fff" d="M54 22h52l14 18-12 10-4-6v48H56V44l-4 6-12-10z"/><path fill="#2f6fb0" d="M126 22h44l4 70h-18l-7-44-7 44h-18z"/><g fill="#d3141c"><path d="M20 12h5v14h-5zM36 14h5v14h-5zM68 16h5v14h-5zM92 16h5v14h-5zM132 16h5v14h-5zM162 14h5v14h-5z"/></g>'), y: 82, caja: [14, 0, 160, 96], arriba: true }
};
const BOLETA = imagen(40, 26, '<path fill="#ffc62b" stroke="#141010" stroke-width="2" d="M1 1h38v7a5 5 0 0 0 0 10v7H1v-7a5 5 0 0 0 0-10z"/><path stroke="#141010" stroke-width="2" stroke-dasharray="3 3" d="M28 3v20"/><path fill="#d3141c" d="M7 8h15v4H7zM7 15h10v3H7z"/>');

const luces = (n, w, y0, y1, sem) => { let s = '', r = sem; for (let i = 0; i < n; i++) { r = (r * 16807) % 2147483647; const x = r % w; r = (r * 16807) % 2147483647; s += `<circle cx="${x}" cy="${y0 + r % (y1 - y0)}" r="${1 + r % 2 * .6}"/>`; } return s; };
const MONTES = imagen(900, 220, `<path fill="#24315f" d="M0 220V96q90-70 190-44 80-60 190-10 110-54 210 14 90-34 170 4 70 6 140 36v124z"/><g fill="#ffd98a" opacity=".85">${luces(150, 900, 110, 215, 77)}</g>`);
const ventanas = (x, y, c, f, col = '#ffc62b') => { let s = ''; for (let i = 0; i < c; i++) for (let j = 0; j < f; j++) if ((i * 7 + j * 5 + x) % 4) s += `<path fill="${col}" d="M${x + i * 13} ${y + j * 16}h7v9h-7z"/>`; return s; };
// El centro: el Coltejer con su aguja, el Metro por el viaducto
const CIUDAD = imagen(1000, 300, `<g fill="#17224a"><path d="M0 300V150h70v150zM84 300V110h60v190zM160 300V170h76v130zM330 300V130h70v170zM414 300V96h52v204zM480 300V160h90v140zM590 300V120h58v180zM662 300V176h84v124zM760 300V104h62v196zM836 300V150h74v150zM924 300V128h76v172z"/><path d="M252 300V92l22-62 4-26 4 26 22 62v208z"/></g>${ventanas(10, 162, 4, 7)}${ventanas(92, 122, 4, 9)}${ventanas(170, 182, 5, 5)}${ventanas(262, 104, 3, 11)}${ventanas(338, 142, 5, 8)}${ventanas(420, 108, 3, 10)}${ventanas(490, 172, 6, 6)}${ventanas(596, 132, 4, 9)}${ventanas(670, 188, 6, 5)}${ventanas(768, 116, 4, 10)}${ventanas(846, 162, 5, 7)}${ventanas(932, 140, 5, 8)}`);
const VIADUCTO = imagen(260, 120, '<path fill="#39477c" d="M0 0h260v16H0z"/><path fill="#2c3868" d="M0 16h260v6H0zM112 22h36l-8 16v82h-20V38z"/>');
const METRO = imagen(330, 44, '<path fill="#f1f1ec" d="M8 0h314q8 0 8 10v28H0V10Q0 0 8 0z"/><path fill="#4b9b3f" d="M0 28h330v7H0z"/><path fill="#ffe7a3" d="M14 8h32v15H14zM56 8h32v15H56zM120 8h32v15h-32zM162 8h32v15h-32zM226 8h32v15h-32zM268 8h32v15h-32z"/><path stroke="#17224a" stroke-width="3" d="M106 0v38M212 0v38"/>');
const casa = (x, w, h, pared, zocalo, puerta) => `<path fill="${pared}" d="M${x} ${200 - h}h${w}v${h}H${x}z"/><path fill="${zocalo}" d="M${x} 172h${w}v28H${x}z"/><path fill="#8f3527" d="M${x - 6} ${200 - h - 12}h${w + 12}v14H${x - 6}z"/><path fill="#5a2018" d="M${x - 6} ${200 - h}h${w + 12}v3H${x - 6}z"/><path fill="${puerta}" d="M${x + 18} 118h34v82H${x + 18}z"/><path fill="#ffe7a3" d="M${x + w - 58} 126h38v40h-38z"/><path fill="none" stroke="${puerta}" stroke-width="5" d="M${x + w - 58} 126h38v40h-38zM${x + w - 39} 126v40"/>` + (h > 150 ? `<path fill="#ffe7a3" d="M${x + 24} ${218 - h}h30v44H${x + 24}zM${x + w - 56} ${218 - h}h30v44h-30z"/><path fill="none" stroke="${puerta}" stroke-width="4" d="M${x + 24} ${218 - h}h30v44H${x + 24}zM${x + w - 56} ${218 - h}h30v44h-30zM${x + 10} ${262 - h}h${w - 20}v-18M${x + 10} ${262 - h}v-18h${w - 20}"/><g fill="#d3141c"><circle cx="${x + 26}" cy="${244 - h}" r="6"/><circle cx="${x + 40}" cy="${243 - h}" r="6"/><circle cx="${x + w - 40}" cy="${243 - h}" r="6"/></g>` : '');
const BARRIO = imagen(980, 200, casa(8, 170, 178, '#f3ead6', '#d3141c', '#2f6fb0') + casa(196, 150, 118, '#58b4d8', '#1f4f82', '#ffc62b') + casa(364, 176, 188, '#ffc62b', '#8c4a12', '#2c6b3a') + casa(620, 160, 124, '#e98a6a', '#8c1c26', '#f3ead6') + casa(798, 172, 180, '#f3ead6', '#2c6b3a', '#a50e14'));
const TEATRO = imagen(560, 300, '<path fill="#d9d2c3" d="M0 40h560v230H0z"/><path fill="#efe9dc" d="M20 0h520v66H20z"/><path fill="#5a1015" d="M50 84h460v186H50z"/><path fill="#ffd98a" d="M70 110h100v160H70zM390 110h100v160H390z"/><path fill="#fff3cf" d="M205 104h150v166H205z"/><g fill="#efe9dc"><path d="M44 66h22v204H44zM178 66h22v204h-22zM360 66h22v204h-22zM494 66h22v204h-22z"/></g><path fill="#a50e14" d="M205 104h42q4 90-22 166h-20zM355 104h-42q-4 90 22 166h20z"/><path fill="#c4bba8" d="M10 270h540v10H10zM0 280h560v10H0z"/><path fill="#aea48f" d="M0 290h560v10H0z"/>');

/* ---------- Sonido ---------- */
let ctx, sonido = true;
function suena(de, a, dura, vol, tipo = 'square', espera = 0) {
  if (!ctx || !sonido || ctx.state !== 'running') return;
  const t = ctx.currentTime + espera, o = ctx.createOscillator(), v = ctx.createGain(); o.type = tipo;
  o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(a, t + dura);
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + dura);
  o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + dura);
}

/* ---------- El juego ---------- */
let sube = 0; // con la tarjeta abierta la escena sube para que Suso se vea
let estado = 'quieto', x, y, vy, vel, reloj, golpes, boletas, cosas, premios, barrida, tocado, quiere, soltado, dicho, fase, ultimo, W, H, K, cuadro, sacude;
let mejor = null; try { mejor = JSON.parse(localStorage.getItem('llegar-mejor')); } catch {}
const PIE = 96;    // distancia fija entre Suso y el borde izquierdo
const alAzar = (a, b) => a + Math.random() * (b - a);
const paso = d => LENTO + (RAPIDO - LENTO) * Math.min(1, d / META);

function arma() {
  cosas = []; premios = []; let d = 900, antes = '';
  const orden = ['perro', 'hueco', 'aguacates', 'ropa', 'suegra'];
  while (d < META - 900) {
    const hay = orden.slice(0, d < 2600 ? 2 : d < 4600 ? 4 : 5).filter(t => t !== antes);
    const tipo = cosas.length < 5 ? orden[cosas.length] : hay[Math.random() * hay.length | 0]; antes = tipo;
    const o = COSAS[tipo], e = o.escala || 1; cosas.push({ tipo, d, o, e });
    const medio = d + o.img.w * e / 2;
    if (Math.random() < .6) for (let i = -1; i < 2; i++) premios.push({ d: medio + i * 52, y: o.arriba ? 26 : 150 - i * i * 22 });
    const libre = paso(d) * alAzar(1.15, d < 6000 ? 1.8 : 1.5);
    if (libre > 480) for (let i = 0; i < 3; i++) premios.push({ d: d + o.img.w + libre * .42 + i * 46, y: 44 });
    d += o.img.w * e + libre;
  }
}
function mide() {
  const r = caja.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
  const alto = r.height - 52 - 88; lienzo.width = r.width * dpr; lienzo.height = alto * dpr;
  K = Math.min(alto / 420, r.width / 500); W = r.width / K; H = alto / K; g.setTransform(K * dpr, 0, 0, K * dpr, 0, 0);
}
const pega = (img, px, py, e = 1) => { if (img.complete && img.naturalWidth) g.drawImage(img, px, py, img.w * e, img.h * e); };
function mosaico(img, factor, base, salto = img.w) { let p = -((x * factor) % salto); if (p > 0) p -= salto; for (; p < W; p += salto) pega(img, p, base - img.h); }
function acomoda() {
  cancelAnimationFrame(acomoda.c); if (!K || estado === 'corriendo') return;
  const t = $('fTarjeta'), libre = t.hidden ? 1e4 : (t.getBoundingClientRect().top - lienzo.getBoundingClientRect().top) / K, meta = Math.max(0, H - 76 + 14 - libre);
  const va = () => { sube = calma || Math.abs(meta - sube) < 1 ? meta : sube + (meta - sube) * .16; dibuja(); if (sube !== meta) acomoda.c = requestAnimationFrame(va); }; va();
}
const mezcla = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`;

function dibuja() {
  const av = Math.min(1, x / META), S = H - 76; // S: la línea del suelo
  g.save(); g.translate(0, -sube); if (sacude > 0 && !calma) g.translate(alAzar(-5, 5) * sacude, alAzar(-4, 4) * sacude);
  const c = g.createLinearGradient(0, 0, 0, S);
  c.addColorStop(0, mezcla([47, 111, 176], [13, 20, 48], av)); c.addColorStop(.62, mezcla([255, 170, 90], [58, 48, 110], av)); c.addColorStop(1, mezcla([255, 214, 130], [120, 70, 110], av));
  g.fillStyle = c; g.fillRect(-9, -9, W + 18, H + 18 + sube);
  g.fillStyle = mezcla([255, 238, 190], [250, 246, 226], av); g.beginPath(); g.arc(W * .76, 84 + (1 - av) * 90, 26, 0, 7); g.fill();
  mosaico(MONTES, .08, S - 60); mosaico(CIUDAD, .2, S - 20);
  mosaico(VIADUCTO, .42, S - 70); const m = (performance.now() / 9 + 300) % (W + 1500) - 400; pega(METRO, W - m, S - 232);
  g.fillStyle = mezcla([60, 84, 70], [24, 30, 54], av); g.fillRect(-9, S - 72, W + 18, 74);
  mosaico(BARRIO, .72, S);
  // calle
  g.fillStyle = '#b9b0a0'; g.fillRect(-9, S - 6, W + 18, 22); g.fillStyle = '#8d8577'; g.fillRect(-9, S + 14, W + 18, 5);
  g.fillStyle = '#3a3638'; g.fillRect(-9, S + 19, W + 18, 90 + sube); g.fillStyle = '#ffc62b'; for (let p = -(x % 110); p < W; p += 110) g.fillRect(p, S + 46, 58, 6);
  g.fillStyle = '#9b9283'; for (let p = -(x % 74); p < W; p += 74) g.fillRect(p, S - 6, 2, 20);
  // teatro
  const tx = META - x + PIE - 210; if (tx < W + 40) {
    pega(TEATRO, tx, S - 296); g.fillStyle = '#a50e14'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 29px "Big Shoulders", sans-serif'; g.fillText('TEATRO PABLO TOBÓN URIBE', tx + 280, S - 262);
  }
  for (const o of cosas) { const p = o.d - x + PIE; if (p > W || p < -220) continue; pega(o.o.img, p, S - o.o.y - o.o.img.h * o.e + (o.tipo === 'hueco' ? 24 : 5), o.e); if (o.o.arriba) { g.fillStyle = '#6b4424'; g.fillRect(p - 5, S - 208, 8, 212); g.fillRect(p + 187, S - 208, 8, 212); } }
  for (const b of premios) { const p = b.d - x + PIE; if (!b.ya && p > -50 && p < W) pega(BOLETA, p - 20, S - b.y - 13 + (calma ? 0 : Math.sin(performance.now() / 180 + b.d) * 3)); }
  // Suso
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(PIE + 2, S + 4, Math.max(14, 40 - y * .12), 6, 0, 0, 7); g.fill();
  const img = estado === 'llego' ? LLEGA : tocado > .75 ? CAE : barrida > 0 ? BARRE : y > 0 ? SALTA : CORRE[Math.floor(fase * 10) % 10], e = .8;
  if (!(tocado > 0 && tocado < .75 && Math.floor(tocado * 16) % 2)) pega(img, PIE - 84 * e, S + 6 - y - 185 * e + (img === BARRE ? 4 : 0) + (img === LLEGA ? 2 : 0), e);
  g.restore();
}
function choca(o) {
  const [cx, cy, cw, ch] = o.o.caja, a = o.d + cx * o.e, b = a + cw * o.e, abajo = o.o.y + cy - (o.tipo === 'hueco' ? 12 : 0), arriba = abajo + ch * o.e;
  const s0 = x - 17, s1 = x + 19, alto = barrida > 0 ? 62 : 112;
  return b > s0 && a < s1 && y < arriba && y + alto > abajo;
}
const DICE = { perro: '¡Perdón, Firulais!', hueco: '¡Ese hueco!', aguacates: '¡Los aguacates!', ropa: '¡La ropa limpia!', suegra: '¡La suegra!' };
function grita(t) { const a = $('fGrito'); a.textContent = t; a.getAnimations().forEach(z => z.cancel()); a.animate([{ opacity: 0, transform: 'translate(-50%,10px)' }, { opacity: 1, transform: 'translate(-50%,0)', offset: .15 }, { opacity: 1, transform: 'translate(-50%,0)', offset: .75 }, { opacity: 0, transform: 'translate(-50%,-8px)' }], { duration: 1100, fill: 'both' }); }
function salta() { if (y === 0 || y < 14 && vy < 0) { vy = SALTO; y = Math.max(y, .1); barrida = 0; quiere = 0; soltado = false; suena(260, 620, .16, .07); } else quiere = .13; }
function barre() { if (y > 0) { vy = Math.min(vy, -900); quiere = 0; barrida = .01; } if (barrida <= .02) suena(300, 90, .25, .05, 'sawtooth'); barrida = .62; }
function pintaReloj() {
  const r = Math.max(0, Math.ceil(reloj)); if (dicho === r + '|' + boletas) return; dicho = r + '|' + boletas;
  $('fReloj').textContent = `0:${String(Math.min(59, r)).padStart(2, '0')}`; $('fReloj').parentNode.classList.toggle('afan', r <= 10); $('fBoletas').textContent = boletas;
}
function avanza(dt) {
  if (estado === 'corriendo') {
    reloj -= dt; const objetivo = paso(x); vel += (objetivo - vel) * Math.min(1, dt * 2.2); x += vel * dt; fase = (fase + dt * vel / 155) % 1;
    tocado = Math.max(0, tocado - dt); sacude = Math.max(0, (sacude || 0) - dt * 3); quiere = Math.max(0, quiere - dt);
    if (y > 0 || vy > 0) { vy -= GRAVEDAD * dt; if (soltado && vy > 330) vy = 330; y += vy * dt; if (y <= 0) { y = 0; vy = 0; if (quiere) salta(); } }
    if (barrida > 0 && y === 0) barrida = Math.max(0, abajo ? Math.max(barrida, .05) : barrida - dt);
    for (const b of premios) if (!b.ya && Math.abs(b.d - x) < 36 && b.y > y - 8 && b.y < y + (barrida > 0 ? 66 : 122)) { b.ya = true; boletas++; suena(880, 1320, .1, .045, 'triangle'); }
    if (!tocado) for (const o of cosas) if (!o.ya && choca(o)) {
      o.ya = true; golpes++; reloj -= CASTIGO; tocado = 1.3; vel *= .35; sacude = 1; barrida = 0; $('fMenos').textContent = `−${CASTIGO} s`; grita(DICE[o.tipo]);
      $('fMenos').animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], { duration: 1200, fill: 'both' });
      suena(180, 50, .3, .16, 'sawtooth'); if (navigator.vibrate) navigator.vibrate(90); break;
    }
    pintaReloj(); $('fAvance').style.transform = `scaleX(${Math.min(1, x / META)})`;
    if (reloj <= 0) return termina(false); if (x >= META && y === 0) { x = META; return termina(true); }
  }
}
let abajo = false;
function cuadroNuevo(t) {
  if (estado !== 'corriendo') return;
  const dt = Math.min(.05, (t - ultimo) / 1000); ultimo = t;
  for (let r = dt; r > 0 && estado === 'corriendo'; r -= 1 / 120) avanza(Math.min(r, 1 / 120));
  dibuja(); if (estado === 'corriendo') cuadro = requestAnimationFrame(cuadroNuevo);
}
function limpia() { x = y = vy = golpes = boletas = barrida = tocado = quiere = fase = sacude = 0; vel = LENTO; reloj = RELOJ; soltado = abajo = false; dicho = ''; arma(); pintaReloj(); $('fAvance').style.transform = 'scaleX(0)'; }
function empieza() {
  const A = window.AudioContext || window.webkitAudioContext; if (!ctx && A) ctx = new A(); if (ctx) ctx.resume().catch(() => {});
  if (estado === 'pausa') { estado = 'corriendo'; }
  else { limpia(); mide(); estado = 'corriendo'; caja.scrollIntoView({ block: 'center', behavior: calma ? 'auto' : 'smooth' }); }
  $('fTarjeta').hidden = true; cancelAnimationFrame(acomoda.c); sube = 0; caja.classList.add('jugando'); ultimo = performance.now(); cuadro = requestAnimationFrame(cuadroNuevo);
}
function carta(t, p, b) { $('fTitulo').textContent = t; $('fTexto').textContent = p; $('fJugar').textContent = b; $('fTarjeta').hidden = false; acomoda(); }
function termina(llego) {
  estado = llego ? 'llego' : 'tarde'; cancelAnimationFrame(cuadro); caja.classList.remove('jugando'); dibuja();
  const s = Math.ceil(reloj), cuantas = `${boletas} ${boletas === 1 ? 'boleta' : 'boletas'}`;
  const titulo = !llego ? 'Ya subió el telón' : golpes === 0 ? 'Llegó sin despeinarse' : s > 6 ? 'Llegó a tiempo, qué milagro' : 'Llegó raspando';
  const nota = llego ? s * 10 + boletas : 0, nuevo = llego && (!mejor || nota > mejor.nota);
  if (nuevo) { mejor = { nota, s, boletas }; try { localStorage.setItem('llegar-mejor', JSON.stringify(mejor)); } catch {} }
  if (llego) [523, 659, 784, 1047].forEach((n, i) => suena(n, n, .22, .07, 'square', i * .11)); else suena(220, 70, .8, .1, 'sawtooth');
  $('fRetar').href = 'https://wa.me/?text=' + encodeURIComponent((llego ? `Llevé a Suso al teatro con ${s} segundos de sobra y ${cuantas} en la mano.` : `A Suso le subieron el telón sin él, y fue culpa mía. Alcancé a recoger ${cuantas}.`) + ' ¿Tú lo llevas a tiempo? https://www.susoelpaspi.com.co/#llegar');
  setTimeout(() => { if (estado !== 'llego' && estado !== 'tarde') return; $('fRetar').hidden = $('fComprar').hidden = false;
    carta(titulo, llego ? `Sobraron ${s} segundos y recogió ${cuantas}. ` + (nuevo ? 'Es tu mejor carrera.' : `Tu mejor carrera: ${mejor.s} segundos y ${mejor.boletas} boletas.`) : `Le faltó ${Math.max(1, Math.round((1 - x / META) * 100))} % del camino. Lo frenaron ${golpes} ${golpes === 1 ? 'golpe' : 'golpes'}, y cada uno cuesta ${CASTIGO} segundos.`, 'Correr otra vez');
    $('fJugar').focus({ preventScroll: true }); }, calma ? 0 : 900);
}
function pausa() { if (estado !== 'corriendo') return; estado = 'pausa'; cancelAnimationFrame(cuadro); $('fRetar').hidden = $('fComprar').hidden = true; carta('Suso paró a tomar aire', 'El reloj también está quieto.', 'Seguir corriendo'); }

$('fJugar').addEventListener('click', empieza);
$('fSonido').addEventListener('click', () => { sonido = !sonido; $('fSonido').textContent = sonido ? 'Quitar sonido' : 'Poner sonido'; });
const mandos = caja.querySelectorAll('.pisa');
caja.addEventListener('pointerdown', e => {
  if (estado !== 'corriendo' || e.target.closest('#fSonido')) return;
  e.preventDefault(); const r = caja.getBoundingClientRect(), der = e.clientX - r.left > r.width / 2, b = mandos[+der];
  b.classList.add('ya'); if (der) salta(); else { abajo = true; barre(); }
  const suelta = z => { if (z.pointerId !== e.pointerId) return; b.classList.remove('ya'); if (der) soltado = true; else abajo = false; removeEventListener('pointerup', suelta); removeEventListener('pointercancel', suelta); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
});
mandos.forEach((b, i) => b.addEventListener('click', e => { if (!e.detail && estado === 'corriendo') i ? salta() : barre(); }));
const tecla = k => ({ ArrowUp: 1, ' ': 1, w: 1, W: 1, ArrowDown: 0, s: 0, S: 0 })[k];
addEventListener('keydown', e => {
  if (estado !== 'corriendo') return; if (e.key === 'Escape') return pausa();
  const k = tecla(e.key); if (k === undefined) return; e.preventDefault(); if (e.repeat) return; if (k) salta(); else { abajo = true; barre(); }
});
addEventListener('keyup', e => { const k = tecla(e.key); if (k === 1) soltado = true; if (k === 0) abajo = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
new IntersectionObserver(([e]) => { if (!e.isIntersecting) pausa(); }, { threshold: .15 }).observe(caja);
limpia(); reloj = RELOJ;
new ResizeObserver(() => { mide(); if (W && estado !== 'corriendo') acomoda(); }).observe(caja);
[MONTES, CIUDAD, VIADUCTO, BARRIO, METRO, CORRE[0], TEATRO, ...Object.values(COSAS).map(o => o.img)].forEach(i => i.addEventListener('load', () => { if (W && estado !== 'corriendo') dibuja(); }));
}
