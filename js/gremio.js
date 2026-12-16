/* Aventura "El Gremio de Ladrones". Se compra una vez con oro y trae cinco jefes bandidos,
 * uno de cada reino. Ya provocamos a las cinco naciones y venimos a cobrar nuestra parte,
 * pero el Maestro no nos cree: hay que subir el ranking del Gremio, del puesto 5 al 1.
 * Cada jefe vencido por primera vez entrega su carta de Botín (no sale en sobres).
 * Todo es puro: recibe un perfil y devuelve uno nuevo. */
(function (raiz) {
  'use strict';
  const esNode = typeof module !== 'undefined' && module.exports;
  const Datos = esNode ? require('./cartas.js') : raiz.Datos;

  const PRECIO = Object.freeze({ oro: 2500 });
  const PREMIO = Object.freeze({ oro: 250, gemas: 5 });
  const PREMIO_REPETIR = Object.freeze({ oro: 20, gemas: 0 });

  // culpa = el reino vecino al que se le echa la culpa de la provocación
  const JEFES = Object.freeze([
    { carta: 'g1', reino: 'arcano', aliado: 'fuego', culpa: 'bosque', vida: 28, titulo: 'Puesto 5 del Gremio',
      historia: 'Vesna, la de las mil caras, no cree que hayas roto el sello de la biblioteca de Nyx.' },
    { carta: 'g2', reino: 'bosque', aliado: 'hielo', culpa: 'arcano', vida: 30, titulo: 'Puesto 4 del Gremio',
      historia: 'Zarza duda de que hayas quemado los robles sagrados de Sylvara.' },
    { carta: 'g3', reino: 'corona', aliado: 'arcano', culpa: 'fuego', vida: 32, titulo: 'Puesto 3 del Gremio',
      historia: 'Garrick, el desertor, quiere pruebas de las flechas de fuego en los graneros del Rey.' },
    { carta: 'g4', reino: 'fuego', aliado: 'bosque', culpa: 'hielo', vida: 34, titulo: 'Puesto 2 del Gremio',
      historia: 'Brasa se ríe de que vos hayas cubierto de escarcha la llama de Ignis.' },
    { carta: 'g5', reino: 'hielo', aliado: 'fuego', culpa: 'corona', vida: 36, titulo: 'Maestro del Gremio',
      historia: 'Kael Mano Helada, el Maestro, guarda tu parte de la recompensa. Ganale y cobrá.' },
  ]);

  const jefe = (i) => JEFES[i] || null;
  const cartaJefe = (i) => (jefe(i) ? Datos.porId[jefe(i).carta] : null);
  const cartasDe = (reino, rareza) => Datos.CARTAS.filter((c) => c.reino === reino && c.rareza === rareza).map((c) => c.id);
  const copias = (ids, n) => ids.flatMap((id) => Array(n).fill(id));

  /** Mazo de 24 del jefe: su reino completo (con la mítica) y su carta de botín en lugar de la legendaria. */
  function mazoRival(i) {
    const j = jefe(i);
    if (!j) throw new Error(`No existe el jefe ${i} del Gremio`);
    const r = j.reino;
    const a = j.aliado;
    return [
      copias(cartasDe(r, 'comun'), 2), copias(cartasDe(r, 'rara'), 2), cartasDe(r, 'epica'), cartasDe(r, 'mitica'), [j.carta],
      cartasDe(a, 'comun'), copias(cartasDe(a, 'rara'), 2), cartasDe(a, 'epica'),
    ].flat();
  }

  // ---- Progreso: perfil.gremio = { comprado: true, vencidos: n } ---------------------------
  const estado = (perfil) => perfil.gremio || {};
  const comprado = (perfil) => estado(perfil).comprado === true;
  const vencidos = (perfil) => Math.max(0, Math.min(JEFES.length, estado(perfil).vencidos || 0));
  const completo = (perfil) => vencidos(perfil) >= JEFES.length;
  const abierto = (perfil, i) => comprado(perfil) && i >= 0 && i < JEFES.length && i <= vencidos(perfil);

  function comprar(perfil) {
    if (comprado(perfil)) return { ok: false, perfil, error: 'Ya tenés la aventura del Gremio.' };
    if ((perfil.oro || 0) < PRECIO.oro) return { ok: false, perfil, error: `Necesitás ${PRECIO.oro} de oro.` };
    return { ok: true, perfil: { ...perfil, oro: perfil.oro - PRECIO.oro, gremio: { comprado: true, vencidos: 0 } } };
  }

  /** Datos del rival para empezar el combate contra un jefe. */
  function rival(i) {
    const j = jefe(i);
    const c = cartaJefe(i);
    return { nombre: c.nombre, reinos: [j.reino, j.aliado], mazo: mazoRival(i), retrato: c.id, vida: j.vida, gremio: { jefe: i } };
  }

  /** Anota el resultado. La primera victoria da oro, gemas y la carta de botín del jefe. */
  function registrarCombate(perfil, i, gano) {
    const antes = vencidos(perfil);
    const primeraVez = gano && i === antes;
    const base = !gano ? { oro: 0, gemas: 0 } : (primeraVez ? PREMIO : PREMIO_REPETIR);
    const carta = primeraVez ? jefe(i).carta : null;
    const coleccion = carta ? { ...perfil.coleccion, [carta]: Math.max(1, perfil.coleccion[carta] || 0) } : perfil.coleccion;
    const nuevos = primeraVez ? antes + 1 : antes;
    return {
      perfil: { ...perfil, coleccion, gremio: { ...estado(perfil), vencidos: nuevos }, oro: perfil.oro + base.oro, gemas: perfil.gemas + base.gemas },
      premio: { oro: base.oro, gemas: base.gemas, carta, primeraVez, completo: primeraVez && nuevos === JEFES.length },
    };
  }

  const Gremio = Object.freeze({
    PRECIO, PREMIO, PREMIO_REPETIR, JEFES, jefe, cartaJefe, mazoRival, comprado, vencidos, completo, abierto, comprar, rival, registrarCombate,
  });
  if (esNode) module.exports = Gremio;
  else raiz.Gremio = Gremio;
})(this);
