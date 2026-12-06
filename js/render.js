/* Genera el HTML de cada pantalla, carta, ficha y héroe. Solo lectura de datos. */
(function (raiz) {
  'use strict';
  const D = raiz.Datos;
  const M = raiz.Motor;

  function estiloReino(id) {
    const r = D.REINOS[id];
    return `--c1:${r.c1};--c2:${r.c2};--c3:${r.c3}`;
  }

  // Las fusiones mezclan los colores de sus dos reinos.
  function estiloCarta(c) {
    if (!c.reino2) return estiloReino(c.reino);
    const a = D.REINOS[c.reino];
    const b = D.REINOS[c.reino2];
    return `--c1:${a.c1};--c2:${b.c2};--c3:${a.c3}`;
  }

  // Abanico de la mano: grados de giro y caída (em) por carta según su distancia al centro.
  const GIRO_ABANICO = 4.5;
  const ARCO_ABANICO = 0.35;

  // Desfase de animación estable por carta, para que no respiren todas a la vez.
  const retraso = (texto) => ([...String(texto)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 37) / 10;

  // Ilustraciones reales disponibles (lista generada por tools/procesar_arte.py).
  // Los archivos usan "-" en lugar de "+" (x_bosque+hielo -> x_bosque-hielo) para URLs seguras.
  const ARTE = new Set(raiz.ARTE_DISPONIBLE || []);
  const archivoArte = (id) => String(id).replace(/\+/g, '-');
  const tieneArte = (id) => ARTE.has(archivoArte(id));
  // En modo liviano (celular) las cartas usan miniaturas: 4 veces menos píxeles en memoria.
  const carpetaArte = () => (document.documentElement.classList.contains('liviano') ? 'arte/mini' : 'arte');
  const imagenArte = (id, clase, grande) => `<img class="${clase}" src="${grande ? 'arte' : carpetaArte()}/${archivoArte(id)}.webp" alt="" draggable="false" loading="lazy" decoding="async">`;

  // Ilustración de la legendaria de cada reino, para fondos y retratos.
  const LEYENDA = Object.freeze({ bosque: 'b8', corona: 'c8', hielo: 'h8', arcano: 'a8', fuego: 'f8' });
  // URL absoluta: dentro de una variable CSS, una ruta relativa se resolvería desde la carpeta css/.
  const arteReino = (reino) => {
    if (!tieneArte(LEYENDA[reino])) return 'none';
    return `url('${new URL(`arte/${archivoArte(LEYENDA[reino])}.webp`, document.baseURI).href}')`;
  };

  const sellos = (c) => (c.reino2 ? D.REINOS[c.reino].icono + D.REINOS[c.reino2].icono : D.REINOS[c.reino].icono);
  const claseStat = (v, base) => (v > base ? 'sube' : v < base ? 'baja' : '');

  function htmlCarta(c, opciones) {
    const o = opciones || {};
    const base = D.porId[c.id] || c;
    const conArte = tieneArte(c.id);
    const clases = ['carta', `rareza-${c.rareza}`, `tipo-${c.tipo}`, conArte ? 'con-arte' : '', o.grande ? 'carta-grande' : ''].concat(o.clases || []);
    const stats = c.tipo === 'unidad'
      ? `<div class="gema gema-atq ${claseStat(c.atq, base.atq)}">${c.atq}</div><div class="gema gema-vida ${claseStat(c.vida, base.vida)}">${c.vida}</div>`
      : '';
    return `<div class="${clases.join(' ')}" data-reino="${c.reino}" style="${estiloCarta(c)};--retraso:${retraso(c.id)};${o.estilo || ''}" ${o.attrs || ''}>
      <div class="carta-cuerpo">
        <div class="carta-arte">
          <div class="carta-rayos"></div><div class="carta-paisaje"></div>${conArte ? imagenArte(c.id, 'carta-imagen', o.grande) : ''}<div class="carta-clima"></div><div class="carta-marco-img"></div>
          <div class="carta-criatura"><div class="carta-aura"></div><div class="carta-sombra"></div><span class="carta-icono">${c.icono}</span></div>
          <span class="carta-sello">${sellos(c)}</span>
        </div>
        <div class="carta-nombre">${c.nombre}</div>
        <div class="carta-tipo">${c.tipo === 'unidad' ? 'Unidad' : 'Hechizo'} · ${D.RAREZAS[c.rareza]}</div>
        <div class="carta-texto"><span>${D.textoCarta(c)}</span></div>
      </div>
      <div class="carta-holo"></div><div class="carta-reflejo"></div>
      <div class="carta-costo">${c.costo}</div>${stats}
    </div>`;
  }

  function htmlFicha(u, o) {
    const base = D.porId[u.id] || u;
    const conArte = tieneArte(u.id);
    const clases = ['ficha', `rareza-${u.rareza}`];
    if (conArte) clases.push('con-arte');
    if (M.tiene(u, 'guardia')) clases.push('guardia');
    if (o.lista) clases.push('lista');
    if (o.seleccionada) clases.push('seleccionada');
    if (o.objetivo) clases.push('objetivo-valido');
    const insignias = ['veloz', 'regenera', 'robovida', 'helada']
      .filter((k) => M.tiene(u, k))
      .map((k) => `<span title="${D.CLAVES[k].nombre}">${D.CLAVES[k].icono}</span>`).join('');
    const claseVida = u.vida < u.vidaMax ? 'baja' : (u.vida > base.vida ? 'sube' : '');
    return `<div class="${clases.join(' ')}" data-reino="${u.reino}" style="${estiloCarta(u)};--retraso:${retraso(u.uid)}" data-accion="ficha" data-uid="${u.uid}" data-lado="${u.duenio}">
      <div class="ficha-arte">${conArte ? imagenArte(u.id, 'ficha-imagen') : ''}<div class="ficha-clima"></div><div class="carta-aura"></div><span class="ficha-icono">${u.icono}</span></div>
      ${insignias ? `<div class="ficha-claves">${insignias}</div>` : ''}
      <div class="gema gema-atq ${u.atq > base.atq ? 'sube' : ''}">${u.atq}</div>
      <div class="gema gema-vida ${claseVida}">${u.vida}</div>
      ${u.escudo ? '<div class="burbuja"></div>' : ''}${u.congelada ? '<div class="hielo"></div>' : ''}
    </div>`;
  }

  // Apariencia elegida en la tienda para cada jugador (avatar, marco, título, arena, acabado, dorso)
  const APARIENCIA = [null, null];
  function ponerApariencia(jIdx, apariencia) { APARIENCIA[jIdx] = apariencia || null; }
  const apariencia = (jIdx) => APARIENCIA[jIdx] || {};

  function htmlHeroe(p, o) {
    const [a, b] = p.reinos.map((id) => D.REINOS[id]);
    const ap = apariencia(p.idx);
    const clases = ['heroe'];
    if (ap.marco) clases.push(`marco-${ap.marco}`);
    if (o.objetivo) clases.push('objetivo-valido');
    // Retrato: el personaje propio (rival de aventura), el avatar elegido o la legendaria del reino
    const leyenda = p.retrato || ap.avatar || LEYENDA[p.reinos[0]];
    const retrato = tieneArte(leyenda)
      ? `<div class="heroe-retrato con-imagen">${imagenArte(leyenda, 'heroe-imagen')}<div class="heroe-insignias"><span>${a.icono}</span><span>${b.icono}</span></div></div>`
      : `<div class="heroe-retrato"><span>${a.icono}</span><span>${b.icono}</span></div>`;
    return `<div class="${clases.join(' ')}" style="--a1:${a.c1};--b1:${b.c1}" data-accion="heroe" data-lado="${p.idx}">
      ${retrato}
      <div class="gema gema-vida heroe-vida ${p.vida < p.vidaMax ? 'baja' : ''}">${p.vida}</div>
    </div>`;
  }

  const chipReino = (id, texto) => `<span class="chip" style="${estiloReino(id)}">${D.REINOS[id].icono} ${texto}</span>`;

  // ---- Pantallas --------------------------------------------------------------
  // Portada: la ilustración del menú con sus botones convertidos en botones reales.
  const portadaAnimada = () => !raiz.Ajustes || raiz.Ajustes.actual().portada !== 'estatica';

  function pantallaInicio() {
    return `<div class="pantalla portada">
      <div class="portada-fondo" aria-hidden="true"></div>
      <div class="portada-escena">
        <img class="portada-imagen" src="arte/ui/portada.webp" alt="Guerra de los Cinco Reinos" draggable="false">
        ${portadaAnimada() ? '<div class="portada-luz cristal" aria-hidden="true"></div><div class="portada-luz luna" aria-hidden="true"></div>' : ''}
        <button class="portada-boton jugar" data-accion="ir" data-destino="elegir" aria-label="Jugar contra la IA"></button>
        <button class="portada-boton cartas" data-accion="ir" data-destino="coleccion" aria-label="Cartas y fusiones"></button>
        <button class="portada-boton ayuda" data-accion="ir" data-destino="ayuda" aria-label="Cómo se juega"></button>
      </div>
      <p class="version portada-version">v0.9.1</p>
    </div>`;
  }

  /** extraArriba: HTML opcional que va antes de la grilla (p. ej. "Jugar con mi mazo"). */
  function pantallaElegir(elegidos, extraArriba) {
    const tiles = Object.values(D.REINOS).map((r) => {
      const elegido = elegidos.includes(r.id);
      return `<div class="reino-tile ${elegido ? 'elegido' : ''}" style="${estiloReino(r.id)};--arte:${arteReino(r.id)}" data-accion="reino" data-reino="${r.id}">
        ${elegido ? '<div class="reino-check">✔</div>' : ''}
        <div class="reino-icono">${r.icono}</div>
        <div class="reino-nombre">${r.nombre}</div>
        <div class="reino-lema">“${r.lema}”</div>
        <div class="reino-estilo">${r.estilo}</div>
      </div>`;
    }).join('');
    let fusiones = '';
    if (elegidos.length === 2) {
      const [a, b] = elegidos;
      const lista = [[a, a], [b, b], [a, b]].map(([x, y]) => D.fusionDe(x, y));
      fusiones = `<div class="fusiones-posibles"><span>⚗️ Fusiones que vas a poder hacer:</span>
        ${lista.map((f) => `<span class="chip" style="${estiloCarta(f)}">${f.icono} ${f.nombre}</span>`).join('')}</div>`;
    }
    return `<div class="pantalla elegir">
      <button class="volver" data-accion="ir" data-destino="inicio">← Volver</button>
      ${extraArriba || ''}
      <h2 class="titulo-2">${extraArriba ? 'Partida rápida: elegí 2 reinos' : 'Elegí 2 reinos para tu mazo'}</h2>
      <div class="reinos-grid">${tiles}</div>
      ${fusiones}
      <button class="boton" data-accion="empezar" ${elegidos.length === 2 ? '' : 'disabled'}>¡A la batalla!</button>
    </div>`;
  }

  function panelFusion(s, v) {
    const p = s.jugadores[0];
    let vista = '<div class="fus-hueco">?</div>';
    if (v.fusion.length === 2) {
      const [a, b] = v.fusion.map((i) => p.mano[i]);
      vista = htmlCarta(D.fusionDe(a.reino, b.reino), { clases: ['mini'] });
    }
    const hayMana = p.mana >= M.REGLAS.costoFusion;
    const puede = v.fusion.length === 2 && hayMana;
    return `<div class="panel-fusion">
      <div class="pf-titulo">⚗️ Altar de Fusión</div>
      <div class="pf-ayuda">Tocá 2 cartas <b>comunes</b> de tu mano. Cuesta ${M.REGLAS.costoFusion} 💧</div>
      <div class="pf-vista">${vista}</div>
      <div class="pf-botones">
        <button class="boton boton-chico" data-accion="fusionar" ${puede ? '' : 'disabled'}>${hayMana ? 'Fusionar' : 'Falta maná'}</button>
        <button class="boton secundario boton-chico" data-accion="fusion-modo">Cancelar</button>
      </div>
    </div>`;
  }

  function claseCartaMano(s, v, c, i, miTurno) {
    const acabado = apariencia(0).acabado;
    const extra = acabado && acabado !== 'normal' ? [`acabado-${acabado}`] : [];
    return [...extra, ...claseCartaManoBase(s, v, c, i, miTurno)];
  }

  function claseCartaManoBase(s, v, c, i, miTurno) {
    if (v.modoFusion) {
      const clases = [c.rareza === 'comun' ? 'fusionable' : 'apagada'];
      if (v.fusion.includes(i)) clases.push('seleccionada');
      return clases;
    }
    const clases = [];
    if (v.vistaPrevia === i) clases.push('previa');
    if (miTurno && !M.motivoNoJugable(s, 0, i)) clases.push('jugable');
    if (v.sel && v.sel.tipo === 'carta' && v.sel.manoIdx === i) clases.push('seleccionada');
    return clases;
  }

  function htmlPremio(premio) {
    if (!premio) return '';
    const partes = [`<span>+${premio.oro} 💰</span>`];
    if (premio.gemas) partes.push(`<span>+${premio.gemas} 💎</span>`);
    const notas = [];
    if (premio.primeraDelDia) notas.push('¡Bono de la primera victoria del día!');
    if (premio.racha >= 2) notas.push(`Racha de ${premio.racha} victorias`);
    if (premio.aventura) notas.push(premio.aventura);
    if (premio.online) notas.push(premio.online);
    return `<div class="fin-premio">${partes.join('')}</div>${notas.length ? `<p class="fin-nota">${notas.join(' · ')}</p>` : ''}`;
  }

  function overlayFin(s, premio) {
    const ganador = s.ganador;
    const gane = ganador === 0;
    const reinoGanador = s.jugadores[ganador === 'empate' ? 0 : ganador].reinos[0];
    const titulo = ganador === 'empate' ? 'EMPATE' : (gane ? '¡VICTORIA!' : 'DERROTA');
    const texto = ganador === 'empate' ? 'Los dos reinos cayeron a la vez.' : (gane ? 'Tu reino domina el campo de batalla.' : 'Tu reino cayó… por ahora.');
    const letras = [...titulo].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
    const particulas = Array.from({ length: 24 }, (_, i) =>
      `<i style="--x:${(i * 41) % 100};--t:${(2.2 + (i % 6) * 0.45).toFixed(2)};--r:${(i * 0.37) % 3}"></i>`).join('');
    const emblema = ganador === 'empate' ? '⚖️' : (gane ? '👑' : '🗡️');
    return `<div class="overlay-fin ${gane ? 'victoria' : 'derrota'}" style="--arte:${arteReino(reinoGanador)}">
      <div class="fin-rayos"></div>
      <div class="fin-franja arriba"></div><div class="fin-franja abajo"></div>
      <div class="fin-particulas">${particulas}</div>
      <div class="fin-emblema">${emblema}</div>
      <h1 class="fin-titulo">${letras}</h1><p class="fin-texto">${texto}</p><div class="fin-resto">${htmlPremio(premio)}
      ${premio && premio.enOnline ? `<div class="menu"><button class="boton" data-accion="ir" data-destino="online">🏟️ Volver al lobby</button>
      <button class="boton secundario" data-accion="ir" data-destino="inicio">Menú</button>` : `<div class="menu"><button class="boton" data-accion="revancha">⚔️ Revancha</button>
      ${premio && premio.enAventura ? '<button class="boton secundario" data-accion="ir" data-destino="aventura">🗺️ Volver al mapa</button>'
        : '<button class="boton secundario" data-accion="ir" data-destino="elegir">Cambiar reinos</button>'}
      <button class="boton secundario" data-accion="ir" data-destino="inicio">Menú</button>`}</div></div>
    </div>`;
  }

  // HUD de cada jugador (el rival arriba, vos abajo junto a tu mesa): retrato, nombre, reinos y cuántas cartas le quedan.
  function hudJugador(p, lado, objetivo) {
    const titulo = apariencia(p.idx).titulo;
    const reinos = p.reinos.map((r) => `<span class="hud-reino" style="${estiloReino(r)}" title="${D.REINOS[r].nombre}">${D.REINOS[r].icono}</span>`).join('');
    const extra = lado === 'rival' ? `<span title="Maná del rival">💧 ${p.mana}/${p.manaMax}</span>` : '';
    return `<div class="hud hud-${lado}">
      ${htmlHeroe(p, { objetivo })}
      <div class="hud-texto">
        <div class="hud-nombre">${p.nombre}</div>
        <div class="hud-linea">${reinos}${titulo ? `<span class="hud-titulo">${titulo}</span>` : ''}</div>
        <div class="hud-linea hud-datos"><span title="Cartas en el mazo">🂠 ${p.mazo.length}</span><span title="Cartas en la mano">✋ ${p.mano.length}</span>${extra}</div>
      </div>
    </div>`;
  }

  // Orbe de maná abajo a la izquierda, con la barra de cristales.
  function orbeMana(p) {
    const cristales = Array.from({ length: M.REGLAS.manaMaximo }, (_, i) => {
      const clase = i < p.mana ? 'lleno' : (i < p.manaMax ? 'usado' : 'bloqueado');
      return `<i class="cm ${clase}"></i>`;
    }).join('');
    return `<div class="orbe-mana" title="Maná: ${p.mana} de ${p.manaMax}">
      <div class="orbe"><span class="orbe-num">${p.mana}<small>/${p.manaMax}</small></span></div>
      <div class="cristales-barra">${cristales}</div>
    </div>`;
  }

  // Menú del costado izquierdo: mazo, fusión, rendirse, chat y opciones.
  function menuLado(s, v, miTurno) {
    const yo = s.jugadores[0];
    const salir = v.espectador ? '<button class="ml-boton" data-accion="dejar-mirar"><i>👁️</i><span>Salir</span></button>'
      : (s.ganador === null ? '<button class="ml-boton" data-accion="rendirse" title="Rendirse (tenés 15 segundos para cancelar)"><i>🏳️</i><span>Rendirse</span></button>'
        : '<button class="ml-boton" data-accion="ir" data-destino="inicio"><i>🏰</i><span>Menú</span></button>');
    return `<nav class="menu-lado" aria-label="Menú de la partida">
      <div class="ml-boton ml-mazo" title="Cartas que te quedan en el mazo"><img class="ui-icono" src="arte/ui/icono-mazo.png" alt=""><span>Mazo</span><b>${yo.mazo.length}</b></div>
      <button class="ml-boton ml-fusion ${v.modoFusion ? 'activo' : ''}" data-accion="fusion-modo" ${miTurno ? '' : 'disabled'}><i>⚗️</i><span>Fusión</span></button>
      ${salir}
      ${v.online ? '<button class="ml-boton boton-chat-partida" data-accion="chat-partida" aria-label="Chat de la partida"><i>💬</i><span>Chat</span><span class="bcp-punto"></span></button>' : ''}
      <button class="ml-boton ml-opciones" data-accion="ajustes" aria-label="Opciones"><img class="ui-icono" src="arte/ui/icono-opciones.png" alt=""><span>Opciones</span></button>
    </nav>`;
  }

  function pantallaBatalla(s, v) {
    const yo = s.jugadores[0];
    const el = s.jugadores[1];
    const miTurno = s.turno === 0 && s.ganador === null;
    const validos = v.sel ? v.sel.validos : [];
    const esObjetivo = (r) => validos.some((x) => M.mismoRef(x, r));
    const fichas = (p) => p.mesa.map((u) => htmlFicha(u, {
      lista: miTurno && p.idx === 0 && M.puedeAtacar(u) && !v.modoFusion,
      seleccionada: !!(v.sel && v.sel.uid === u.uid),
      objetivo: esObjetivo({ jIdx: p.idx, uid: u.uid }),
    })).join('') || '<div class="mesa-vacia">Campo vacío</div>';
    const centroMano = (yo.mano.length - 1) / 2;
    const mano = yo.mano.map((c, i) => {
      const d = i - centroMano;
      return htmlCarta(c, {
        clases: claseCartaMano(s, v, c, i, miTurno), attrs: `data-accion="carta-mano" data-mano="${i}" data-clave="${c.uid || `m${i}`}"`,
        estilo: `--giro:${(d * GIRO_ABANICO).toFixed(1)}deg;--arco:${(d * d * ARCO_ABANICO).toFixed(2)}em`,
      });
    }).join('');
    const dorsos = el.mano.map(() => `<div class="dorso dorso-reino-${el.reinos[0]}"></div>`).join('');

    return `<div class="batalla nueva ${miTurno ? 'mi-turno' : 'turno-rival'}">
      <div class="hud-fila">
        <div class="mano-rival" title="Cartas en la mano del rival">${dorsos}</div>
        ${hudJugador(el, 'rival', esObjetivo({ jIdx: 1, heroe: true }))}
      </div>
      <div class="mesa mesa-rival">${fichas(el)}</div>
      <div class="divisor"><div class="linea"></div>${raiz.RelojTurno ? raiz.RelojTurno.html() : ''}</div>
      <div class="mesa mesa-propia">${fichas(yo)}</div>
      <div class="hud-fila hud-fila-propia">${hudJugador(yo, 'propio', esObjetivo({ jIdx: 0, heroe: true }))}</div>
      ${menuLado(s, v, miTurno)}
      ${raiz.Registro ? raiz.Registro.html() : ''}
      ${orbeMana(yo)}
      <button class="turno-medallon" data-accion="terminar" ${miTurno ? '' : 'disabled'}><span>${miTurno ? 'Terminar<br>turno' : 'Turno<br>rival…'}</span></button>
      ${v.modoFusion ? panelFusion(s, v) : ''}
      <div class="mano">${mano}</div>
      ${s.ganador !== null ? overlayFin(s, v.premio) : ''}
    </div>`;
  }

  // Botón de sonido: alterna entre música y efectos, solo efectos y silencio.
  const ICONO_AUDIO = Object.freeze({ todo: '🔊', efectos: '🔉', nada: '🔇' });
  const TITULO_AUDIO = Object.freeze({ todo: 'Música y efectos', efectos: 'Solo efectos', nada: 'Silencio' });
  function htmlBotonAudio(clase) {
    const modo = raiz.Sonido ? raiz.Sonido.modo() : 'nada';
    return `<button class="boton-audio ${clase || ''}" data-accion="ajustes" title="Ajustes (${TITULO_AUDIO[modo]})" aria-label="Ajustes">⚙️</button>`;
  }

  // Fondo de la batalla: el castillo de la interfaz arriba y la mesa de piedra abajo.
  // Se dibuja una sola vez por partida, fuera de #app.
  const arenaDe = (s, j) => apariencia(j).arena || s.jugadores[j].reinos[0];

  function claveCampo(s) {
    return `${arenaDe(s, 1)}|${arenaDe(s, 0)}`;
  }

  // Cada reino tiene 4 escenarios de batalla (arte/fondos/<reino>-<n>.webp); se elige uno al azar
  // cada vez que se dibuja el fondo. Se usa el reino (o la arena comprada) del jugador.
  const ESCENARIOS_POR_REINO = 4;
  function urlEscenario(s) {
    const elegido = s ? arenaDe(s, 0) : null;
    const reino = D.REINOS[elegido] ? elegido : (s && s.jugadores[0].reinos[0]) || 'corona';
    const n = 1 + Math.floor(Math.random() * ESCENARIOS_POR_REINO);
    return `arte/fondos/${reino}-${n}.webp`;
  }

  // Si compraste una arena en la tienda, su video se ve suave sobre el escenario (no en modo liviano).
  function htmlCampoFondo(s) {
    const arena = apariencia(0).arena;
    const liviano = document.documentElement.classList.contains('liviano');
    const video = arena && !liviano
      ? `<video class="campo-arena" src="videos/${arena}.mp4" autoplay muted loop playsinline disablepictureinpicture disableremoteplayback preload="auto"></video>` : '';
    return `<div class="campo-escenario" style="background-image:url(${urlEscenario(s)})"></div>${video}<div class="campo-vineta"></div>`;
  }

  function pantallaColeccion(tab) {
    const tabs = Object.values(D.REINOS)
      .map((r) => `<button class="tab ${tab === r.id ? 'activa' : ''}" style="${estiloReino(r.id)}" data-accion="tab" data-tab="${r.id}">${r.icono} ${r.corto}</button>`)
      .join('') + `<button class="tab tab-fusion ${tab === 'fusion' ? 'activa' : ''}" data-accion="tab" data-tab="fusion">⚗️ Fusiones</button>`;
    let contenido;
    if (tab === 'fusion') {
      contenido = Object.entries(D.FUSIONES).map(([clave, c]) => {
        const [a, b] = clave.split('+');
        return `<div class="receta"><div class="receta-formula">${chipReino(a, 'Común')} <b>+</b> ${chipReino(b, 'Común')}</div>${htmlCarta(c)}</div>`;
      }).join('');
    } else {
      contenido = D.CARTAS.filter((c) => c.reino === tab).map((c) => htmlCarta(c)).join('');
    }
    const r = D.REINOS[tab];
    const encabezado = r
      ? `<p class="lema-tab" style="${estiloReino(tab)}">${r.icono} <b>${r.nombre}</b> — ${r.estilo}</p>`
      : '<p class="lema-tab">Fusioná <b>2 cartas comunes</b> en batalla (cuesta 1 de maná). El resultado depende de los reinos de las dos cartas.</p>';
    return `<div class="pantalla coleccion">
      <div class="barra-sup"><button class="volver" data-accion="ir" data-destino="inicio">← Volver</button><h2 class="titulo-2">Cartas y fusiones</h2></div>
      <div class="tabs">${tabs}</div>${encabezado}
      <div class="grilla">${contenido}</div>
    </div>`;
  }

  function pantallaAyuda() {
    const claves = Object.values(D.CLAVES).map((k) => `<li><b>${k.icono} ${k.nombre}:</b> ${k.desc}</li>`).join('');
    return `<div class="pantalla ayuda">
      <div class="barra-sup"><button class="volver" data-accion="ir" data-destino="inicio">← Volver</button><h2 class="titulo-2">Cómo se juega</h2></div>
      <div class="reglas">
        <section><h3>🎯 Objetivo</h3><p>Bajá la vida del héroe rival de <b>${M.REGLAS.vidaHeroe}</b> a 0.</p></section>
        <section><h3>💧 Maná</h3><p>Cada turno ganás 1 cristal de maná (hasta ${M.REGLAS.manaMaximo}) y robás una carta. Las cartas cuestan el número azul.</p></section>
        <section><h3>⚔️ Combate</h3><p>Tocá una unidad tuya que brille en verde y después el enemigo al que querés atacar. Las dos unidades se pegan al mismo tiempo. Una unidad recién jugada no ataca hasta tu próximo turno (salvo las <b>Veloz</b>).</p></section>
        <section><h3>⚗️ Fusión</h3><p>Tocá <b>Fusión</b>, elegí 2 cartas <b>comunes</b> y pagá 1 de maná: se transforman en una carta de Fusión más poderosa. Cada combinación de reinos da una carta distinta. ¡Hay 15!</p></section>
        <section><h3>📜 Palabras clave</h3><ul>${claves}</ul></section>
      </div>
    </div>`;
  }

  // ---- Paisajes de fondo por reino (siluetas SVG) -----------------------------------
  const svgFondo = (cuerpo) => `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 40' preserveAspectRatio='xMidYMax slice'>${cuerpo}</svg>`)}")`;

  function pinos() {
    return Array.from({ length: 14 }, (_, i) => {
      const x = i * 7.6 + ((i * 37) % 5) - 2;
      const alto = 12 + ((i * 7) % 6) * 1.6;
      return `M${x - 3.4} 40L${x} ${40 - alto}L${x + 3.4} 40Z`;
    }).join('');
  }

  const PAISAJES = {
    bosque: svgFondo(`<path d='M0 40V24Q12 16 25 22T50 20T75 23T100 19V40Z' fill='#002a14' fill-opacity='.6'/><path d='${pinos()}' fill='#00140a' fill-opacity='.92'/>`),
    corona: svgFondo(`<path d='M0 40V29Q30 22 50 27T100 25V40Z' fill='#3a1700' fill-opacity='.55'/>
      <path d='M28 40V25h4v-3h2.2v3h2.6v-3H39v3h2V19h2.4v-4L46 11l2.6 4v4H51v6h2v-3h2.2v3h2.6v-3H60v3h4v15Z' fill='#1a0800' fill-opacity='.9'/>
      <path d='M46 11V5l4 1.5L46 8' fill='#ffd84a' fill-opacity='.9'/><rect x='44.6' y='21' width='2.8' height='4' rx='1.4' fill='#ffd84a' fill-opacity='.8'/>`),
    hielo: svgFondo(`<path d='M0 40L12 22L20 30L34 12L46 28L58 16L72 30L84 18L100 31V40Z' fill='#00133d' fill-opacity='.8'/>
      <path d='M30.6 17L34 12L37.6 17L35 15.6Z M55.6 19.4L58 16L60.6 19.5L58 18.4Z M81.6 21.4L84 18L86.5 21.5L84 20.4Z M9.8 25.4L12 22L14.2 25.4Z' fill='#fff' fill-opacity='.7'/>`),
    arcano: svgFondo(`<circle cx='80' cy='9' r='4.5' fill='#ffe6ff' fill-opacity='.55'/><circle cx='82.2' cy='8' r='4' fill='#2a0060' fill-opacity='.9'/>
      <path d='M0 40V31Q50 24 100 31V40Z' fill='#12002e' fill-opacity='.75'/>
      <path d='M44.5 40V19L46.5 15V11L48 7L49.5 11V15L51.5 19V40Z' fill='#0a001c' fill-opacity='.95'/><circle cx='48' cy='6' r='1.4' fill='#ff9dff'/>
      <rect x='47.2' y='22' width='1.6' height='2.6' rx='.8' fill='#ff9dff' fill-opacity='.9'/>`),
    fuego: svgFondo(`<path d='M0 40V30Q20 26 30 30L42 14H52L66 30Q80 26 100 31V40Z' fill='#200003' fill-opacity='.9'/>
      <path d='M44 14Q47.5 24 45.2 40H50Q48.8 24 50 14Z' fill='#ffb02e' fill-opacity='.85'/><ellipse cx='47' cy='14' rx='5.5' ry='1.4' fill='#ffd27a'/>`),
  };

  function instalarPaisajes() {
    const estilo = document.createElement('style');
    estilo.textContent = Object.entries(PAISAJES)
      .map(([reino, fondo]) => `.carta[data-reino="${reino}"] .carta-paisaje{background-image:${fondo}}`).join('\n');
    document.head.appendChild(estilo);
  }
  instalarPaisajes();

  const urlArte = (id) => (tieneArte(id) ? `arte/${archivoArte(id)}.webp` : null);
  raiz.Render = Object.freeze({ urlArte, arteReino, estiloReino, htmlCarta, htmlCampoFondo, claveCampo, htmlBotonAudio, ponerApariencia, pantallaInicio, pantallaElegir, pantallaBatalla, pantallaColeccion, pantallaAyuda });
})(this);
