/* Registro de combate: las últimas jugadas de la partida contadas en una línea cada una.
 * ui.js lo alimenta con el estado de antes y los eventos de cada acción; render.js lo dibuja. */
(function (raiz) {
  'use strict';
  const MAXIMO = 6;
  const HUMANO = 0;
  let lineas = Object.freeze([]);

  const ICONO = Object.freeze({ ataque: '⚔️', jugar: '🃏', fusion: '⚗️', robo: '📜', muerte: '☠️', heroe: '💥' });

  function nombreDe(estado, ref) {
    if (!ref || ref.heroe || !raiz.Motor) return null;
    const u = raiz.Motor.unidadPorRef(estado, ref);
    return u ? u.nombre : null;
  }

  // Daño total que recibió un objetivo dentro de los eventos de una acción.
  function danoA(eventos, ref) {
    return eventos.filter((e) => e.tipo === 'dano' && e.ref && raiz.Motor.mismoRef(e.ref, ref)).reduce((t, e) => t + e.n, 0);
  }

  function lineaAtaque(antes, eventos, ev) {
    const propio = ev.ref.jIdx === HUMANO;
    const quien = nombreDe(antes, ev.ref) || 'Una carta';
    const dano = danoA(eventos, ev.objetivo);
    const golpe = dano > 0 ? `y hace ${dano} de daño` : 'pero no hace daño';
    const contra = ev.objetivo.heroe ? (propio ? ' al héroe rival' : ' a tu héroe') : '';
    const texto = propio ? `Tu ${quien} ataca${contra} ${golpe}` : `${quien} (rival) ataca${contra} ${golpe}`;
    return { icono: ev.objetivo.heroe ? ICONO.heroe : ICONO.ataque, texto, lado: propio ? 'propio' : 'rival' };
  }

  function lineasDe(antes, eventos) {
    const nuevas = [];
    const robos = eventos.filter((e) => e.tipo === 'robo' && e.jIdx === HUMANO).length;
    eventos.forEach((ev) => {
      const propio = ev.jIdx === HUMANO;
      if (ev.tipo === 'ataque') nuevas.push(lineaAtaque(antes, eventos, ev));
      else if (ev.tipo === 'jugar') nuevas.push({ icono: ICONO.jugar, texto: propio ? `Jugaste ${ev.carta.nombre}` : `El rival jugó ${ev.carta.nombre}`, lado: propio ? 'propio' : 'rival' });
      else if (ev.tipo === 'fusion') nuevas.push({ icono: ICONO.fusion, texto: propio ? `Fusionaste: ${ev.resultado.nombre}` : `El rival fusionó: ${ev.resultado.nombre}`, lado: propio ? 'propio' : 'rival' });
      else if (ev.tipo === 'muerte') {
        const nombre = nombreDe(antes, ev.ref);
        if (nombre) nuevas.push({ icono: ICONO.muerte, texto: `${nombre} cayó`, lado: ev.ref.jIdx === HUMANO ? 'propio' : 'rival' });
      }
    });
    if (robos) nuevas.push({ icono: ICONO.robo, texto: robos === 1 ? 'Robaste 1 carta' : `Robaste ${robos} cartas`, lado: 'propio' });
    return nuevas;
  }

  /** Suma al registro lo que pasó en una acción (estado de antes de aplicarla + sus eventos). */
  function anotar(antes, eventos) {
    if (!antes || !Array.isArray(eventos)) return;
    const nuevas = lineasDe(antes, eventos);
    if (nuevas.length) lineas = Object.freeze([...lineas, ...nuevas].slice(-MAXIMO));
  }

  function reiniciar() { lineas = Object.freeze([]); }

  const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function html() {
    const filas = lineas.length
      ? lineas.slice().reverse().map((l) => `<li class="rg-${l.lado}"><i>${l.icono}</i><span>${escapar(l.texto)}</span></li>`).join('')
      : '<li class="rg-vacio"><span>Todavía no pasó nada.</span></li>';
    return `<aside class="registro-combate" aria-label="Registro de combate"><b class="rg-titulo">Registro de combate</b><ul>${filas}</ul></aside>`;
  }

  raiz.Registro = Object.freeze({ anotar, reiniciar, html, lineasDe });
})(typeof window !== 'undefined' ? window : globalThis);
