// Va en app.js, antes de "Pide a Suso". Agrega también 'juegos' a la lista de secciones del menú.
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

