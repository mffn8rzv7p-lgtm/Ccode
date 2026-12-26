/* Ilustraciones: dibujos de vocabulario, la guacamaya y las ciudades */
const pic = (n, c = '') => `<svg class="pic ${c}" viewBox="0 0 32 32" aria-hidden="true">${DIBUJOS[n] || ''}</svg>`;

const GORROS = { 'top-hat': ['Sombrero de copa', 60], 'graduation-cap': ['Birrete', 120], 'crown': ['Corona', 250] };

/* animo: normal | feliz | triste | fiesta */
function guaca(animo = 'normal', gorro = '') {
  const ojo = animo === 'feliz' || animo === 'fiesta'
    ? '<path d="M112 76q9-12 18 0" fill="none" stroke="#14213d" stroke-width="5" stroke-linecap="round"/>'
    : `<circle cx="121" cy="73" r="9.5" fill="#ffd23f"/><circle cx="122" cy="74" r="6" fill="#14213d"/><circle cx="124.500" cy="71" r="2.200" fill="#fff"/>` +
      (animo === 'triste' ? '<path d="M108 66l27-5v-6h-27z" fill="#fff"/><path d="M109 67l24-7" stroke="#14213d" stroke-width="4" stroke-linecap="round"/>' : '');
  const ala = animo === 'fiesta'
    ? '<path d="M70 132C36 122 14 92 8 50c14 6 20 12 24 20 0-12 2-20 6-28 8 10 12 18 14 28 4-8 8-12 14-16 10 28 22 48 26 78z" fill="#1453d4"/><path d="M70 132C48 118 38 100 32 70c10 20 26 36 50 46z" fill="#3f86ff"/>'
    : '<path d="M66 108c-28 22-34 66-16 104 26-8 48-36 50-74 0-22-14-38-34-30z" fill="#1453d4"/><path d="M66 108c-14 12-22 30-24 50 14 6 40 0 56-10 6-28-10-48-32-40z" fill="#3f86ff"/><path d="M41 160c-1 14 1 28 5 40M58 160c0 12-1 24-4 36M76 156c-2 10-6 20-12 28" stroke="#0c3596" stroke-width="3.500" fill="none" stroke-linecap="round"/>';
  return `<svg class="guaca ${animo}" viewBox="0 0 200 260" role="img" aria-label="Guaca, la guacamaya">
  <path d="M74 190c-14 20-24 40-28 66 14-4 22-10 28-18l2 20c14-10 24-32 28-56z" fill="#0c3596"/><path d="M84 190c-10 18-14 32-16 48 12-6 24-22 30-42z" fill="#1453d4"/>
  <path d="M88 218v18M116 218v18" stroke="#4a4f63" stroke-width="7" stroke-linecap="round"/><path d="M78 240q10-8 20 0M106 240q10-8 20 0" stroke="#4a4f63" stroke-width="7" stroke-linecap="round" fill="none"/>
  <path d="M66 92c-22 40-20 96 8 122 22 14 50 8 62-14 16-32 14-76-4-108z" fill="#ffc21a"/><path d="M66 92c-22 40-20 96 8 122 8 5 17 7 26 6-24-26-28-76-10-128z" fill="#f09a00"/>
  <path d="M112 134q6 6 12 0M106 156q6 6 12 0M122 154q6 6 12 0M112 178q6 6 12 0" stroke="#f09a00" stroke-width="3.500" fill="none" stroke-linecap="round"/>
  ${ala}
  <path d="M58 74c0-34 22-54 52-54s46 22 44 54c-2 30-20 46-48 46S58 104 58 74z" fill="#1f66f0"/>
  <path d="M72 38c10-12 24-18 38-18 22 0 36 12 41 30-24-16-52-18-79-12z" fill="#35b26b"/>
  <path d="M58 74c0-12 3-22 8-30 2 32 10 58 30 75-24-3-38-20-38-45z" fill="#1453d4"/>
  <path d="M98 70c0-16 12-24 28-24 14 0 24 8 26 22 2 20-8 36-26 36-18 0-28-16-28-34z" fill="#fff"/>
  <path d="M104 86q14 6 28 4M106 93q12 6 24 4M112 100q8 3 14 2" stroke="#14213d" stroke-width="2.200" fill="none" stroke-linecap="round"/>
  <path d="M92 104c12 14 34 18 48 6l-2 12c-14 8-34 6-46-6z" fill="#14213d"/>
  ${ojo}
  <path d="M138 92c10 0 18 2 22 8-2 10-12 14-22 12z" fill="#0b1326"/>
  <path d="M138 54c30-8 52 12 50 40-1 10-5 18-10 24-2-14-10-22-22-23-8 0-14-1-18-3-5-12-5-27 0-38z" fill="#232c47"/><path d="M144 60c18-3 32 8 35 22-9-10-20-14-35-14z" fill="#56628a"/>
  ${gorro && DIBUJOS[gorro] ? `<svg x="66" y="-22" width="72" height="72" viewBox="0 0 32 32">${DIBUJOS[gorro]}</svg>` : ''}
  </svg>`;
}

const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const nube = (x, y, s, o = .9) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30a16 16 0 0 1 14-24 24 24 0 0 1 44 2 18 18 0 0 1 20 22z" fill="#fff" opacity="${o}"/>`;
const ventanas = (x, y, c, f, dx, dy, w, h, col) => rep(c * f, i => `<rect x="${x + (i % c) * dx}" y="${y + Math.floor(i / c) * dy}" width="${w}" height="${h}" fill="${col}" opacity="${(i * 7) % 5 ? 1 : .35}"/>`);

const ESCENAS = {
  aeropuerto: { cielo: ['#7cc8ff', '#ffe9b8'], suelo: '#1b4fd1', dib: () => `
    <circle cx="640" cy="120" r="52" fill="#ffd23f"/>${nube(60, 40, 1.5)}${nube(520, 26, 1.1)}${nube(300, 80, .8, .7)}
    <path d="M0 190q200-50 420-14t380-20v84H0z" fill="#79b8f2"/>
    <path d="M120 214v-92h20v92z" fill="#e9f1ff"/><path d="M130 122h10v92h-10z" fill="#b9cdf0"/><path d="M98 122l10-34h44l10 34z" fill="#14307d"/><path d="M106 116l6-20h36l6 20z" fill="#8fe0ff"/><path d="M130 88V66" stroke="#14307d" stroke-width="4"/><circle cx="130" cy="64" r="5" fill="#ff5a4d"/>
    <path d="M190 214v-46q120-34 250 0v46z" fill="#fff"/><path d="M190 168q120-34 250 0v10q-130-32-250 0z" fill="#ff5a4d"/>${rep(8, i => `<rect x="${206 + i * 28}" y="184" width="20" height="30" fill="#5fb4f5"/>`)}
    <g transform="rotate(-14 560 90)"><path d="M440 84c0-10 10-16 24-16h150c30 0 52 14 58 24-8 8-30 12-58 12H470c-18 0-30-8-30-20z" fill="#fff"/><path d="M444 92c4 8 14 12 26 12h144c28 0 50-4 58-12z" fill="#c7d8f5"/><path d="M446 78l-20-42h24l30 34z" fill="#ff5a4d"/><path d="M530 90l-46 54h28l70-54z" fill="#14307d"/>${rep(7, i => `<circle cx="${500 + i * 18}" cy="82" r="4.500" fill="#1b4fd1"/>`)}<path d="M640 76h20l8 8h-28z" fill="#14307d"/></g>
    <path d="M0 212h800v28H0z" fill="#1b4fd1"/>` },
  nuevayork: { cielo: ['#ff9a62', '#ffe08a'], suelo: '#d8412f', dib: () => `
    <circle cx="560" cy="130" r="60" fill="#fff3c4"/>${nube(120, 30, 1.2, .55)}${nube(640, 40, 1, .55)}
    <g fill="#f0785a">${[[0, 90, 60], [70, 60, 50], [130, 110, 70], [440, 80, 54], [500, 120, 60], [700, 70, 50], [754, 110, 60]].map(([x, y, w]) => `<path d="M${x} ${y}h${w}v160h-${w}z"/>`).join('')}</g>
    <path d="M250 220V96h14V70h14V46h12l4-34 4 34h12v24h14v26h14v124z" fill="#8f2440"/><path d="M294 12l4 34h12v24h14v26h14v124h-44z" fill="#6d1734"/>${ventanas(262, 104, 5, 7, 14, 15, 7, 9, '#ffd76b')}
    <path d="M30 220V120h84v100z" fill="#a92f45"/>${ventanas(40, 130, 5, 5, 14, 17, 8, 10, '#ffd76b')}<path d="M170 220v-74h56v74z" fill="#a92f45"/>${ventanas(178, 154, 3, 4, 16, 16, 9, 9, '#ffd76b')}
    <path d="M370 220V104l36-20 36 20v116z" fill="#a92f45"/>${ventanas(380, 114, 4, 6, 15, 16, 8, 9, '#ffd76b')}
    <g transform="translate(610 40)"><path d="M10 180v-44h70v44z" fill="#c9a27a"/><path d="M45 136V60" stroke="#3b9c8a" stroke-width="2"/><path d="M26 136c2-30 4-54 10-70h20c6 18 10 42 12 70z" fill="#4fb8a2"/><path d="M46 66h10c6 18 10 42 12 70H46z" fill="#35937f"/><circle cx="46" cy="54" r="11" fill="#4fb8a2"/><path d="M32 48l4-10 4 8 6-12 6 12 4-8 4 10z" fill="#35937f"/><path d="M36 72L20 26l8-3 18 44z" fill="#4fb8a2"/><path d="M17 24h14l-3 8h-8z" fill="#35937f"/><path d="M24 6c8 8 6 16 0 18-6-2-8-10 0-18z" fill="#ffc21a"/></g>
    <path d="M0 214h800v26H0z" fill="#d8412f"/>` },
  londres: { cielo: ['#a9b8f5', '#f7d9ea'], suelo: '#34389c', dib: () => `
    ${nube(40, 30, 1.8, .7)}${nube(420, 20, 1.4, .7)}${nube(640, 70, 1.1, .6)}
    <circle cx="620" cy="120" r="78" fill="none" stroke="#6b71cc" stroke-width="7"/>${rep(12, i => `<g transform="rotate(${i * 30} 620 120)"><path d="M620 120V42" stroke="#6b71cc" stroke-width="2"/><circle cx="620" cy="38" r="7" fill="#fff"/></g>`)}<path d="M620 120l-38 100M620 120l38 100" stroke="#6b71cc" stroke-width="6"/>
    <path d="M0 220v-62h40v-20h14v20h60v-20h14v20h46v62z" fill="#8b7bb8"/>${ventanas(12, 168, 9, 2, 18, 22, 8, 14, '#ffe08a')}
    <path d="M200 220V66h44v154z" fill="#d9a55a"/><path d="M222 66h22v154h-22z" fill="#b98240"/><path d="M194 66l8-22h40l8 22z" fill="#7a4d8f"/><path d="M204 44l18-42 18 42z" fill="#5b3676"/><circle cx="222" cy="88" r="17" fill="#fff"/><path d="M222 88V77M222 88l8 4" stroke="#14213d" stroke-width="3" stroke-linecap="round"/>${rep(4, i => `<rect x="${207 + i * 8}" y="116" width="4" height="96" fill="#8a5d2c"/>`)}
    <g transform="translate(330 128)"><rect width="150" height="82" rx="10" fill="#e4263c"/><path d="M0 60h150v12a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10z" fill="#b3142b"/>${rep(5, i => `<rect x="${10 + i * 27}" y="10" width="22" height="18" rx="3" fill="#d8efff"/><rect x="${10 + i * 27}" y="38" width="22" height="18" rx="3" fill="#d8efff"/>`)}<path d="M0 32h150" stroke="#ffd23f" stroke-width="3"/><circle cx="34" cy="84" r="12" fill="#14213d"/><circle cx="116" cy="84" r="12" fill="#14213d"/><circle cx="34" cy="84" r="5" fill="#cfd6ea"/><circle cx="116" cy="84" r="5" fill="#cfd6ea"/></g>
    <path d="M0 214h800v26H0z" fill="#34389c"/>` },
  sanfrancisco: { cielo: ['#ffb49a', '#ffe9cf'], suelo: '#0b7f86', dib: () => `
    <circle cx="400" cy="130" r="56" fill="#fff6d6"/>
    <path d="M0 170q90-70 190-34t150 60H0z" fill="#c48f8f"/><path d="M470 200q110-90 210-64t120 10v60H470z" fill="#a8727e"/>
    <path d="M0 184h800v50H0z" fill="#25a5a8"/>${rep(9, i => `<path d="M${i * 95 + (i % 2) * 20} ${196 + (i % 3) * 7}h42" stroke="#8fe3dc" stroke-width="3" stroke-linecap="round"/>`)}
    <path d="M0 158h800v10H0z" fill="#d8402a"/>
    <path d="M-60 60Q80 170 200 34Q400 270 600 34Q720 170 860 60" fill="none" stroke="#d8402a" stroke-width="5"/>
    ${rep(39, i => { const x = i * 20 + 20, t = x < 200 ? null : x > 600 ? null : (x - 200) / 400; const y = t === null ? null : 34 * (1 - t) ** 2 + 540 * t * (1 - t) + 34 * t * t; return y && y < 156 ? `<path d="M${x} ${y}V158" stroke="#d8402a" stroke-width="2"/>` : ''; })}
    ${[200, 600].map(x => `<path d="M${x - 16} 26h9v180h-9zM${x + 7} 26h9v180h-9z" fill="#ef5a3c"/><path d="M${x + 11} 26h5v180h-5z" fill="#a92a1c"/><path d="M${x - 14} 40h28v8h-28zM${x - 14} 74h28v8h-28zM${x - 14} 112h28v8h-28z" fill="#d8402a"/>`).join('')}
    ${nube(-20, 120, 2, .85)}${nube(470, 128, 1.8, .85)}
    <path d="M0 220h800v20H0z" fill="#0b7f86"/>` },
  sidney: { cielo: ['#3cc3e8', '#d9f7ee'], suelo: '#0768a8', dib: () => `
    <circle cx="690" cy="54" r="34" fill="#ffd23f"/>${nube(80, 26, 1.3)}${nube(430, 40, .9)}
    <path d="M40 190Q230 10 420 190" fill="none" stroke="#3e5876" stroke-width="9"/><path d="M40 190Q230 64 420 190" fill="none" stroke="#3e5876" stroke-width="5"/>${rep(15, i => { const t = (i + 1) / 16, x = 40 + 380 * t, a = 190 * ((1 - t) ** 2 + t * t) + 20 * t * (1 - t); return `<path d="M${x} ${a}V176" stroke="#3e5876" stroke-width="3"/>`; })}<path d="M20 170h420v8H20z" fill="#2c425e"/><path d="M26 130h26v84H26zM408 130h26v84h-26z" fill="#d9b78a"/>
    <path d="M470 198h270l-12 22H484z" fill="#c98f5c"/>
    <path d="M490 198c4-50 30-86 66-104 2 40-6 78-24 104z" fill="#fff"/><path d="M556 94c2 40-6 78-24 104h-16c24-28 38-62 40-104z" fill="#cfdcec"/>
    <path d="M548 198c6-62 40-104 84-124 4 48-8 92-32 124z" fill="#fff"/><path d="M632 74c4 48-8 92-32 124h-18c30-34 48-76 50-124z" fill="#cfdcec"/>
    <path d="M622 198c4-46 30-78 66-94 2 36-6 70-26 94z" fill="#fff"/><path d="M688 104c2 36-6 70-26 94h-16c24-26 40-56 42-94z" fill="#cfdcec"/>
    <path d="M680 198c4-24 18-42 42-52 2 20-4 38-16 52z" fill="#fff"/>
    <path d="M0 204h800v36H0z" fill="#0f86c9"/>${rep(8, i => `<path d="M${30 + i * 100} ${212 + (i % 2) * 6}h40" stroke="#7fd6f5" stroke-width="3" stroke-linecap="round"/>`)}<path d="M0 226h800v14H0z" fill="#0768a8"/>` },
  dublin: { cielo: ['#9fd8e8', '#f4f3c9'], suelo: '#14733f', dib: () => `
    <g fill="none" stroke-width="9" opacity=".8">${['#e4453a', '#f59b2f', '#ffd23f', '#45b56b', '#3f86ff'].map((c, i) => `<path d="M${300 + i * 9} 230a${220 - i * 9} ${190 - i * 9} 0 0 1 ${440 - i * 18} 0" stroke="${c}"/>`).join('')}</g>
    ${nube(40, 30, 1.6)}${nube(250, 60, 1)}
    <path d="M0 176q150-74 330-20t470-34v110H0z" fill="#7cc46a"/><path d="M0 200q220-50 420-10t380-24v70H0z" fill="#3f9e52"/>
    <path d="M150 192V96h90v96z" fill="#a9aebc"/><path d="M196 96h44v96h-44z" fill="#868c9e"/><path d="M142 76h16v12h12V76h16v12h18V76h16v12h12V76h16v24H142z" fill="#c3c8d4"/><path d="M182 192v-30a13 13 0 0 1 26 0v30z" fill="#4a3b2f"/><path d="M168 116h10v18h-10zM212 116h10v18h-10z" fill="#3c4257"/><path d="M195 76V44" stroke="#4a4f63" stroke-width="4"/><path d="M195 44h32l-8 9 8 9h-32z" fill="#f59b2f"/>
    ${[[470, '#e4453a'], [516, '#ffd23f'], [562, '#3f86ff'], [608, '#f7f3e6'], [654, '#d85a9a']].map(([x, c]) => `<path d="M${x} 206v-64h46v64z" fill="${c}"/><path d="M${x - 2} 142l25-20 25 20z" fill="#3c4257"/><path d="M${x + 7} 152h12v14H${x + 7}zM${x + 27} 152h12v14H${x + 27}z" fill="#fff"/><path d="M${x + 16} 206v-26h14v26z" fill="#14213d"/>`).join('')}
    ${[[330, 196], [372, 204], [90, 206]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="13" ry="9" fill="#fff"/><circle cx="12" cy="-4" r="5" fill="#2b2b36"/><path d="M-6 7v7M5 7v7" stroke="#2b2b36" stroke-width="3"/></g>`).join('')}
    <path d="M0 216q400-14 800 0v24H0z" fill="#14733f"/>` }
};
const escena = (n, lado = 'xMid') => { const e = ESCENAS[n]; return `<svg class="escena" viewBox="0 0 800 230" preserveAspectRatio="${lado}YMax slice" aria-hidden="true"><defs><linearGradient id="c-${n}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${e.cielo[0]}"/><stop offset="1" stop-color="${e.cielo[1]}"/></linearGradient></defs><rect width="800" height="240" fill="url(#c-${n})"/>${e.dib()}</svg>`; };
