/*
 * lecciones-9.js — Aprende: un solo que cuenta algo y crear canciones (Lito, 22-dic).
 * Las frases van en la caja pentatónica de La menor (A.caja, lecciones-3.js).
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = (pc, q, bm) => G.nombreAcorde(pc, q, bm);
  const nombres = l => l.map(a => nombre(a[0], a[1], a[3])).join(' · ');
  const LAm = [9, 'm'], REm = [2, 'm'], MIm = [4, 'm'], DO = [0, ''], FA = [5, ''], SOL = [7, ''];
  const GIRA = [LAm, REm, DO, SOL], POP = [DO, SOL, LAm, FA];
  const largo = fr => fr.reduce((s, x) => s + x[1], 0);

  // dónde está cada nota: en la caja del traste 5 y, por arriba, en la 1ª cuerda
  const sitio = m => { for (let c = 6; c >= 1; c--) { const tr = m - G.AIRE[c]; if (tr >= 5 && tr <= 8) return [c, tr]; } return [1, m - 64]; };
  // luces de una frase en el mástil y en su dibujo (la primera barra es la número `desde`)
  function luces(fr, o) {
    const out = [];
    let seg = o.t || 0, k = o.desde || 0;
    fr.forEach(([m, d]) => { if (m != null) { const i = k++; out.push([seg, () => { if (o.m) o.m.destello(...sitio(m)); if (o.dib) o.dib.ahora(i); }]); } seg += d; });
    return out;
  }
  const suenan = fr => fr.filter(x => x[0] != null).length;

  // =====================================================================
  // Una idea, cinco disfraces
  // =====================================================================
  const CAJA = [45, 48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72];               // la caja de La menor, de grave a aguda
  const mueve = (m, k) => CAJA[CAJA.indexOf(m) + k];
  const IDEA = [[57, 0.35], [60, 0.35], [62, 0.9]];
  const DISFRACES = [
    ['sube', 'Más arriba', fr => fr.map(([m, d]) => [mueve(m, 1), d]), 'La misma forma, un escalón más arriba. Suena a que insistes.'],
    ['atras', 'De atrás adelante', fr => fr.map((x, i) => [fr[fr.length - 1 - i][0], x[1]]), 'Empieza por la última nota y vuelve a la primera. Si la idea preguntaba, ahora contesta.'],
    ['espejo', 'En el espejo', fr => { const c = CAJA.indexOf(fr[0][0]); return fr.map(([m, d]) => [CAJA[2 * c - CAJA.indexOf(m)], d]); }, 'Donde subía, baja lo mismo. La forma se reconoce y la dirección sorprende.'],
    ['largo', 'Estirada', fr => fr.map(([m, d]) => [m, d * 1.9]), 'Las mismas notas, casi el doble de largas. Da calma, y vale para acabar.'],
    ['corto', 'Encogida', fr => fr.map(([m, d]) => [m, d * 0.45]), 'La mitad de larga. Repetida dos veces seguidas, empuja.']
  ];
  const poner = (k, fr) => { const x = DISFRACES[k][2](fr); return DISFRACES[k][0] === 'corto' ? x.concat([[null, 0.15]], x) : x; };
  // la idea, un respiro y su disfraz, con su dibujo y sus luces
  function parOido(idea, otra, o) {
    const pausa = 0.45, t2 = largo(idea) + pausa, fin = t2 + largo(otra);
    if (o && o.dib) o.dib.poner([{ notas: idea.concat([[null, pausa]]) }, { notas: otra, clase: 'disfraz' }]);
    A.escena({
      acordes: [[0, LAm, t2, 0.13], [t2, LAm, fin - t2 + 1, 0.13]],
      notas: A.notasDe(idea, { vol: 0.52 }).concat(A.notasDe(otra, { t: t2, vol: 0.52 })),
      marcas: o ? luces(idea, o).concat(luces(otra, Object.assign({}, o, { t: t2, desde: suenan(idea) }))) : [],
      alFin: o && o.dib ? () => o.dib.ahora(-1) : null
    });
  }
  const cajaLa = cj => { const m = G.mastil(cj, { trastes: 12 }), ver = () => m.marcar(A.caja(9).pts); ver(); A.alCambiarNotacion(ver); return m; };
  A.leccion({
    id: 'disfraces', titulo: 'Una idea, cinco disfraces',
    resumen: 'Con tres notas hay para un solo entero: súbelas, dales la vuelta, estíralas. No busques otra idea, disfraza esta.',
    para: {
      escena: 'En los solos te quedas sin ideas a los diez segundos y empiezas a subir y bajar la escala.',
      como: 'Es un actor con cinco trajes. Cambia de ropa en cada escena y el público sabe siempre que es él.',
      podras: ['Sacar cinco frases de una sola.', 'Hacer un solo que parezca pensado y no una escala.'],
      oir: { texto: 'Una idea de tres notas y su reflejo en el espejo.', fn: () => parOido(IDEA, poner(2, IDEA)) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La idea son tres notas: {n1}, {n2} y {n3}. Pulsa cada disfraz: primero suena la idea, en amarillo, y luego el disfraz, en rosa.', { n1: N(9), n2: N(0), n3: N(2) }));
        const f = fila(cj), dib = A.contorno(cj, { nombres: true }), texto = div(cj, 'explica'), m = cajaLa(cj);
        dib.poner([{ notas: IDEA }]);
        DISFRACES.forEach(([, tx, , expl], k) => f.appendChild(boton(`▶ <span>${tx}</span>`, () => { parOido(IDEA, poner(k, IDEA), { dib, m }); texto.innerHTML = p(expl); })));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pide otra idea y pruébale los trajes. No todos le sientan igual de bien: elegir también es improvisar.'));
        const f = fila(cj), f2 = fila(cj), dib = A.contorno(cj, { nombres: true }), m = cajaLa(cj);
        const RIT = [[0.35, 0.35, 0.9], [0.6, 0.2, 0.8], [0.2, 0.6, 0.8], [0.3, 0.3, 0.3, 0.8], [0.5, 0.25, 0.25, 0.8]];
        let idea = IDEA;
        const sola = () => { dib.poner([{ notas: idea }]); A.escena({ acordes: [[0, LAm, largo(idea) + 1, 0.13]], notas: A.notasDe(idea, { vol: 0.52 }), marcas: luces(idea, { dib, m }), alFin: () => dib.ahora(-1) }); };
        f.appendChild(boton('🎲 <span>Otra idea</span>', () => {
          const r = RIT[A.azar(RIT.length)], antes = idea.map(x => x[0]).join();
          do { let i = 5 + A.azar(2); idea = r.map((d, k) => { if (k) i = Math.max(4, Math.min(8, i + [-1, 1, 1, 2][A.azar(4)])); return [CAJA[i], d]; }); } while (idea.map(x => x[0]).join() === antes || new Set(idea.map(x => x[0])).size < 3);
          sola();
        }));
        f.appendChild(boton('🔊 <span>Oír otra vez</span>', sola));
        DISFRACES.forEach(([, tx], k) => f2.appendChild(boton(`▶ <span>${tx}</span>`, () => parOido(idea, poner(k, idea), { dib, m }))));
        dib.poner([{ notas: idea }]);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena la idea y luego un disfraz. ¿Cuál lleva puesto?'));
        let antes = -1;
        A.reto(cj, {
          id: 'disfraces', rondas: 6, sinMicro: true,
          pregunta() {
            let k; do { k = A.azar(5); } while (k === antes); antes = k;
            const otros = A.mezclar([0, 1, 2, 3, 4].filter(x => x !== k)).slice(0, 2);
            return {
              tipo: 'opcion', respuesta: k, opciones: [k, ...otros].sort().map(v => ({ v, texto: DISFRACES[v][1] })),
              texto: p('¿Qué disfraz lleva?'), respuestaHtml: t(DISFRACES[k][1]),
              sonar: () => parOido(IDEA, poner(k, IDEA))
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige tres notas de la caja y no las sueltes. En cada acorde la app te dice qué hacer con ellas.'));
        const turno = div(cj, 'explica turno'), m = cajaLa(cj);
        const poner1 = i => {
          const k = A.azar(5);
          turno.innerHTML = p(i === 0 ? 'Toca tu idea.' : i === 1 ? 'Repítela igual.' : i === 2 ? 'Ahora disfrazada: {n1}.' : 'Vuelve a la idea del principio.', { n1: `<b>${t(DISFRACES[k][1])}</b>` }, 'tu-turno');
        };
        A.ruedas(cj, { tempo: 76, ruedas: [{ nombre: t('Menor que gira'), acordes: GIRA }, { nombre: t('Pop (I – V – vi – IV)'), acordes: POP }],
          alElegir: () => { turno.innerHTML = ''; m.marcar(A.caja(9).pts); }, alAcorde: (a, i) => poner1(i) });
      } }
    ]
  });

  // =====================================================================
  // El mapa de un solo
  // =====================================================================
  const COMPAS = 3.2, FONDO = [LAm, FA, DO, LAm];                                  // una casilla del mapa = un acorde
  const PARTES = [['Presenta', ''], ['Crece', 'crece'], ['La cima', 'cima'], ['Vuelve', 'vuelve']];
  const SOLO = [
    [[null, 0.4], [57, 0.5], [60, 0.4], [62, 1.4], [null, 0.5]],
    [[60, 0.3], [62, 0.3], [64, 0.6], [67, 0.3], [64, 0.3], [60, 0.9], [null, 0.5]],
    [[72, 0.2], [74, 0.2], [76, 1], [74, 0.2], [72, 0.2], [69, 0.2], [67, 0.9], [null, 0.3]],
    [[null, 0.4], [57, 0.5], [60, 0.4], [57, 1.9]]
  ];
  const FUERZA = [0.42, 0.5, 0.62, 0.42];
  // el mismo rato con todo desde el principio: rápido, agudo y sin parar
  const SIN_MAPA = [0, 1, 2, 3].map(k => Array.from({ length: 16 }, (_, i) => [[72, 69, 67, 69, 72, 74, 72, 69][(i * 3 + k) % 8], COMPAS / 16]));
  // solo de cuatro casillas: frases, volúmenes, dibujo, mástil y aviso de casilla
  function tocarSolo(frases, vol, o) {
    o = o || {};
    const solo = o.desde != null, ks = solo ? [o.desde] : [0, 1, 2, 3], e = { acordes: [], notas: [], marcas: [], alFin: () => { if (o.dib) o.dib.ahora(-1); if (o.casilla) o.casilla(-1); } };
    ks.forEach((k, i) => {
      const seg = i * COMPAS, fr = frases[k], ult = i === ks.length - 1;
      e.acordes.push([seg, FONDO[k], COMPAS + (ult ? 1 : 0), 0.1 + vol[k] * 0.16]);
      e.notas.push(...A.notasDe(fr, { t: seg, vol: vol[k] }));
      if (o.casilla) e.marcas.push([seg, () => o.casilla(k)]);
      if (o.dib || o.m) e.marcas.push(...luces(fr, { t: seg, dib: o.dib, m: o.m, desde: frases.slice(0, k).reduce((s, x) => s + suenan(x), 0) }));
    });
    A.escena(e);
  }
  // improvisa una casilla según su altura (1 a 3): registro, cuántas notas y fuerza
  const NIVEL = { 1: { de: 3, a: 7, rit: [0.6, 0.8, 0.4], nota: 0.4, calla: 0.9 }, 2: { de: 5, a: 9, rit: [0.3, 0.4, 0.3, 0.6], nota: 0.5, calla: 0.6 }, 3: { de: 8, a: 13, rit: [0.2, 0.2, 0.2, 0.4], nota: 0.62, calla: 0.3 } };
  const ALTAS = CAJA.concat([74, 76]);
  function inventa(n, k) {
    const v = NIVEL[n], out = [], tri = A.TRIADA(FONDO[k][0], FONDO[k][1]);
    let i = n === 3 ? 9 + A.azar(2) : v.de + 1 + A.azar(2), seg = 0;
    const tope = COMPAS - v.calla - 0.7;
    while (seg < tope - 0.01) {
      let d = v.rit[A.azar(v.rit.length)];
      if (tope - seg - d < 0.15) d = tope - seg;
      out.push([ALTAS[i], d]); seg += d;
      i = Math.max(v.de, Math.min(v.a, i + (n === 3 ? [-2, -1, 1, 1, 2] : [-1, -1, 1, 1, 2])[A.azar(5)]));
    }
    // acaba en una nota del acorde; la última casilla, en casa
    const fines = ALTAS.slice(v.de - (k === 3 ? 1 : 0), v.a + 1).filter(m => k === 3 ? mod(m) === 9 : tri.indexOf(mod(m)) >= 0).sort((a, b) => Math.abs(a - ALTAS[i]) - Math.abs(b - ALTAS[i]));
    out.push([fines[0], 0.7], [null, COMPAS - seg - 0.7]);
    return out;
  }
  const fuerzas = l => l.map(n => NIVEL[n].nota);
  const mapita = l => `<span class="mapita" role="img" aria-label="${l.join(' ')}">${l.map(n => `<i style="--n:${n}"></i>`).join('')}</span>`;
  const pintarSolo = (dib, frases) => dib.poner(frases.map((notas, k) => ({ notas, clase: PARTES[k][1] })));
  A.leccion({
    id: 'mapa-solo', titulo: 'El mapa de un solo',
    resumen: 'Empieza con poco, crece, llega a la cima y vuelve. Con un plan de cuatro casillas tu solo cuenta algo.',
    para: {
      escena: 'Arrancas el solo con todo lo que sabes y a mitad ya no te queda nada que enseñar.',
      como: 'Es una excursión a una montaña: sales del pueblo, subes, miras el paisaje desde arriba y vuelves a casa. Nadie empieza en la cima.',
      podras: ['Repartir tus ideas para que el solo vaya a más.', 'Saber en qué momento tocar lo más agudo y lo más fuerte.'],
      oir: { texto: 'Cuatro casillas: presenta, crece, la cima y vuelve.', fn: () => tocarSolo(SOLO, FUERZA) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Este es el dibujo de un solo. Más alto es más agudo y más ancho es más largo. Escúchalo entero y luego casilla por casilla.'));
        const f = fila(cj), f2 = fila(cj), dib = A.contorno(cj, { alto: 150 }), texto = div(cj, 'explica'), m = cajaLa(cj);
        const EXPL = ['Pocas notas, graves y con aire. Quien escucha se queda con la frase.', 'Más notas y un poco más arriba. Algo va a pasar.', 'Lo más agudo y lo más fuerte, una sola vez.', 'Vuelve la primera frase y descansa en casa.'];
        const bs = PARTES.map(([tx], k) => boton(`<span>${tx}</span>`, () => { pintarSolo(dib, SOLO); tocarSolo(SOLO, FUERZA, { dib, m, casilla: ver, desde: k }); }));
        function ver(k) { bs.forEach((b, i) => b.classList.toggle('activo', i === k)); if (k >= 0) texto.innerHTML = p(EXPL[k]); }
        f.appendChild(boton('▶ <span>Con mapa</span>', () => { pintarSolo(dib, SOLO); tocarSolo(SOLO, FUERZA, { dib, m, casilla: ver }); }));
        f.appendChild(boton('▶ <span>Sin mapa</span>', () => {
          dib.poner(SIN_MAPA.map(notas => ({ notas })));
          tocarSolo(SIN_MAPA, [0.55, 0.55, 0.55, 0.55], { dib, m });
          texto.innerHTML = p('Todo arriba y todo rápido desde el principio. El dibujo es una pared: no hay adónde ir.');
        }));
        bs.forEach(b => f2.appendChild(b));
        pintarSolo(dib, SOLO);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Dibuja tu mapa: pulsa una casilla para subirla o bajarla. La app improvisa siguiéndolo, y cada vez toca otra cosa.'));
        const mapa = div(cj, 'mapa'), f = fila(cj), dib = A.contorno(cj, { alto: 130 }), texto = div(cj, 'explica'), m = cajaLa(cj);
        const niveles = [1, 2, 3, 1];
        const cs = PARTES.map((x, k) => {
          const b = M.el('<button type="button"><i></i><span translate="no"></span></button>');
          b.addEventListener('click', () => { niveles[k] = niveles[k] % 3 + 1; ver(); });
          mapa.appendChild(b);
          return b;
        });
        function ver() {
          cs.forEach((b, k) => { b.style.setProperty('--n', niveles[k]); b.querySelector('span').textContent = t(['Poco', 'Bastante', 'Mucho'][niveles[k] - 1]); b.setAttribute('aria-label', t('Casilla {n1}: {n2}', { n1: k + 1, n2: t(['Poco', 'Bastante', 'Mucho'][niveles[k] - 1]) })); });
          const max = Math.max(...niveles), cimas = niveles.filter(n => n === max).length, donde = niveles.indexOf(max);
          texto.innerHTML = p(cimas === 4 ? 'Todo al mismo nivel: no se sabe adónde va.' : cimas > 1 ? 'Hay más de una cima, y se quitan fuerza entre ellas.' : donde === 0 ? 'Empieza en lo más alto: luego solo queda bajar.' : donde === 3 ? 'Acaba en la cima: sirve si detrás entra el estribillo.' : 'Una sola cima y un camino de vuelta: se entiende.');
        }
        f.appendChild(boton('▶ <span>Improvisa mi mapa</span>', () => {
          const fr = niveles.map(inventa);
          pintarSolo(dib, fr);
          tocarSolo(fr, fuerzas(niveles), { dib, m, casilla: k => cs.forEach((b, i) => b.classList.toggle('ahora', i === k)) });
        }));
        pintarSolo(dib, SOLO); ver();
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena un solo de cuatro casillas. Escucha cuándo está más arriba y con más fuerza, y elige su mapa.'));
        const MAPAS = [[1, 2, 3, 1], [3, 2, 1, 1], [1, 1, 2, 3], [1, 3, 1, 1], [2, 1, 3, 1], [3, 1, 1, 2]];
        const cima = l => l.indexOf(3);
        let antes = -1;
        A.reto(cj, {
          id: 'mapa-solo', rondas: 5, sinMicro: true,
          pregunta() {
            let k; do { k = A.azar(MAPAS.length); } while (k === antes); antes = k;
            const bueno = MAPAS[k], otros = [];                                  // las otras opciones tienen la cima en otro sitio
            A.mezclar(MAPAS).forEach(x => { if (otros.length < 2 && cima(x) !== cima(bueno) && otros.every(y => cima(y) !== cima(x))) otros.push(x); });
            const fr = bueno.map(inventa);
            return {
              tipo: 'opcion', respuesta: k, opciones: A.mezclar([bueno, ...otros]).map(x => ({ v: MAPAS.indexOf(x), html: mapita(x) })),
              texto: p('¿Qué mapa sigue este solo?'), respuestaHtml: mapita(bueno),
              sonar: () => tocarSolo(fr, fuerzas(bueno))
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Ahora tú. Cada vuelta de la rueda es una casilla del mapa: la app te dice en cuál estás. Guarda lo más agudo para la tercera.'));
        const f = fila(cj), turno = div(cj, 'explica turno');
        const fichas = PARTES.map(([tx]) => { const s = M.el(`<span class="ficha">${tx}</span>`); f.appendChild(s); return s; });
        cajaLa(cj);
        const QUE = ['Tres notas graves y mucho aire.', 'La misma idea, con más notas y más arriba.', 'Lo más agudo, y con fuerza. Ahora sí.', 'Vuelve a la primera frase y acaba en {n1}.'];
        let vuelta = -1, ultima = 0;
        A.ruedas(cj, { tempo: 96, ruedas: [{ nombre: t('Menor que gira'), acordes: GIRA }, { nombre: t('Pop (I – V – vi – IV)'), acordes: POP }],
          alElegir: () => { vuelta = -1; turno.innerHTML = ''; fichas.forEach(x => x.classList.remove('ahora')); },
          alAcorde: (a, i) => {
            const ya = performance.now();
            if (ya - ultima > 4500) vuelta = -1;                                 // se había parado: el mapa empieza otra vez
            ultima = ya;
            if (i) return;
            vuelta = (vuelta + 1) % 4;
            fichas.forEach((x, k) => x.classList.toggle('ahora', k === vuelta));
            turno.innerHTML = p(QUE[vuelta], { n1: N(9) }, 'tu-turno');
          } });
      } }
    ]
  });

  // =====================================================================
  // La misma melodía, otros acordes
  // =====================================================================
  const MEL = [76, 74, 72];
  const TRAJES = [
    ['Clara', [DO, SOL, DO], 'Sale de casa y vuelve. Suena a nana.'],
    ['Triste', [LAm, REm, FA], 'Las mismas tres notas, y ahora alguien se va.'],
    ['A medias', [MIm, SOL, LAm], 'Ni una cosa ni la otra: se queda esperando.']
  ];
  const PASO = 1.35;
  const vestida = (mel, acs, o) => A.escena({
    acordes: acs.map((a, i) => [i * PASO, a, PASO + (i === acs.length - 1 ? 0.8 : 0), 0.17]),
    notas: mel.map((m, i) => [i * PASO, m, PASO + (i === mel.length - 1 ? 0.8 : -0.05), 0.58]),
    marcas: o && o.ver ? mel.map((m, i) => [i * PASO, () => o.ver(i)]) : [], alFin: o && o.ver ? () => o.ver(-1) : null
  });
  // los acordes de Do mayor que llevan dentro una nota: de quién es casa, tercera y quinta
  const DIATONICOS = [DO, REm, MIm, FA, SOL, LAm, [11, 'dim']];
  const notasAc = a => a[1] === 'dim' ? [a[0], mod(a[0] + 3), mod(a[0] + 6)] : A.TRIADA(a[0], a[1]).map(mod);
  const queLaTienen = pc => [0, 1, 2].map(i => DIATONICOS.find(a => notasAc(a)[i] === pc));
  A.leccion({
    id: 'misma-melodia', titulo: 'La misma melodía, otros acordes',
    resumen: 'La melodía no se mueve y la canción pasa de nana a despedida. Lo que cambia es el suelo que pisa.',
    para: {
      escena: 'Tienes una melodía que te gusta, pero la canción suena plana y ya no sabes qué tocarle.',
      como: 'Es la misma cara con otra luz. Al sol parece contenta; con una vela, parece que guarda un secreto.',
      podras: ['Encontrar tres acordes posibles para cualquier nota de tu melodía.', 'Cambiar el ánimo de una estrofa sin tocar la letra ni la melodía.'],
      oir: { texto: 'Tres notas, dos veces: {n1}, {n2} y {n3}. Solo cambian los acordes.', fn: () => {
        const e = { acordes: [], notas: [] };
        [0, 1].forEach(k => TRAJES[k][1].forEach((a, i) => { const s = k * 4.8 + i * PASO; e.acordes.push([s, a, PASO, 0.17]); e.notas.push([s, MEL[i], PASO, 0.58]); }));
        A.escena(e);
      } },
      vals: () => ({ n1: N(4), n2: N(2), n3: N(0) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La melodía son tres notas en la 1ª cuerda: {n1}, {n2} y {n3}. Escúchala con tres ropas distintas.', { n1: N(4), n2: N(2), n3: N(0) }));
        const f = fila(cj), dib = A.contorno(cj, { nombres: true, alto: 80 }), fichas = div(cj, 'fichas'), texto = div(cj, 'explica'), m = G.mastil(cj, { trastes: 12 });
        fichas.setAttribute('translate', 'no');
        let k = 0;
        const bs = TRAJES.map(([tx, acs, expl], i) => boton(`▶ <span>${tx}</span>`, () => {
          k = i; pintar(); texto.innerHTML = p(expl);
          vestida(MEL, acs, { ver: j => { dib.ahora(j); fichas.querySelectorAll('.ficha').forEach((x, n) => x.classList.toggle('ahora', n === j)); if (j >= 0) m.destello(1, MEL[j] - 64); } });
        }));
        bs.forEach(b => f.appendChild(b));
        function pintar() {
          fichas.innerHTML = TRAJES[k][1].map(a => `<span class="ficha">${nombre(a[0], a[1])}</span>`).join('');
          m.marcar(MEL.map((x, i) => ({ c: 1, t: x - 64, texto: G.nombreNota(x), clase: i === 2 ? 'casa' : 'luz' })));
        }
        dib.poner([{ notas: MEL.map(x => [x, 1]) }]);
        pintar();
        A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('¿De dónde salen? Cada nota está dentro de tres acordes del tono: en uno es la casa, en otro la tercera y en otro la quinta. Elige una nota y prueba los tres.'));
        const sel = fila(cj), texto = div(cj, 'explica'), fichas = div(cj, 'fichas'), m = G.mastil(cj, { trastes: 5 });
        fichas.setAttribute('translate', 'no');
        let pc = 4;
        const agudo = x => x > 6 || x < 4 ? 64 + mod(x - 4) : 72 + x;             // la melodía, por encima del acorde
        const bs = A.MAYOR.map(x => boton('<span translate="no"></span>', () => { pc = x; pintar(); A.escena({ notas: [[0, agudo(pc), 1.6, 0.55]] }); }));
        bs.forEach(b => sel.appendChild(b));
        function pintar() {
          bs.forEach((b, i) => { b.firstElementChild.textContent = G.nombreNota(A.MAYOR[i], false); b.classList.toggle('activo', A.MAYOR[i] === pc); });
          const l = queLaTienen(pc);
          texto.innerHTML = p('{n1} es la casa de {n2}, la tercera de {n3} y la quinta de {n4}.', { n1: N(pc, false), n2: AC(l[0][0], l[0][1]), n3: AC(l[1][0], l[1][1]), n4: AC(l[2][0], l[2][1]) });
          fichas.innerHTML = l.map(a => `<button type="button" class="ficha">${nombre(a[0], a[1])}</button>`).join('');
          m.limpiar();
          fichas.querySelectorAll('.ficha').forEach((b, i) => b.addEventListener('click', () => {
            fichas.querySelectorAll('.ficha').forEach((x, k) => x.classList.toggle('ahora', k === i));
            m.postura(G.postura(l[i][0], l[i][1]), { bemol: false, clase: x => mod(x.midi) === pc ? 'casa' : 'tenue' });
            A.escena({ acordes: [[0, l[i], 2.4, 0.2]], notas: [[0.05, agudo(pc), 2.2, 0.55]] });
          }));
        }
        pintar();
        A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces buscas un acorde que lleve dentro la nota de la melodía. Otras escuchas dos frases y dices qué ha cambiado.'));
        A.reto(cj, {
          id: 'misma-melodia', rondas: 6, sinMicro: true,
          pregunta(i) {
            if (i % 2 === 0) {
              const pc = A.MAYOR[A.azar(7)], l = queLaTienen(pc).filter(a => a[1] !== 'dim'), ok = l[A.azar(l.length)];
              const malos = A.mezclar(DIATONICOS.filter(a => a[1] !== 'dim' && notasAc(a).indexOf(pc) < 0)).slice(0, 2);
              return {
                tipo: 'opcion', respuesta: nombre(...ok), opciones: A.mezclar([ok, ...malos]).map(a => ({ v: nombre(...a), html: nombre(...a) })),
                texto: p('La melodía está en {n1}. ¿Qué acorde la lleva dentro?', { n1: N(pc, false) }), respuestaHtml: AC(...ok),
                explicar: notasAc(ok).map(x => N(x, false)).join(' ') + '.',
                sonar: () => A.escena({ notas: [[0, 64 + mod(pc - 4), 1.8, 0.55]] })
              };
            }
            const acs = A.azar(2) === 1, [x, y] = A.mezclar(TRAJES), otra = [[72, 74, 76], [76, 79, 72], [79, 74, 76]][A.azar(3)];
            const seg = 3 * PASO + 0.6, e = { acordes: [], notas: [] };
            // si cambia la melodía, los acordes son los claros: las otras melodías encajan con ellos
            const uno = acs ? x[1] : [DO, SOL, DO], dos = acs ? y[1] : uno, mel2 = acs ? MEL : otra;
            [[uno, MEL], [dos, mel2]].forEach(([l, mel], k) => l.forEach((a, j) => { const s = k * seg + j * PASO; e.acordes.push([s, a, PASO, 0.17]); e.notas.push([s, mel[j], PASO, 0.58]); }));
            return {
              tipo: 'opcion', respuesta: acs, opciones: [{ v: true, texto: 'Los acordes' }, { v: false, texto: 'La melodía' }],
              texto: p('¿Qué ha cambiado?'), respuestaHtml: t(acs ? 'Los acordes' : 'La melodía'),
              explicar: acs ? nombres(x[1]) + ' → ' + nombres(y[1]) + '.' : '',
              sonar: () => A.escena(e)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Viste tú la melodía. Debajo de cada nota hay tres acordes que la llevan dentro: elige uno en cada columna, escucha y cambia de idea.'));
        const LARGA = [64, 67, 69, 72], OPC = LARGA.map(m => A.mezclar(DIATONICOS.filter(a => a[1] !== 'dim' && notasAc(a).indexOf(mod(m)) >= 0)));
        OPC.forEach(l => l.sort((a, b) => a[0] - b[0]));
        const el = div(cj, 'vestir'), f = fila(cj), zona = div(cj);
        el.setAttribute('translate', 'no');
        let mia = [0, 2, 2, 1], rd = null;
        const elegidos = () => OPC.map((l, i) => l[mia[i]]);
        const cabezas = () => el.querySelectorAll('.nota-v');
        const oir = () => vestida(LARGA, elegidos(), { ver: j => cabezas().forEach((x, i) => x.classList.toggle('ahora', i === j)) });
        function pintar() {
          el.innerHTML = '';
          OPC.forEach((l, i) => {
            const col = div(el, '', `<div class="nota-v">${G.nombreNota(LARGA[i])}</div>`);
            l.forEach((a, k) => {
              const b = M.el(`<button type="button" aria-pressed="${k === mia[i]}" class="${k === mia[i] ? 'activo' : ''}">${nombre(a[0], a[1])}</button>`);
              b.addEventListener('click', () => { mia[i] = k; pintar(); rueda(); oir(); });
              col.appendChild(b);
            });
          });
        }
        function rueda() {
          if (rd) rd.parar();
          zona.innerHTML = '';
          const l = elegidos();
          rd = A.ruedas(zona, { tempo: 88, ruedas: [{ nombre: () => nombres(l), acordes: l }] });
        }
        f.appendChild(boton('▶ <span>Con la melodía</span>', oir));
        f.appendChild(boton('🎲 <span>Otra ropa</span>', () => { const antes = mia.join(); do { mia = mia.map(() => A.azar(3)); } while (mia.join() === antes); pintar(); rueda(); oir(); }));
        pintar(); rueda();
        A.alCambiarNotacion(pintar);
      } }
    ]
  });

  // =====================================================================
  // Esconder la casa
  // =====================================================================
  const enTono = (ton, l) => l.map(([iv, q]) => [mod(ton + iv), q, null, A.bemolTon(ton)]);
  const ESTROFA = [[5, ''], [7, ''], [9, 'm'], [5, '']], ESPERA = [[5, ''], [7, ''], [9, 'm'], [7, '']], ESTRIBILLO = [[0, ''], [7, ''], [9, 'm'], [5, '']];
  // fichas de una tira de acordes, con la casa marcada
  function tiraAcordes(caja) {
    const el = div(caja, 'fichas');
    el.setAttribute('translate', 'no');
    let l = [], casa = -1;
    const pintar = () => { el.innerHTML = l.map(a => `<span class="ficha">${mod(a[0]) === casa && !a[1] ? `<small>${t('casa')}</small>` : ''}${nombre(a[0], a[1], a[3])}</span>`).join(''); };
    A.alCambiarNotacion(pintar);
    return { poner(x, c) { l = x; casa = c; pintar(); }, ahora: i => el.querySelectorAll('.ficha').forEach((b, k) => b.classList.toggle('ahora', k === i)) };
  }
  // acordes seguidos; desde el número `fuerte` suena más (el estribillo)
  function pasada(l, o) {
    o = o || {};
    const d = o.paso || 1.05, f = o.fuerte == null ? 99 : o.fuerte;
    A.escena({
      acordes: l.flatMap((a, i) => [[i * d, a, d + (i === l.length - 1 ? 1.4 : 0), i >= f ? 0.36 : 0.22]].concat(i < l.length - 1 ? [[(i + 0.5) * d, a, d * 0.5, i >= f ? 0.2 : 0.11]] : [])),
      marcas: o.ver ? l.map((a, i) => [i * d, () => o.ver(i)]) : [], alFin: o.ver ? () => o.ver(-1) : null
    });
  }
  Object.assign(A, { tiraAcordes, pasada, enTono });           // las usan también las lecciones 15
  A.leccion({
    id: 'esconder-casa', titulo: 'Esconder la casa',
    resumen: 'La estrofa da vueltas sin tocar el acorde de casa. Cuando el estribillo cae por fin en él, se enciende la luz.',
    para: {
      escena: 'Tu estribillo es bueno, pero no se nota cuándo llega: suena igual que la estrofa.',
      como: 'Es una fiesta sorpresa. Si el invitado ve la tarta al entrar, ya no hay sorpresa. La tarta es el acorde de casa.',
      podras: ['Hacer que un estribillo brille sin tocar más fuerte.', 'Transformar una rueda corriente cambiando un solo acorde.'],
      oir: { texto: 'La estrofa esquiva {n1}. El estribillo empieza justo ahí.', fn: () => pasada(enTono(0, ESPERA.concat(ESTRIBILLO, [[0, '']])), { fuerte: 4 }) },
      vals: () => ({ n1: AC(0, '') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El mismo estribillo después de dos estrofas distintas. La casa es {n1}. Escucha cómo llega en cada una.', { n1: AC(0, '') }));
        const f = fila(cj), tira = tiraAcordes(cj), texto = div(cj, 'explica');
        const V = [
          ['Con la casa a la vista', enTono(0, ESTRIBILLO.concat(ESTRIBILLO)), 'La casa ya estaba en la estrofa. El estribillo llega y no pasa nada.'],
          ['Con la casa escondida', enTono(0, ESPERA.concat(ESTRIBILLO)), 'La estrofa la rodea y no la pisa. Al caer en ella parece que alguien abre una ventana.']
        ];
        V.forEach(([tx, l, expl]) => f.appendChild(boton(`▶ <span>${tx}</span>`, () => { tira.poner(l, 0); pasada(l, { ver: tira.ahora }); texto.innerHTML = p(expl); })));
        tira.poner(V[1][1], 0);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Para esconderla no hace falta inventar otra rueda. Quita el acorde de casa y pon uno que comparta dos notas con él: el hueco casi no se nota.'));
        const sel = fila(cj), f = fila(cj), tira = tiraAcordes(cj), texto = div(cj, 'explica');
        const TONOS = [0, 7, 2, 9, 4], SUST = [[0, ''], [9, 'm'], [4, 'm']];
        let ton = 0, k = 1;
        const rueda = () => enTono(ton, [SUST[k], ...ESTRIBILLO.slice(1)]);
        const bt = TONOS.map(x => boton('<span translate="no"></span>', () => { ton = x; pintar(); oir(); }));
        const bs = SUST.map((x, i) => boton('<span translate="no"></span>', () => { k = i; pintar(); oir(); }));
        bt.forEach(b => sel.appendChild(b)); bs.forEach(b => f.appendChild(b));
        f.appendChild(boton('▶ <span>Con el estribillo detrás</span>', () => { const l = rueda().concat(enTono(ton, ESTRIBILLO)); tira.poner(l, ton); pasada(l, { ver: tira.ahora, fuerte: 4 }); }));
        const oir = () => pasada(rueda(), { ver: tira.ahora });
        function pintar() {
          bt.forEach((b, i) => { b.firstElementChild.textContent = G.nombreNota(TONOS[i]); b.classList.toggle('activo', TONOS[i] === ton); });
          bs.forEach((b, i) => { b.firstElementChild.textContent = i ? t('Pon {n1}', { n1: nombre(ton + SUST[i][0], SUST[i][1]) }) : t('Déjala como está'); b.classList.toggle('activo', i === k); });
          tira.poner(rueda(), ton);
          const [iv, q] = SUST[k], suyas = A.TRIADA(mod(ton + iv), q).map(mod), com = A.TRIADA(ton, '').map(mod).filter(x => suyas.indexOf(x) >= 0);
          texto.innerHTML = k ? p('{n1} y {n2} comparten {n3} y {n4}. Suena parecido, pero la casa sigue guardada.', { n1: AC(ton, ''), n2: AC(ton + iv, q), n3: N(com[0], false), n4: N(com[1], false) }) : p('Empieza en {n1}: la casa está a la vista desde el primer compás.', { n1: AC(ton, '') });
        }
        pintar();
        A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces suena la nota de la casa y luego una rueda: di si la casa aparece. Otras ves una rueda que la esconde y tienes que encontrarla.'));
        let antes = -1;
        A.reto(cj, {
          id: 'esconder-casa', rondas: 6,
          pregunta(i) {
            let ton; do { ton = [0, 7, 2, 9, 4, 5][A.azar(6)]; } while (ton === antes); antes = ton;
            if (i % 2) {
              const l = enTono(ton, ESPERA), bm = A.bemolTon(ton);
              return {
                tipo: 'nota', bemol: bm, respuesta: ton,
                texto: p('{n1}. Es un tono mayor. ¿Qué casa esconde?', { n1: l.map(a => AC(a[0], a[1], a[3])).join(' ') }),
                respuestaHtml: N(ton, bm), explicar: t('{n1} y {n2} son mayores y van a un tono de distancia: la casa está justo una cuarta por debajo del primero.', { n1: AC(l[0][0], '', bm), n2: AC(l[1][0], '', bm) }),
                sonar: () => pasada(l, { paso: 0.9 })
              };
            }
            const esta = A.azar(2) === 1;
            const l = enTono(ton, esta ? [[[5, ''], [7, ''], [0, ''], [9, 'm']], [[9, 'm'], [5, ''], [0, ''], [7, '']]][A.azar(2)] : [ESTROFA, ESPERA, [[9, 'm'], [5, ''], [2, 'm'], [7, '']]][A.azar(3)]);
            return {
              tipo: 'opcion', respuesta: esta, porNota: () => null,
              opciones: [{ v: true, texto: 'Aparece' }, { v: false, texto: 'Está escondida' }],
              texto: p('La casa es {n1}. ¿Aparece en la rueda?', { n1: AC(ton, '', A.bemolTon(ton)) }),
              respuestaHtml: t(esta ? 'Aparece' : 'Está escondida'), explicar: nombres(l) + '.',
              sonar: () => A.escena({
                notas: [[0, 48 + mod(ton), 1.3, 0.5], [0, 60 + mod(ton), 1.3, 0.3]],
                acordes: l.map((a, k) => [1.7 + k * 1.05, a, 1.05 + (k === 3 ? 0.8 : 0), 0.26])
              })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Decide cuánto tarda en aparecer. Canta o tararea encima: guarda tu nota más larga para el momento en que caiga la casa.'));
        const f = fila(cj), turno = div(cj, 'explica turno'), zona = div(cj);
        let veces = 1, rd = null;
        const bs = [1, 2, 3].map(n => boton(`<span translate="no">${t(n === 1 ? 'Tras una vuelta' : n === 2 ? 'Tras dos vueltas' : 'Tras tres vueltas')}</span>`, () => { veces = n; montar(); }));
        bs.forEach(b => f.appendChild(b));
        function montar() {
          bs.forEach((b, i) => b.classList.toggle('activo', i + 1 === veces));
          if (rd) rd.parar();
          zona.innerHTML = ''; turno.innerHTML = '';
          const casa = veces * 4;
          const l = [...Array(veces - 1).fill(ESTROFA).flat(), ...ESPERA, ...ESTRIBILLO];
          rd = A.ruedas(zona, { tempo: 104, ruedas: [0, 7, 2].map(ton => ({
            nombre: () => t('Casa: {n1}', { n1: G.nombreNota(ton) }),
            acordes: enTono(ton, l).map((a, i) => i === casa ? [a[0], a[1], t('casa'), a[3]] : a)
          })), alElegir: () => { turno.innerHTML = ''; },
            alAcorde: (a, i) => { turno.innerHTML = p(i < casa - 1 ? 'Estrofa: la casa está escondida.' : i === casa - 1 ? 'Ya llega…' : i === casa ? '¡La casa!' : 'Estribillo.', null, 'tu-turno'); } });
        }
        montar();
      } }
    ]
  });
})();
