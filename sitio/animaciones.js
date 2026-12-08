/* Animaciones de la web de Guerra de los Cinco Reinos.
 * Todo es decorativo: si este archivo no carga, la página se ve completa igual. */
'use strict';
(() => {
  document.documentElement.classList.add('js');
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

  const REINOS = {
    hielo:  { nombre: 'Reino del Hielo', icono: '❄️', c1: '#7af4ff', c2: '#1677ff', lema: 'El invierno no perdona.', estilo: 'Congela enemigos y levanta murallas.', carta: 'h8', leyenda: 'Ymir, Señora del Invierno' },
    fuego:  { nombre: 'Reino del Fuego', icono: '🔥', c1: '#ffb02e', c2: '#ff2a1a', lema: 'Todo arde al final.', estilo: 'Ataques veloces y daño directo.', carta: 'f8', leyenda: 'Ignis, Dragón del Apocalipsis' },
    arcano: { nombre: 'Reino Arcano', icono: '🔮', c1: '#ea85ff', c2: '#7a1cff', lema: 'El poder está en el conocimiento.', estilo: 'Magia, robar cartas y maná extra.', carta: 'a8', leyenda: 'Nyx, Devoradora de Estrellas' },
    bosque: { nombre: 'Reino del Bosque', icono: '🌳', c1: '#2bff88', c2: '#05864a', lema: 'La vida siempre vuelve.', estilo: 'Bestias enormes, regeneración y curación.', carta: 'b8', leyenda: 'Sylvara, Reina del Bosque' },
    corona: { nombre: 'Reino de la Corona', icono: '👑', c1: '#ffd84a', c2: '#d26a00', lema: 'Por el rey y por la gloria.', estilo: 'Humanos con escudos y ejércitos que se potencian.', carta: 'c8', leyenda: 'Rey Aldric el Invicto' },
  };
  const IDS = Object.keys(REINOS);
  const ESCENARIOS = 4;
  const fondo = (id, n) => `media/fondos/${id}-${n}.webp`;
  const imagen = (src, clase = '') => Object.assign(new Image(), { src, alt: '', className: clase, decoding: 'async' });

  // ---- Barra con vidrio al bajar + leve parallax del título ----
  const barra = $('#barra');
  const heroTexto = $('#hero-texto');
  let pedido = false;
  window.addEventListener('scroll', () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      barra.classList.toggle('fija', y > 40);
      if (!quieto && y < window.innerHeight) {
        heroTexto.style.transform = `translateY(${y * 0.25}px)`;
        heroTexto.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.75)));
      }
      pedido = false;
    });
  }, { passive: true });

  // ---- Aparición al entrar en pantalla + contadores ----
  function contar(el) {
    const hasta = Number(el.dataset.hasta);
    if (quieto) { el.textContent = hasta; return; }
    const inicio = performance.now();
    const DURACION = 1600;
    const paso = (t) => {
      const p = Math.min(1, (t - inicio) / DURACION);
      el.textContent = Math.round(hasta * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(paso);
    };
    el.textContent = '0';
    requestAnimationFrame(paso);
  }
  const vigia = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      el.classList.add('visible');
      el.addEventListener('transitionend', () => el.classList.add('listo'), { once: true });
      const numero = $('[data-hasta]', el);
      if (numero) contar(numero);
      vigia.unobserve(el);
    }
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  $$('.revelar, .pasos').forEach((el) => vigia.observe(el));

  // ---- Chispas que suben en la portada ----
  function chispas() {
    const lienzo = $('#chispas');
    if (!lienzo || quieto) return;
    const ctx = lienzo.getContext('2d');
    const COLORES = ['255,190,90', '255,140,50', '255,230,160', '200,150,255', '140,230,255'];
    let ancho = 0, alto = 0, activo = true, lista = [];
    const nueva = (abajo) => ({
      x: Math.random() * ancho, y: abajo ? alto + Math.random() * 40 : Math.random() * alto,
      r: 0.6 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.9, fase: Math.random() * Math.PI * 2,
      color: COLORES[Math.floor(Math.random() * COLORES.length)], vida: 0.4 + Math.random() * 0.6,
    });
    const medir = () => {
      const escala = Math.min(window.devicePixelRatio || 1, 2);
      ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
      lienzo.width = ancho * escala; lienzo.height = alto * escala;
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      const cantidad = Math.round(Math.min(90, ancho / 14));
      lista = Array.from({ length: cantidad }, () => nueva(false));
    };
    const dibujar = (t) => {
      if (!activo) return;
      ctx.clearRect(0, 0, ancho, alto);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < lista.length; i++) {
        const c = lista[i];
        c.y -= c.v;
        c.x += Math.sin(t / 900 + c.fase) * 0.35;
        if (c.y < -10) lista[i] = nueva(true);
        const brillo = c.vida * (0.55 + 0.45 * Math.sin(t / 300 + c.fase)) * Math.min(1, c.y / (alto * 0.5));
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 4);
        g.addColorStop(0, `rgba(${c.color},${brillo})`);
        g.addColorStop(1, `rgba(${c.color},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 4, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(dibujar);
    };
    medir();
    window.addEventListener('resize', medir);
    // Se duermen cuando la portada no se ve, para no gastar batería
    new IntersectionObserver(([e]) => {
      const antes = activo;
      activo = e.isIntersecting;
      if (activo && !antes) requestAnimationFrame(dibujar);
    }).observe(lienzo);
    requestAnimationFrame(dibujar);
  }

  // ---- Selector de reinos: escenarios que se cruzan y cambian solos ----
  function selectorReinos() {
    const vista = $('#reino-vista');
    const capa = $('#reino-fondos');
    const barraProgreso = $('#reino-barra');
    const botones = $$('#selector button');
    const capas = {};
    IDS.forEach((id) => {
      capas[id] = Array.from({ length: ESCENARIOS }, (_, i) => capa.appendChild(imagen(fondo(id, i + 1))));
    });
    let actual = 'hielo', escena = 0, relojEscena = null, relojReino = null, enVista = false;
    const POR_ESCENA = 3500;
    const POR_REINO = POR_ESCENA * 2;

    const mostrarEscena = () => {
      $$('img.activa', capa).forEach((im) => im.classList.remove('activa'));
      capas[actual][escena % ESCENARIOS].classList.add('activa');
    };
    const animarBarra = () => {
      barraProgreso.animate([{ width: '0%' }, { width: '100%' }], { duration: POR_REINO, easing: 'linear', fill: 'forwards' });
    };
    const programar = () => {
      clearInterval(relojEscena); clearTimeout(relojReino);
      if (quieto || !enVista) return;
      relojEscena = setInterval(() => { escena += 1; mostrarEscena(); }, POR_ESCENA);
      relojReino = setTimeout(() => elegir(IDS[(IDS.indexOf(actual) + 1) % IDS.length]), POR_REINO);
      animarBarra();
    };
    function elegir(id) {
      const r = REINOS[id];
      actual = id; escena = 0;
      botones.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.reino === id)));
      vista.classList.add('cambiando');
      vista.style.setProperty('--c1', r.c1);
      vista.style.setProperty('--c2', r.c2);
      mostrarEscena();
      setTimeout(() => {
        $('#reino-icono').textContent = r.icono;
        $('#reino-nombre').textContent = r.nombre;
        $('#reino-lema').textContent = `“${r.lema}”`;
        $('#reino-estilo').textContent = r.estilo;
        $('#reino-carta').src = `media/${r.carta}.webp`;
        $('#reino-carta-nombre').textContent = r.leyenda;
        vista.classList.remove('cambiando');
      }, 350);
      programar();
    }
    botones.forEach((b) => b.addEventListener('click', () => elegir(b.dataset.reino)));
    // Flechas del teclado entre pestañas
    $('#selector').addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const i = IDS.indexOf(actual) + (e.key === 'ArrowRight' ? 1 : -1);
      const id = IDS[(i + IDS.length) % IDS.length];
      elegir(id);
      botones[IDS.indexOf(id)].focus();
    });
    new IntersectionObserver(([e]) => { enVista = e.isIntersecting; programar(); }, { threshold: 0.3 }).observe(vista);
    mostrarEscena();
  }

  // ---- Cintas de escenarios (el contenido va dos veces para que el giro no se corte) ----
  function cintas() {
    $$('.cinta').forEach((cinta, fila) => {
      const pista = $('.pista', cinta);
      const orden = [];
      IDS.forEach((id) => { for (let n = 1; n <= ESCENARIOS; n++) orden.push(fondo(id, n)); });
      const mitad = fila === 0 ? orden.filter((_, i) => i % 2 === 0) : orden.filter((_, i) => i % 2 === 1).reverse();
      // Sin carga diferida: son las mismas imágenes del selector de reinos (ya quedan guardadas)
      [...mitad, ...mitad].forEach((src) => pista.appendChild(imagen(src)));
    });
  }

  // ---- Cartas legendarias que se inclinan siguiendo el mouse ----
  function cartas3D() {
    if (quieto || !window.matchMedia('(hover: hover)').matches) return;
    $$('.carta').forEach((carta) => {
      const cara = $('.carta-cara', carta);
      carta.addEventListener('pointermove', (e) => {
        const r = cara.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        cara.style.setProperty('--ry', `${(x - 0.5) * 22}deg`);
        cara.style.setProperty('--rx', `${(0.5 - y) * 22}deg`);
        cara.style.setProperty('--mx', `${x * 100}%`);
        cara.style.setProperty('--my', `${y * 100}%`);
      });
      carta.addEventListener('pointerleave', () => {
        cara.style.setProperty('--rx', '0deg');
        cara.style.setProperty('--ry', '0deg');
      });
    });
  }

  // ---- Fondo de "Descargar": escenarios borrosos que se van turnando ----
  function fondoDescarga() {
    const capa = $('#descargar-fondo');
    const lista = IDS.map((id, i) => capa.appendChild(imagen(fondo(id, (i % ESCENARIOS) + 1))));
    lista[0].classList.add('activa');
    if (quieto) return;
    let i = 0;
    setInterval(() => {
      lista[i].classList.remove('activa');
      i = (i + 1) % lista.length;
      lista[i].classList.add('activa');
    }, 5000);
  }

  chispas();
  selectorReinos();
  cintas();
  cartas3D();
  fondoDescarga();
})();
