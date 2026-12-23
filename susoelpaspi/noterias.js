/* ============================================================
   NO TE RÍAS. Los clips están en chistes.js.
   La cámara se analiza en el mismo aparato (carpeta sonrisa/):
   el video de quien juega no se graba ni sale de ahí.
   ============================================================ */
{
const RONDAS = 5, TOPE = 45;       // clips por partida, segundos máximos por clip
const RISA = .42, AGUANTE = 350;   // qué tanta sonrisa pierde, y por cuántos milisegundos
const $ = id => document.getElementById(id);
const caja = $('rJuego'), marco = $('rVideo'), camara = $('rCamara');
let estado = 'quieto', conCamara = false, ronda = 0, clips = [], aguantado = 0, clip = null, turno = 0;
const mezcla = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const espera = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Los clips: cada uno avisa cuándo suena y cuándo acaba ---------- */
let apiYT, yt;
const cargaYT = () => apiYT ||= new Promise((ok, mal) => {
  if (window.YT?.Player) return ok();
  const antes = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { antes?.(); ok(); };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { apiYT = null; mal(new Error('youtube')); }; document.head.append(s);
  setTimeout(() => mal(new Error('youtube')), 9000);
});
async function ponYT(id, avisa) {
  await cargaYT();
  if (yt) { yt.avisa = avisa; yt.p.loadVideoById(id); return { quita() { yt?.p.pauseVideo?.(); } }; }
  marco.innerHTML = '<div></div>';
  await new Promise((ok, mal) => {
    const yo = yt = { avisa, p: null }; setTimeout(() => mal(new Error('youtube')), 12000);
    yt.p = new YT.Player(marco.firstChild, { videoId: id, width: '100%', height: '100%', playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
      events: { onReady: e => { e.target.playVideo(); ok(); }, onStateChange: e => yo.avisa(e.data === 1 ? 'suena' : e.data === 0 ? 'fin' : 'calla'), onError: () => yo.avisa('falla') } });
  });
  return { quita() { yt?.p.pauseVideo?.(); } };
}
const botaYT = () => { try { yt?.p.destroy(); } catch {} yt = null; };
function ponArchivo(url, avisa) {
  botaYT(); const v = document.createElement('video'); v.src = url; v.playsInline = true; v.controls = true;
  v.onplaying = () => avisa('suena'); v.onpause = v.onwaiting = () => avisa('calla'); v.onended = () => avisa('fin'); v.onerror = () => avisa('falla');
  marco.replaceChildren(v); v.play().catch(() => {}); return { quita() { v.pause(); } };
}
// Instagram no avisa nada: el reloj arranca cuando la persona toca el reel.
function ponInstagram(id, avisa) {
  botaYT(); const f = document.createElement('iframe'); f.src = `https://www.instagram.com/reel/${encodeURIComponent(id)}/embed/`; f.title = 'Reel de Suso el Paspi'; f.allow = 'autoplay; encrypted-media; fullscreen'; f.setAttribute('scrolling', 'no');
  marco.replaceChildren(f); dice('Dale play al reel'); const toca = setInterval(() => { if (document.activeElement === f) { clearInterval(toca); avisa('suena'); } }, 150);
  return { quita() { clearInterval(toca); f.remove(); } };
}
const pon = (c, avisa) => c.instagram ? ponInstagram(c.instagram, avisa) : c.video ? ponArchivo(c.video, avisa) : ponYT(c.youtube, avisa);

/* ---------- La cámara ---------- */
let ojo, flujo, base = 0, desde = 0, sinCara = 0, medida = 0, mirando = false;
async function prendeCamara() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('camara');
  flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } }, audio: false });
  camara.srcObject = flujo; await camara.play(); caja.classList.add('concamara');
  if (!ojo) {
    const { FaceLandmarker } = await import(new URL('sonrisa/vision_bundle.mjs', document.baseURI).href);
    const ruta = n => new URL('sonrisa/' + n, document.baseURI).href;
    ojo = await FaceLandmarker.createFromOptions({ wasmLoaderPath: ruta('vision_wasm_internal.js'), wasmBinaryPath: ruta('vision_wasm_internal.wasm') },
      { baseOptions: { modelAssetPath: ruta('cara.task') }, runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true });
  }
}
function apagaCamara() { mirando = false; flujo?.getTracks().forEach(t => t.stop()); flujo = null; camara.srcObject = null; caja.classList.remove('concamara'); }
function sonrisa() { // 0 serio, 1 carcajada; null si no hay cara
  if (camara.readyState < 2) return null;
  const c = ojo.detectForVideo(camara, performance.now()).faceBlendshapes?.[0]?.categories; if (!c) return null;
  const v = n => c.find(z => z.categoryName === n)?.score || 0; return (v('mouthSmileLeft') + v('mouthSmileRight')) / 2;
}
async function calibra(mio) { // la cara seria de cada quien es distinta
  dice('Ponte serio'); const m = []; const fin = performance.now() + 6000;
  while (m.length < 12 && performance.now() < fin && mio === turno) { const s = sonrisa(); if (s !== null) m.push(s); await espera(90); }
  if (mio !== turno) return; if (m.length < 5) throw new Error('cara');
  m.sort((a, b) => a - b); base = Math.min(.35, m[m.length >> 1]); medida = 0;
}
async function mira(mio) {
  mirando = true; desde = sinCara = 0;
  while (mirando && mio === turno) {
    const s = sonrisa(), t = performance.now();
    if (s === null) { sinCara ||= t; desde = 0; if (t - sinCara > 1500) dice('No te escondas'); }
    else {
      if (sinCara && t - sinCara > 1500) dice('Aguanta'); sinCara = 0;
      medida = medida * .5 + Math.max(0, (s - base) / (1 - base)) * .5; $('rNivel').style.transform = `scaleY(${Math.min(1, medida / RISA).toFixed(3)})`; $('rNivel').parentNode.classList.toggle('casi', medida > RISA * .6);
      if (medida >= RISA && clip?.sonando) { desde ||= t; if (t - desde > AGUANTE) return seRio(); } else desde = 0;
    }
    await espera(70);
  }
}

/* ---------- La partida ---------- */
const dice = t => { $('rDice').textContent = t; };
function carta(t, p, botones) { $('rTitulo').textContent = t; $('rTexto').textContent = p; $('rCon').textContent = botones[0]; $('rSin').textContent = botones[1]; $('rTarjeta').hidden = false; }
function pintaRondas() { $('rRondas').innerHTML = Array.from({ length: RONDAS }, (_, i) => `<i class="${i < ronda ? 'ya' : i === ronda && estado === 'jugando' ? 'va' : ''}"></i>`).join(''); $('rRondas').setAttribute('aria-label', `${ronda} de ${RONDAS} clips aguantados`); }
function suelta() { clip?.control?.quita(); clearInterval(clip?.reloj); clip = null; }

async function empieza(camaraSi) {
  const mio = ++turno, sigue = estado === 'pausa'; estado = 'preparando'; conCamara = camaraSi; $('rTarjeta').hidden = true; $('rRetar').hidden = true;
  if (!sigue) { const todos = mezcla(window.CHISTES || []); clips = todos.slice(0, RONDAS); clips.repuesto = todos.slice(RONDAS); ronda = 0; aguantado = 0; }
  pintaRondas(); caja.classList.add('activo'); $('rRio').textContent = camaraSi ? 'Me reí' : 'Se rió';
  caja.scrollIntoView({ block: innerWidth < 701 ? 'end' : 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  if (camaraSi) {
    dice('Preparando la cámara');
    try { await prendeCamara(); if (mio !== turno) return; await calibra(mio); if (mio !== turno) return; }
    catch (e) {
      if (mio !== turno) return; apagaCamara(); estado = sigue ? 'pausa' : 'quieto'; caja.classList.remove('activo'); dice('');
      return carta(e.message === 'cara' ? 'No te vimos la cara' : 'Sin cámara también se puede', e.message === 'cara' ? 'Busca más luz y ponte de frente, o juega con un juez.' : 'No se pudo prender la cámara. Dale el celular a alguien que te vigile la cara.', ['Probar la cámara', 'Jugar con juez']);
    }
    mira(mio);
  }
  estado = 'jugando'; $('rRio').disabled = false; juega(mio);
}
async function juega(mio) {
  if (mio !== turno) return; pintaRondas(); const c = clips[ronda]; if (!c) return termina(true);
  const este = clip = { sonando: false, visto: 0 }; dice('Aguanta');
  const avisa = q => {
    if (clip !== este || mio !== turno) return;
    if (q === 'suena') { este.sonando = true; dice('Aguanta'); } if (q === 'calla') este.sonando = false;
    if (q === 'fin') pasa(mio); if (q === 'falla') cambia(mio);
  };
  let antes = performance.now(), quieto = 0;
  este.reloj = setInterval(() => {
    const t = performance.now(), d = (t - antes) / 1000; antes = t;
    if (este.sonando) { este.visto += d; aguantado += d; quieto = 0; if (este.visto >= (c.dura || TOPE)) pasa(mio); }
    else if ((quieto += d) > 7 && !c.instagram && !este.visto) { quieto = 0; dice('Dale play al video'); }
  }, 200);
  try { const control = await pon(c, avisa); if (clip === este) este.control = control; else control.quita(); } catch { avisa('falla'); }
}
function cambia(mio) { suelta(); const otro = clips.repuesto.shift(); if (!otro) return sinClips(); clips[ronda] = otro; juega(mio); }
function sinClips() { turno++; estado = 'quieto'; apagaCamara(); botaYT(); caja.classList.remove('activo'); marco.replaceChildren(); dice(''); carta('No cargaron los videos', 'Revisa la conexión e intenta de nuevo.', ['Jugar con cámara', 'Jugar con juez']); }
async function pasa(mio) {
  suelta(); ronda++; pintaRondas(); if (ronda >= clips.length) return termina(true);
  dice(['¿Serio? Va otro', 'Qué cara de palo', 'Este sí es bravo', 'El último'][Math.min(3, ronda - 1)]); await espera(1400); if (mio === turno && estado === 'jugando') juega(mio);
}
function seRio() { if (estado === 'jugando' && clip) termina(false); }
const TITULOS = ['Risa fácil', 'Aguantó uno', 'Va cogiendo cara de palo', 'Jurado de concurso', 'Casi de piedra', 'Cara de notario'];
function termina(gano) {
  turno++; suelta(); estado = 'final'; apagaCamara(); botaYT(); marco.replaceChildren(); caja.classList.remove('activo'); $('rRio').disabled = true; dice(gano ? 'Ni una sonrisa' : '¡Te reíste!'); pintaRondas();
  const s = Math.round(aguantado), titulo = TITULOS[Math.min(5, ronda)], cuantos = `${ronda} ${ronda === 1 ? 'clip' : 'clips'}`;
  $('rRetar').hidden = false; $('rRetar').href = 'https://wa.me/?text=' + encodeURIComponent((gano ? `Le aguanté ${RONDAS} clips a Suso sin reírme.` : ronda ? `Le aguanté ${cuantos} a Suso y en el siguiente me reí.` : `Suso me hizo reír en el primer clip.`) + ` Quedé de «${titulo}». A ver tú: https://www.susoelpaspi.com.co/#noterias`);
  carta(titulo, gano ? `Cinco clips, ${s} segundos y ni una sonrisa. Suso está preocupado por ti.` : (ronda ? `Aguantaste ${cuantos}, ${s} segundos en total.` : `No pasaste del primer clip: ${s} ${s === 1 ? 'segundo' : 'segundos'}.`) + ' Imagínate un show completo.', ['Otra vez con cámara', 'Otra vez con juez']);
}
function pausa() {
  if (estado !== 'jugando' && estado !== 'preparando') return;
  turno++; suelta(); botaYT(); marco.replaceChildren(); apagaCamara(); estado = estado === 'jugando' ? 'pausa' : 'quieto'; caja.classList.remove('activo'); $('rRio').disabled = true; dice('');
  $('rRetar').hidden = true; carta('Quedó en pausa', 'El clip vuelve a empezar cuando sigas.', ['Seguir con cámara', 'Seguir con juez']);
}
$('rCon').addEventListener('click', () => empieza(true)); $('rSin').addEventListener('click', () => empieza(false));
$('rRio').addEventListener('click', seRio);
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
new IntersectionObserver(([e]) => { if (!e.isIntersecting) pausa(); }, { threshold: .1 }).observe(caja);
pintaRondas();
}
