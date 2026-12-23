/* ============================================================
   LAS OBRAS. Edita aquí las reseñas y los videos.

   video:    lo que se puede ver gratis en el sitio.
             id = lo que va después de "v=" en el enlace de YouTube
             entera: true si es la obra completa
   miembros: id de un video que YouTube solo muestra a miembros
             del canal. Si lo vuelven público, pásalo a "video".
   funciones: true  muestra "Ver fechas"
   cotizar: 'Suso el Paspi' | 'Dany Hoyos' | 'Suso y Dany'
   Revisado en YouTube el 22 de diciembre de 2026.
   ============================================================ */
window.OBRAS = [
  { id: 'puro-teatro', titulo: 'Puro Teatro', dato: '2026 y 2027 · Con Suso', funciones: true,
    video: { id: 'e24l0hJ_D_c', dura: '14 min', entera: false },
    afiche: { fondo: '#a50e14', letra: '#ffc62b', foto: 'img/suso-galan.webp' },
    resena: 'Suso, un micrófono y los temas del momento. Son monólogos escritos por él para una sola noche: la función no se repite. El que fue, fue; al que no, le toca que se la cuenten.' },
  { id: 'club-vulnerables', titulo: 'El Club de los Vulnerables', dato: '2025 · Con Suso y Dany', cotizar: 'Suso y Dany',
    video: { id: 'HlKyP3Ld0GQ', dura: '15 min', entera: false },
    afiche: { fondo: '#1f4f82', letra: '#ffffff', foto: 'img/suso-galan.webp' },
    resena: 'Empieza Suso y termina Dany. En la mitad, el actor se quita el maquillaje frente al público y cuenta su propia historia, con la ansiedad y la depresión incluidas. Un show que hace reír primero y después acompaña.' },
  { id: 'suso-a-la-carta', titulo: 'Suso a la Carta', dato: '2023 · Con Suso', video: { id: 'XlGVGCeCBZ0', dura: '2 h 5 min', entera: true },
    afiche: { fondo: '#ffc62b', letra: '#d3141c', foto: 'img/suso-carta.webp' },
    resena: 'Aquí la carta no es la del restaurante: es la que Suso le escribe al papá que no estuvo y a los compañeros que se la montaban en el colegio. Habla de salud mental sin ponerse solemne, y en medio de la risa se asoma más de un nudo en la garganta.' },
  { id: 'por-amor-al-humor', titulo: 'Por Amor al Humor', dato: 'En gira desde 2018 · Con Suso', miembros: 'AI8wnPOsj-g',
    resena: 'El galán da cátedra. Suso explica el amor desde los dioses griegos hasta el celular y repasa todo lo que queremos sin confesarlo: la mamá, la plata y, sobre todo, el chisme.' },
  { id: 'esto-se-compone', titulo: 'Esto se Compone', dato: 'Con Suso', miembros: 'nFLBlt1u3B0',
    resena: 'Grados, despedidas de soltero y matrimonios: la vida colombiana contada de fiesta en fiesta, con torta, bombas y serpentinas en el escenario. El público es otro invitado, y al final queda una invitación a seguir creyendo en el amor.' },
  { id: 'tirando-caja-2', titulo: 'Tirando Caja 2', dato: '2011 · Encajando en el mundo · Con Suso', miembros: 'q52JW_slrmI',
    resena: 'Suso entra a la adolescencia y descubre que hay que encajar: bailar, viajar, dar el primer beso. Con sus miedos y sus conquistas defiende al que es distinto, y de paso enseña a besar.' },
  { id: 'tirando-caja-1', titulo: 'Tirando Caja 1', dato: '2009 · Recargada por sus 10 años · Con Suso',
    video: { id: 'Idi3vpfu8lQ', dura: '2 h 8 min', entera: true },
    afiche: { fondo: '#ecebe8', letra: '#d3141c', foto: 'img/suso-cajon.webp' },
    resena: 'La primera, donde empezó todo en el teatro. Suso cuenta su vida completa: el estudio, los trabajos, los amores y la familia. Hay humor, baile, música y un público que termina metido en la historia.' }
];

/* Otros videos largos que también van en "Teatro gratis en tu casa" */
window.OTROS_VIDEOS = [
  { id: 'maraton', titulo: 'Maratón de monólogos', video: { id: 'ws4BATnJEtM', dura: '6 h 40 min', entera: true },
    afiche: { fondo: '#d3141c', letra: '#ffc62b', foto: 'img/suso-carta.webp' } }
];
