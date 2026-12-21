/*
 * lecciones-6.js — Aprende: improvisar por estilos (Lito, 21-dic). Un gesto por estilo, el que hace que se reconozca.
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila, P } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = (pc, q) => G.nombreAcorde(pc, q);
  const nombres = l => l.map(a => nombre(a[0], a[1])).join(' · ');
  const SEIS = 'Seis preguntas. Responde tocando en la guitarra o pulsando la nota.';

  // toca [[cuerda, traste, segundos]…] encendiendo el mástil, con acordes de fondo [[segundo, pc, q]…]
  function toca(m, notas, acordes) {
    const ctx = M.ctx(), t0 = ctx.currentTime + 0.05;
    (acordes || []).forEach(([s, pc, q]) => G.rasguear(G.postura(pc, q), { t: t0 + s, vol: 0.17 }));
    let tt = t0 + 0.25;
    notas.forEach(([c, tr, d]) => {
      if (m) setTimeout(() => m.destello(c, tr), (tt - ctx.currentTime) * 1000);
      tt += d;
    });
    A.frase(notas.map(([c, tr, d]) => [G.midi(c, tr), d]), { t: t0 + 0.25, vol: 0.5 });
  }
  const punto = (c, tr, clase, bemol) => ({ c, t: tr, texto: G.nombreNota(G.midi(c, tr), bemol), clase });

  // =====================================================================
  // Flamenco: la tercera de ida y la de vuelta
  // =====================================================================
  const FLA = {
    arriba: { casa: 4, sube: [[1, 0, .3], [1, 4, .5], [1, 5, .3], [1, 7, .9]], baja: [[1, 5, .3], [1, 3, .4], [1, 1, .5], [1, 0, 1.6]], otra: [[1, 5, .3], [1, 4, .4], [1, 1, .5], [1, 0, 1.6]] },
    medio: { casa: 9, sube: [[3, 2, .3], [2, 2, .5], [2, 3, .3], [1, 0, .9]], baja: [[2, 3, .3], [2, 1, .4], [3, 3, .5], [3, 2, 1.6]], otra: [[2, 3, .3], [2, 2, .4], [3, 3, .5], [3, 2, 1.6]] }
  };
  const esTercera = (F, x) => [3, 4].indexOf(mod(G.midi(x[0], x[1]) - F.casa)) >= 0;
  A.leccion({
    id: 'estilo-flamenco', titulo: 'Flamenco: la tercera de ida y la de vuelta',
    resumen: 'La misma nota sube con una cara y baja con otra. En ese choque está buena parte del sabor.',
    para: {
      escena: 'Te sabes el modo de {n1}, pero tus frases suenan a ejercicio y no a flamenco.',
      como: 'Es una calle con dos aceras: subes por la del sol y bajas por la de la sombra.',
      podras: ['Hacer una frase que suba a la luz y caiga con peso.', 'Saber cuándo usar {n2} y cuándo {n3} sobre {n1}.'],
      oir: { texto: 'Sube con {n3} y baja con {n2} hasta {n1}.', fn: () => toca(null, FLA.arriba.sube.concat(FLA.arriba.baja), [[0, 4, ''], [2.9, 5, ''], [3.45, 4, '']]) },
      vals: () => ({ n1: N(4), n2: N(7), n3: N(8, false) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Escucha las dos mitades por separado. En rosa, la tercera.'));
        const m = G.mastil(cj, { trastes: 9 }), f = fila(cj), texto = div(cj, 'explica'), F = FLA.arriba;
        const ver = l => m.marcar(l.map(x => punto(x[0], x[1], esTercera(F, x) ? 'nueva' : x[1] === 0 ? 'casa' : '', false)));
        ver(F.sube);
        f.appendChild(boton('▶ <span>La ida</span>', () => { ver(F.sube); toca(m, F.sube, [[0, 4, '']]); texto.innerHTML = p('Subiendo, {n1}: es la tercera del acorde de {n2} y suena a luz.', { n1: N(8, false), n2: AC(4, '') }); }));
        f.appendChild(boton('▶ <span>La vuelta</span>', () => { ver(F.baja); toca(m, F.baja, [[0, 5, ''], [1.45, 4, '']]); texto.innerHTML = p('Bajando, {n1}: así los pasos son suaves hasta caer en {n2}.', { n1: N(7), n2: N(4) }); }));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cambia la tercera de la bajada y compara. Es costumbre, no ley: la segunda manera suena más oriental, porque da un salto de tres trastes.'));
        const m = G.mastil(cj, { trastes: 9 }), f = fila(cj), texto = div(cj, 'explica');
        let F = FLA.arriba, cual = 'baja';
        const bA = boton('<span>Por arriba</span>', () => { F = FLA.arriba; pintar(true); }), bM = boton('<span>Por medio</span>', () => { F = FLA.medio; pintar(true); });
        const b1 = boton('▶ <span translate="no"></span>', () => { cual = 'baja'; pintar(true); }), b2 = boton('▶ <span translate="no"></span>', () => { cual = 'otra'; pintar(true); });
        [bA, bM, b1, b2].forEach(b => f.appendChild(b));
        function pintar(sonar) {
          bA.classList.toggle('activo', F === FLA.arriba); bM.classList.toggle('activo', F === FLA.medio);
          b1.lastElementChild.textContent = G.nombreNota(F.casa + 3, false); b2.lastElementChild.textContent = G.nombreNota(F.casa + 4, false);
          b1.classList.toggle('activo', cual === 'baja'); b2.classList.toggle('activo', cual === 'otra');
          const l = F[cual], bm = F === FLA.medio && cual === 'baja' ? true : false;
          const nom = x => { const pc = mod(G.midi(x[0], x[1])); return [pc, pc === 10 ? true : bm]; };
          m.marcar(l.map(x => punto(x[0], x[1], esTercera(F, x) ? 'nueva' : mod(G.midi(x[0], x[1])) === F.casa ? 'casa' : '', nom(x)[1])));
          texto.innerHTML = p('La bajada: {n1}.', { n1: l.map(x => N(nom(x)[0], nom(x)[1])).join(' ') });
          if (sonar) toca(m, l, [[0, F.casa + 1, ''], [1.45, F.casa, '']]);
        }
        pintar();
        A.alCambiarNotacion(() => pintar());
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: suena una bajada. ¿Qué tercera llevaba?'));
        A.reto(cj, {
          id: 'estilo-flamenco', rondas: 6,
          pregunta() {
            const F = A.azar(2) ? FLA.arriba : FLA.medio, k = A.azar(2) ? 'baja' : 'otra', a = mod(F.casa + 3), b = mod(F.casa + 4), r = k === 'baja' ? a : b;
            return {
              tipo: 'opcion', respuesta: r, opciones: [a, b].map(v => ({ v, html: G.nombreNota(v, false) })),
              texto: p('Baja hasta {n1}. ¿Pasa por {n2} o por {n3}?', { n1: N(F.casa), n2: N(a, false), n3: N(b, false) }),
              respuestaHtml: N(r, false), sonar: () => toca(null, F[k], [[0, F.casa + 1, ''], [1.45, F.casa, '']])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Mira la nota rosa: cambia sola cuando llega la casa. Sube con ella en el último acorde y deja la otra para bajar.'));
        const m = G.mastil(cj, { trastes: 9 });
        const ver = (a, r) => {
          const encasa = mod(a[0]) === r.casa, esc = [0, 1, encasa ? 4 : 3, 5, 7, 8, 10].map(i => mod(r.casa + i)), ter = esc[2];
          m.marcar(A.posiciones(esc, 0, 5, { bemol: r.casa === 9 && !encasa, clase: pc => pc === r.casa ? 'casa' : pc === ter ? 'nueva' : 'tenue' }));
        };
        A.ruedas(cj, { tempo: 80, ruedas: [
          { nombre: t('Andaluza por arriba'), casa: 4, acordes: [[9, 'm'], [7, ''], [5, ''], [4, '']] },
          { nombre: t('Andaluza por medio'), casa: 9, acordes: [[2, 'm'], [0, ''], [10, ''], [9, '']] }
        ], alElegir: r => ver(r.acordes[0], r), alAcorde: (a, i, r) => ver(a, r) });
      } }
    ]
  });

  // =====================================================================
  // Blues: la tercera que se empuja
  // =====================================================================
  const enCaja = (r, pc, desdeC) => { const f = A.trasteCaja(r); for (let c = desdeC || 3; c >= 1; c--) for (let tr = f - 1; tr <= f + 3; tr++) if (mod(G.midi(c, tr)) === mod(pc)) return [c, tr]; return null; };
  // las tres frases del blues en r: I7 empuja la tercera, IV7 la deja quieta, V7 baja de su séptima a su quinta
  const fraseBlues = (r, g) => {
    const n = (i, d, c) => enCaja(r, r + i, c).concat(d);
    return g === 0 ? [n(3, .14), n(4, .45), n(7, .3), n(4, .3), n(0, .9, 4)] : g === 1 ? [n(3, .7), n(5, .3), n(3, 1.1)] : [n(7, .3), n(5, .7), n(2, 1.1)];
  };
  const GRADO = [0, 5, 7];
  function verBlues(m, r, g) {
    const pts = A.caja(r, pc => pc === mod(r + 3) ? (g === 1 ? 'casa' : 'nueva') : 'tenue').pts;
    if (g === 0) posicionesPares(r, 4).forEach(x => pts.push(x));
    m.marcar(pts);
  }
  const posicionesPares = (r, i) => { const f = A.trasteCaja(r); return A.posiciones([mod(r + i)], f - 1, f + 3, { bemol: false, clase: () => 'casa' }); };
  const dichoBlues = (r, g) => g === 0 ? p('Sobre {n1}, empuja {n2} hasta {n3}: de triste a contento.', { n1: AC(r, '7'), n2: N(r + 3), n3: N(r + 4, false) }) :
    g === 1 ? p('Sobre {n1}, deja {n2} quieto: es su séptima.', { n1: AC(r + 5, '7'), n2: N(r + 3) }) :
      p('Sobre {n1}, descansa en {n2}, que es su séptima, y baja a {n3}.', { n1: AC(r + 7, '7'), n2: N(r + 5), n3: N(r + 2, false) });
  A.leccion({
    id: 'estilo-blues', titulo: 'Blues: la tercera que se empuja',
    resumen: 'Una nota entre triste y contenta. Con un acorde se empuja un traste; con el siguiente se queda quieta.',
    para: {
      escena: 'Tocas la caja pentatónica sobre un blues y suena bien, pero no suena a blues.',
      como: 'Es media sonrisa: la boca empieza seria y sube un poco. Lo que emociona es el camino.',
      podras: ['Dar color de blues con un solo gesto.', 'Saber en qué acorde se hace y en cuál no.'],
      oir: { texto: 'Tres acordes y tres maneras de tratar la misma nota.', fn: () => { toca(null, fraseBlues(9, 0), [[0, 9, '7']]); setTimeout(() => toca(null, fraseBlues(9, 1), [[0, 2, '7']]), 2600); setTimeout(() => toca(null, fraseBlues(9, 0), [[0, 9, '7']]), 5200); } }
    },
    pasos: [0, 1].map(paso => ({ crear(cj) {
      cj.insertAdjacentHTML('beforeend', paso ? p('En otro tono es el mismo gesto en el mismo sitio de la caja. Elige la casa y pulsa los acordes.') : p('Un blues tiene tres acordes. Pulsa cada uno y mira qué pasa con la nota rosa.'));
      let r = 9, g = 0;
      const TON = [9, 4, 7], sel = paso ? div(cj, 'fila-botones') : null;
      if (sel) TON.forEach(x => sel.appendChild(boton('<span translate="no"></span>', () => { r = x; tocar(0); })));
      const m = G.mastil(cj, { trastes: 15 }), fichas = div(cj, 'fichas'), texto = div(cj, 'explica');
      fichas.setAttribute('translate', 'no');
      function pintar() {
        if (sel) sel.querySelectorAll('.boton').forEach((b, k) => { b.classList.toggle('activo', TON[k] === r); b.firstElementChild.textContent = G.nombreNota(TON[k]); });
        fichas.innerHTML = GRADO.map(i => `<button type="button" class="ficha">${nombre(r + i, '7')}</button>`).join('');
        fichas.querySelectorAll('.ficha').forEach((b, k) => { b.classList.toggle('ahora', k === g); b.addEventListener('click', () => tocar(k)); });
        verBlues(m, r, g);
        texto.innerHTML = dichoBlues(r, g);
      }
      function tocar(k) { g = k; pintar(); toca(m, fraseBlues(r, g), [[0, r + GRADO[g], '7']]); }
      pintar();
      A.alCambiarNotacion(pintar);
    } })).concat([
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena un acorde de un blues. Decide qué haces con la nota.'));
        A.reto(cj, {
          id: 'estilo-blues', rondas: 6,
          pregunta() {
            const r = [9, 4, 7, 2, 0][A.azar(5)], g = A.azar(2);
            return {
              tipo: 'opcion', respuesta: g, opciones: [{ v: 0, texto: 'Se empuja' }, { v: 1, texto: 'Se queda' }],
              texto: p('Blues en {n1}. Suena {n2}: ¿qué haces con {n3}?', { n1: N(r), n2: AC(r + GRADO[g], '7'), n3: N(r + 3) }),
              respuestaHtml: t(g ? 'Se queda' : 'Se empuja'), sonar: () => G.rasguear(G.postura(r + GRADO[g], '7'))
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('En rosa, la nota que se empuja. Cuando se vuelve amarilla, quédate en ella.'));
        const m = G.mastil(cj, { trastes: 15 });
        const ver = (a, i, rd) => verBlues(m, rd.r, GRADO.indexOf(mod(a[0] - rd.r)));
        A.ruedas(cj, { tempo: 88, ruedas: [
          { nombre: t('Blues en La'), r: 9, acordes: [[9, '7'], [2, '7'], [9, '7'], [4, '7']] },
          { nombre: t('Blues en Mi'), r: 4, acordes: [[4, '7'], [9, '7'], [4, '7'], [11, '7']] }
        ], alElegir: rd => ver(rd.acordes[0], 0, rd), alAcorde: ver });
      } }
    ])
  });

  // =====================================================================
  // Son: tocar entre los pulsos
  // =====================================================================
  const SON = { 0: 64, 2: 67, 3: 69, 5: 72, 7: 71, 9: 67, 11: 69, 13: 65, 15: 64 };        // casilla: nota
  const RECTO = { 0: 64, 2: 67, 4: 69, 6: 72, 8: 71, 10: 67, 12: 69, 14: 65 };
  const BAJOS = { 0: [0, 48], 4: [5, 41], 8: [7, 43], 12: [5, 41] };
  const ANTES = [3, 7, 11, 15];                                                             // las que adelantan el acorde
  function golpe(tt, vol) {
    const ctx = M.ctx(), n = Math.floor(ctx.sampleRate * 0.05), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = 1200; g.gain.value = vol;
    s.connect(fl); fl.connect(g); g.connect(M.salida); s.start(tt);
  }
  let relojes = [];
  function tocaSon(pat, o) {
    o = o || {};
    relojes.forEach(clearTimeout); relojes = [];
    const ctx = M.ctx(), t0 = ctx.currentTime + 0.08, paso = o.paso || 0.2, n = 16 * (o.vueltas || 2);
    for (let k = 0; k < n; k++) {
      const i = k % 16, tt = t0 + k * paso, tono = o.tono || 0;
      if (pat[i] && !(pat === SON && i === 0 && k)) { G.pulsar(pat[i] + tono, { t: tt, vol: 0.42, dur: 0.4 }); G.pulsar(pat[i] + tono - 12, { t: tt, vol: 0.3, dur: 0.4 }); }
      if (i % 4 === 0) golpe(tt, 0.6);
      if (BAJOS[i]) G.pulsar(BAJOS[i][1] + tono, { t: tt, vol: 0.32, dur: 0.7 });
      if (o.casilla) relojes.push(setTimeout(() => o.casilla(i), (tt - ctx.currentTime) * 1000));
    }
    if (o.casilla) relojes.push(setTimeout(() => o.casilla(-1), (t0 + n * paso - ctx.currentTime) * 1000));
  }
  function rejilla(cj) {
    const caja = div(cj, 'casillas');
    caja.setAttribute('translate', 'no');
    let pat = SON;
    const ver = () => { caja.innerHTML = Array.from({ length: 16 }, (_, i) => `<i class="${i % 4 ? '' : 'pulso'} ${pat[i] ? (pat === SON && ANTES.indexOf(i) >= 0 ? 'antes' : 'nota') : ''}">${pat[i] ? G.nombreNota(pat[i]) : ''}</i>`).join(''); };
    ver(); A.alCambiarNotacion(ver);
    return { poner(x) { pat = x; ver(); }, ahora(i) { caja.querySelectorAll('i').forEach((e, k) => e.classList.toggle('ahora', k === i)); } };
  }
  M.on('oculta', () => { relojes.forEach(clearTimeout); relojes = []; });
  A.leccion({
    id: 'estilo-son', titulo: 'Son: tocar entre los pulsos',
    resumen: 'Pocas notas, cortas, casi todas fuera del pulso. Y cada acorde nuevo se anuncia un poco antes.',
    para: {
      escena: 'Tocas las notas buenas sobre un son y aquello no baila: suena cuadrado.',
      como: 'Es como caminar por la arena entre las olas: pisas cuando el agua se ha ido, nunca a la vez.',
      podras: ['Hacer que una melodía sencilla baile.', 'Anunciar el acorde siguiente antes de que llegue.'],
      oir: { texto: 'La misma melodía dos veces: primero con el pulso, luego entre los pulsos.', fn: () => { tocaSon(RECTO, { vueltas: 1 }); setTimeout(() => tocaSon(SON, { vueltas: 1 }), 3700); } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cada casilla es un momento. Las que tienen una raya arriba son el pulso, donde pisa el pie.'));
        const r = rejilla(cj), f = fila(cj), texto = div(cj, 'explica');
        r.poner(RECTO);
        f.appendChild(boton('▶ <span>Con el pulso</span>', () => { r.poner(RECTO); tocaSon(RECTO, { casilla: r.ahora }); texto.innerHTML = p('Todo cae en su sitio. Se entiende, pero no empuja.'); }));
        f.appendChild(boton('▶ <span>Entre los pulsos</span>', () => { r.poner(SON); tocaSon(SON, { casilla: r.ahora }); texto.innerHTML = p('Casi las mismas notas, corridas de sitio. El pie marca y la melodía contesta.'); }));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('En rosa, las notas que se adelantan. Cada una es del acorde que todavía no ha llegado. Escúchalo despacio.'));
        const r = rejilla(cj), f = fila(cj), texto = div(cj, 'explica');
        r.poner(SON);
        const dice = i => { r.ahora(i); const k = ANTES.indexOf(i); if (k < 0) return; const s = BAJOS[(i + 1) % 16][0]; texto.innerHTML = p('{n1} ya es de {n2}, que llega justo después.', { n1: N(SON[i]), n2: AC(s, '') }); };
        f.appendChild(boton('▶ <span>Despacio</span>', () => tocaSon(SON, { paso: 0.42, vueltas: 1, casilla: dice })));
        f.appendChild(boton('▶ <span>A su velocidad</span>', () => tocaSon(SON, { casilla: r.ahora })));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: el golpe seco es el pulso. ¿La melodía va con él o entre medias?'));
        A.reto(cj, {
          id: 'estilo-son', rondas: 5,
          pregunta() {
            const s = A.azar(2) === 1, tono = [-2, 0, 2, 3][A.azar(4)];
            return {
              tipo: 'opcion', respuesta: s, opciones: [{ v: false, texto: 'Con el pulso' }, { v: true, texto: 'Entre los pulsos' }],
              texto: p('¿Con el pulso o entre los pulsos?'), respuestaHtml: t(s ? 'Entre los pulsos' : 'Con el pulso'),
              sonar: () => tocaSon(s ? SON : RECTO, { vueltas: 1, tono, paso: 0.18 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pon una rueda y contesta con dos o tres notas cortas. Toca cuando la guitarra calla y busca la nota del acorde siguiente justo antes de que cambie.'));
        const m = G.mastil(cj, { trastes: 12 });
        const r1 = [[0, ''], [5, ''], [7, ''], [5, '']], r2 = [[9, 'm'], [2, 'm'], [4, ''], [9, 'm']];
        A.ruedas(cj, { tempo: 96, ruedas: [r1, r2].map(r => ({ nombre: () => nombres(r), acordes: r })),
          alElegir: r => m.marcar(A.conAcorde(9, r.acordes[0])), alAcorde: a => m.marcar(A.conAcorde(9, a)) });
      } }
    ]
  });

  // =====================================================================
  // Jazz y bossa: seguir el hilo
  // =====================================================================
  // esqueletos en las cuerdas 4ª y 3ª: [pc, calidad, 4ª, 3ª, bajo, cuerda que se acaba de mover]
  const HILO = { Do: [[2, 'm7', 3, 5, 50, 0], [7, '7', 3, 4, 43, 3], [0, 'maj7', 2, 4, 48, 4]], Sol: [[9, 'm7', 5, 5, 45, 0], [2, '7', 4, 5, 50, 4], [7, 'maj7', 4, 4, 43, 3]] };
  const hueso = h => P(`x x ${h[2]} ${h[3]} x x`);
  const acH = h => [h[0], h[1], null, null, hueso(h), h[4]];
  const verH = (m, h) => m.postura(hueso(h), { bemol: false, clase: x => x.c === h[5] ? 'nueva' : 'casa' });
  A.leccion({
    id: 'estilo-jazz', titulo: 'Jazz y bossa: seguir el hilo',
    resumen: 'Entre acorde y acorde hay una nota que solo baja un traste. Pasa por ella y tu solo se entiende.',
    para: {
      escena: 'En una bossa los acordes cambian sin parar y tu escala se pierde por el camino.',
      como: 'Es el hilo del laberinto: puedes dar todas las vueltas que quieras si no lo sueltas.',
      podras: ['Tocar solos en los que se oigan los acordes, aunque nadie los toque.', 'Encontrar el hilo de {n1}, {n2} y {n3}.'],
      oir: { texto: 'Una frase que se pasea sobre {n1}, {n2} y {n3} sin soltar el hilo.', fn: () => toca(null, ADORNO, [[0, 2, 'm7'], [1.75, 7, '7'], [3.55, 0, '']]) },
      vals: () => ({ n1: AC(2, 'm7'), n2: AC(7, '7'), n3: AC(0, 'maj7') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Son los huesos del acorde: tercera y séptima. En rosa, la nota que acaba de bajar un traste. La otra espera su turno.'));
        A.viaje(cj, { trastes: 7, paso: 1.6, paradas: HILO.Do.map((h, k) => ({
          p: hueso(h), bajo: h[4], bemol: false, n: () => nombre(h[0], h[1]), clase: x => x.c === h[5] ? 'nueva' : 'casa',
          texto: () => k ? p('{n1} baja a {n2}: la séptima se convierte en tercera.', { n1: N(k === 1 ? 0 : 5), n2: N(k === 1 ? 11 : 4) }) : p('Empieza con {n1} y {n2}.', { n1: N(5), n2: N(0) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El hilo solo ya cuenta la canción. Luego puedes adornarlo: da igual lo que toques en medio si en el cambio pasas por él.'));
        const m = G.mastil(cj, { trastes: 7 }), f = fila(cj), texto = div(cj, 'explica');
        const ver = () => m.marcar([punto(3, 5, 'nueva'), punto(3, 4, 'nueva'), punto(4, 3, 'casa'), punto(4, 2, 'casa')]);
        const fondo = [[0, 2, 'm7'], [1.75, 7, '7'], [3.55, 0, '']];
        f.appendChild(boton('▶ <span>Solo el hilo</span>', () => { ver(); toca(m, [[3, 5, 1.5], [3, 4, 1], [4, 3, .8], [4, 2, 1.8]], fondo); texto.innerHTML = p('{n1} a {n2}, {n3} a {n4}. Cuatro notas.', { n1: N(0), n2: N(11), n3: N(5), n4: N(4) }); }));
        f.appendChild(boton('▶ <span>Con adorno</span>', () => { ver(); toca(m, ADORNO, fondo); texto.innerHTML = p('Más notas, pero en cada cambio está el hilo.'); }));
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p(SEIS));
        A.reto(cj, {
          id: 'estilo-jazz', rondas: 6,
          pregunta(i) {
            const k = [0, 7, 5, 2, 10][A.azar(5)], bm = k === 5 || k === 10 || k === 0;
            const [a, qa, b, qb, n] = i % 2 ? [k + 7, '7', k, 'maj7', k + 5] : [k + 2, 'm7', k + 7, '7', k];
            return {
              tipo: 'nota', bemol: bm && k !== 0, respuesta: mod(n - 1),
              texto: p('De {n1} a {n2}. El hilo está en {n3}. ¿A qué nota baja?', { n1: AC(a, qa), n2: AC(b, qb), n3: N(n, bm) }),
              respuestaHtml: N(n - 1, bm && k !== 0),
              sonar: () => { const t0 = M.ctx().currentTime + 0.05; G.rasguear(G.postura(a, qa), { t: t0, vol: 0.2 }); G.pulsar(60 + mod(n), { t: t0 + 0.4, vol: 0.5, dur: 1.4 }); G.rasguear(G.postura(b, qb === 'maj7' ? '' : qb), { t: t0 + 1.5, vol: 0.2 }); }
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La app pone bajo y huesos. Tú toca el hilo, primero solo y luego con lo que quieras en medio.'));
        const m = G.mastil(cj, { trastes: 7 });
        A.ruedas(cj, { tempo: 92, ruedas: [['ii – V – I en Do', HILO.Do], ['ii – V – I en Sol', HILO.Sol]].map(([n, l]) => ({ nombre: t(n), l: l.concat([l[2]]), acordes: l.concat([l[2]]).map(acH) })),
          alElegir: r => verH(m, r.l[0]), alAcorde: (a, i, r) => verH(m, r.l[i]) });
      } }
    ]
  });
  var ADORNO = [[4, 3, .5], [3, 2, .5], [3, 5, .5], [3, 4, .7], [3, 0, .5], [4, 3, .6], [4, 2, 1.8]];

  // =====================================================================
  // Canción de autor: la melodía va acompañada
  // =====================================================================
  const SEXTAS = [[9, 8], [7, 7], [5, 5], [4, 3], [2, 1], [0, 0]];         // trastes de la 3ª y la 1ª
  const dosNotas = ([a, b]) => P(`x x x ${a} x ${b}`);
  const TPO = [.7, .7, .6, .7, .8, 2];
  function melodia(m, junto) {
    const ctx = M.ctx(), t0 = ctx.currentTime + 0.05;
    [[0, 0, ''], [2, 5, ''], [3.5, 0, '']].forEach(([s, pc, q]) => G.rasguear(G.postura(pc, q), { t: t0 + s, vol: 0.13 }));
    let tt = t0;
    SEXTAS.forEach(([a, b], i) => {
      G.pulsar(G.midi(1, b), { t: tt, vol: 0.5, dur: TPO[i] * 1.6 });
      if (junto) G.pulsar(G.midi(3, a), { t: tt, vol: 0.42, dur: TPO[i] * 1.6 });
      if (m) setTimeout(() => { m.destello(1, b); if (junto) m.destello(3, a); }, (tt - ctx.currentTime) * 1000);
      tt += TPO[i];
    });
  }
  A.leccion({
    id: 'estilo-autor', titulo: 'Canción de autor: melodía acompañada',
    resumen: 'A cada nota de la melodía le pones una compañera. Solo hay dos posturas para toda la canción.',
    para: {
      escena: 'Cantas con la guitarra y, cuando callas, el hueco se queda vacío.',
      como: 'Es cantar a dos voces: la segunda va siempre al lado, un poco por debajo, sin quitarle el sitio.',
      podras: ['Hacer una introducción que suene a canción terminada.', 'Contestar a tu voz con la guitarra.'],
      oir: { texto: 'La misma melodía, sola y después acompañada.', fn: () => { melodia(null, false); setTimeout(() => melodia(null, true), 5600); } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La melodía va por la 1ª cuerda y su compañera por la 3ª. La 2ª no suena.'));
        A.viaje(cj, { paso: 0.9, paradas: SEXTAS.map(x => ({
          p: dosNotas(x), bemol: false, n: () => G.nombreNota(G.midi(1, x[1])), clase: q => q.c === 1 ? 'casa' : 'nueva',
          texto: () => p(x[0] === x[1] ? '{n1} con {n2}: los dos en el mismo traste.' : '{n1} con {n2}: la compañera, un traste más arriba.', { n1: N(G.midi(1, x[1])), n2: N(G.midi(3, x[0])) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Escucha qué cambia. La compañera está a seis notas por debajo, contando las dos, y siempre sale de la misma escala. Por eso la postura cambia sola.'));
        const m = G.mastil(cj, { trastes: 12 }), f = fila(cj);
        const ver = junto => { m.marcar(SEXTAS.map(x => punto(1, x[1], 'casa')).concat(junto ? SEXTAS.map(x => punto(3, x[0], 'nueva')) : [])); if (junto) SEXTAS.forEach(x => m.linea([{ c: 1, t: x[1] }, { c: 3, t: x[0] }])); };
        f.appendChild(boton('▶ <span>Melodía sola</span>', () => { ver(false); melodia(m, false); }));
        f.appendChild(boton('▶ <span>Melodía acompañada</span>', () => { ver(true); melodia(m, true); }));
        ver(true);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Estamos en {n1} mayor. Busca la compañera de cada nota.', { n1: N(0) }));
        const E = A.MAYOR.slice(0, 7);
        A.reto(cj, {
          id: 'estilo-autor', rondas: 6,
          pregunta() {
            const i = A.azar(7), n = E[i], c = E[(i + 2) % 7];
            return {
              tipo: 'nota', bemol: false, respuesta: c, texto: p('La melodía está en {n1}. ¿Cuál es su compañera?', { n1: N(n) }), respuestaHtml: N(c),
              sonar: () => { const alto = 64 + mod(n - 4); G.pulsar(alto, { vol: 0.5 }); }
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Se encienden las parejas que encajan con el acorde que suena. Descansa en ellas y usa las demás para pasar.'));
        const m = G.mastil(cj, { trastes: 12 });
        const ver = a => {
          const tri = A.TRIADA(a[0], a[1]), pts = [], bien = [];
          SEXTAS.forEach(x => { const ok = [G.midi(1, x[1]), G.midi(3, x[0])].every(n => tri.indexOf(mod(n)) >= 0); if (ok) bien.push(x); pts.push(punto(1, x[1], ok ? 'casa' : 'tenue'), punto(3, x[0], ok ? 'nueva' : 'tenue')); });
          m.marcar(pts); bien.forEach(x => m.linea([{ c: 1, t: x[1] }, { c: 3, t: x[0] }]));
        };
        A.ruedas(cj, { tempo: 76, ruedas: [
          { nombre: t('Pop (I – V – vi – IV)'), acordes: [[0, ''], [7, ''], [9, 'm'], [5, '']] },
          { nombre: t('I – vi – IV – V en Do'), acordes: [[0, ''], [9, 'm'], [5, ''], [7, '']] }
        ], alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });
})();
