/* Cinemática de la historia del Gremio de Ladrones, dentro del juego.
 * Dos partes: el comienzo (al comprar la aventura) y el final (al vencer a Kael, que escapa).
 * Cada cuadro es un fondo con movimiento lento, una figura y un texto que se escribe solo.
 * Avanza sola; tocar adelanta, "Saltar" termina.
 * Las imágenes propias van en arte/gremio/<nombre>.webp y se anotan en IMAGENES;
 * mientras falten, se usan los fondos de los reinos y el ícono de cada bandido. */
(function (raiz) {
  'use strict';
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reducido = !!(raiz.matchMedia && raiz.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const LETRA_MS = 28;
  const LECTURA_MS = 1700;   // tiempo extra para leer cuando el texto ya terminó de escribirse
  const SALIDA_MS = 450;

  // Ilustraciones propias del Gremio ya disponibles (sin extensión). Se llenan cuando llegan las de Vibes.
  const IMAGENES = new Set(['taberna', 'trono-vacio', 'sombras']);
  const imagen = (nombre, respaldo) => (IMAGENES.has(nombre) ? `arte/gremio/${nombre}.webp` : respaldo);
  const fondoReino = (reino, n) => `arte/fondos/${reino}-${n}.webp`;

  /** Figura de un bandido: su ilustración si existe; si no, su ícono grande. */
  function figura(i, extra) {
    const G = raiz.Gremio;
    const c = G.cartaJefe(i);
    const url = raiz.Render && raiz.Render.urlArte(c.id);
    return { url, icono: c.icono, nombre: c.nombre, ...extra };
  }

  // ---- Guion ---------------------------------------------------------------------------------
  // quien: 'narrador' | 'heroe' | nombre del que habla. efecto: 'fuego' | 'hielo' | 'sombra' | 'huida' | 'ranking' | 'titulo'
  function comienzo() {
    return [
      { fondo: imagen('taberna', fondoReino('arcano', 2)), quien: 'narrador', ms: 600,
        texto: 'Una taberna sin nombre, debajo de la Torre de las Estrellas.' },
      { fondo: imagen('mision-bosque', fondoReino('bosque', 1)), efecto: 'fuego', quien: 'narrador', rapido: true,
        texto: 'Los robles sagrados de Sylvara, en llamas.' },
      { fondo: imagen('mision-arcano', fondoReino('arcano', 1)), efecto: 'sombra', quien: 'narrador', rapido: true,
        texto: 'El sello de la biblioteca de Nyx, roto.' },
      { fondo: imagen('mision-corona', fondoReino('corona', 1)), efecto: 'fuego', quien: 'narrador', rapido: true,
        texto: 'Flechas de fuego en los graneros del Rey.' },
      { fondo: imagen('mision-fuego', fondoReino('fuego', 1)), efecto: 'hielo', quien: 'narrador', rapido: true,
        texto: 'Escarcha sobre la llama sagrada de Ignis.' },
      { fondo: imagen('mision-hielo', fondoReino('hielo', 1)), efecto: 'sombra', quien: 'narrador', rapido: true,
        texto: 'El Corazón del Glaciar, robado.' },
      { fondo: imagen('taberna', fondoReino('arcano', 2)), quien: 'heroe',
        texto: 'Todo eso lo hice yo. Vengo a cobrar mi parte.' },
      { fondo: imagen('trono-vacio', fondoReino('hielo', 3)), efecto: 'sombra', quien: '???', figura: figura(4, { silueta: true }),
        texto: '¿Este? ¿Este hizo todo eso? Que demuestre lo que vale.' },
      { fondo: imagen('taberna', fondoReino('arcano', 2)), efecto: 'ranking', quien: 'narrador',
        texto: 'Cinco bandidos. Cinco puestos. Para cobrar, tenés que vencerlos a todos.' },
      { fondo: imagen('trono-vacio', fondoReino('hielo', 3)), efecto: 'titulo', titulo: 'El Gremio de Ladrones', quien: '',
        texto: 'Subí el ranking. Cobrá tu parte.' },
    ];
  }

  function final() {
    const kael = 'Kael Mano Helada';
    return [
      { fondo: imagen('trono-vacio', fondoReino('hielo', 3)), efecto: 'hielo', quien: kael, figura: figura(4),
        texto: 'Imposible… Está bien, bandido. Lo hiciste. Tu parte es tuya.' },
      { fondo: imagen('trono-vacio', fondoReino('hielo', 3)), quien: 'heroe', figura: figura(4, { lejos: true }),
        texto: 'Ahora decime la verdad. ¿Quién quería a los cinco reinos en guerra?' },
      { fondo: imagen('trono-vacio', fondoReino('hielo', 3)), efecto: 'sombra', quien: kael, figura: figura(4),
        texto: 'Esto ni siquiera fue idea del Gremio. Alguien nos pagó para colgar esta misión en el muro de misiones… y para pagarle a quien la cumpliera.' },
      { fondo: imagen('trono-vacio', fondoReino('hielo', 3)), quien: kael, figura: figura(4),
        texto: 'Antes que vos, unos pobres incautos la tomaron y fracasaron. Vos fuiste el primero en cumplirla. Lo demás ya no es asunto nuestro.' },
      { fondo: imagen('trono-vacio', fondoReino('hielo', 3)), efecto: 'huida', quien: kael, figura: figura(4),
        texto: '¿Quién nos pagó? Eso se lo lleva el hielo. Nos volveremos a ver, bandido.' },
      { fondo: imagen('trono-vacio', fondoReino('hielo', 4)), efecto: 'hielo', quien: 'narrador',
        texto: 'Cuando la escarcha se disipa, el trono está vacío.' },
      { fondo: imagen('sombras', fondoReino('arcano', 4)), efecto: 'titulo', titulo: 'Continuará…', quien: 'narrador',
        texto: 'Alguien movió los hilos de esta guerra… y sigue en las sombras.' },
    ];
  }

  // ---- Armado de cada cuadro -------------------------------------------------------------------
  const copos = (n) => Array.from({ length: n }, (_, k) =>
    `<i style="--x:${(k * 37) % 100}%;--d:${(k % 7) * 0.14}s;--t:${1.6 + (k % 5) * 0.3}s"></i>`).join('');

  function htmlFigura(f) {
    if (!f) return '';
    const cuerpo = f.url ? `<img src="${f.url}" alt="" draggable="false">` : `<span>${f.icono}</span>`;
    return `<div class="cgh-figura ${f.silueta ? 'silueta' : ''} ${f.lejos ? 'lejos' : ''}">${cuerpo}</div>`;
  }

  function htmlRanking() {
    const G = raiz.Gremio;
    return `<div class="cgh-ranking">${G.JEFES.map((j, i) => {
      const f = figura(i);
      const cara = f.url ? `<img src="${f.url}" alt="">` : `<b>${f.icono}</b>`;
      return `<div class="cgh-puesto" style="--i:${i}">${cara}<small>#${G.JEFES.length - i}</small><em>${esc(f.nombre.split(',')[0])}</em></div>`;
    }).join('')}</div>`;
  }

  function htmlCuadro(c, jugador) {
    const quien = c.quien === 'heroe' ? (jugador || 'Vos') : c.quien === 'narrador' ? '' : c.quien;
    return `<div class="cgh-fondo" style="background-image:url('${c.fondo}')"></div>
      <div class="cgh-tinte"></div>
      ${c.efecto === 'hielo' || c.efecto === 'huida' ? `<div class="cgh-copos">${copos(26)}</div>` : ''}
      ${c.efecto === 'fuego' ? `<div class="cgh-brasas">${copos(22)}</div>` : ''}
      ${htmlFigura(c.figura)}
      ${c.efecto === 'huida' ? '<div class="cgh-nube"></div>' : ''}
      ${c.efecto === 'ranking' ? htmlRanking() : ''}
      ${c.titulo ? `<div class="cgh-titulo">${esc(c.titulo)}</div>` : ''}
      <div class="cgh-texto ${c.quien === 'narrador' ? 'narra' : ''}">
        ${quien ? `<b>${esc(quien)}</b>` : ''}<p></p></div>`;
  }

  /** Reproduce una lista de cuadros. Resuelve cuando termina o cuando el jugador salta. */
  function reproducir(cuadros, jugador) {
    return new Promise((terminar) => {
      const capa = document.createElement('div');
      capa.className = 'cine-historia';
      capa.innerHTML = `<div class="cine-franja arriba"></div><div class="cine-franja abajo"></div>
        <div class="cgh-escenario"></div><button class="es-saltar" type="button">Saltar ⏭</button>`;
      document.body.appendChild(capa);
      const escenario = capa.querySelector('.cgh-escenario');
      let fin = false;
      let adelantar = null;

      function cerrar() {
        if (fin) return;
        fin = true;
        capa.classList.add('saliendo');
        setTimeout(() => { capa.remove(); terminar(); }, SALIDA_MS);
      }
      capa.addEventListener('click', (e) => {
        if (e.target.closest('.es-saltar')) cerrar();
        else if (adelantar) adelantar();
      });

      async function escribir(p, texto) {
        let n = 0;
        let listo = false;
        adelantar = () => { listo = true; };
        while (n < texto.length && !listo && !fin) {
          n += 1;
          p.textContent = texto.slice(0, n);
          await espera(LETRA_MS);
        }
        p.textContent = texto;
      }

      async function pausa(ms) {
        let corte = null;
        const tocado = new Promise((r) => { corte = r; });
        adelantar = corte;
        await Promise.race([espera(ms), tocado]);
      }

      (async () => {
        for (const c of cuadros) {
          if (fin) return;
          const cuadro = document.createElement('div');
          cuadro.className = `cgh-cuadro ${c.efecto ? `ef-${c.efecto}` : ''} ${c.rapido ? 'rapido' : ''}`;
          cuadro.innerHTML = htmlCuadro(c, jugador);
          escenario.appendChild(cuadro);
          const viejo = escenario.children.length > 1 ? escenario.firstElementChild : null;
          if (viejo) { viejo.classList.add('sale'); setTimeout(() => viejo.remove(), 900); }
          if (raiz.Sonido) raiz.Sonido.efecto(c.efecto === 'huida' || c.efecto === 'hielo' ? 'congelar' : 'voltear');
          await espera(reducido ? 100 : (c.ms || 350));
          await escribir(cuadro.querySelector('.cgh-texto p'), c.texto);
          await pausa(c.rapido ? 900 : LECTURA_MS + (c.efecto === 'huida' ? 1600 : 0) + (c.efecto === 'ranking' ? 1800 : 0));
        }
        cerrar();
      })();
    });
  }

  raiz.CineGremio = Object.freeze({
    IMAGENES,
    comienzo: (jugador) => reproducir(comienzo(), jugador),
    final: (jugador) => reproducir(final(), jugador),
  });
})(this);
